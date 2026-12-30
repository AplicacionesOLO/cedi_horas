-- ═══════════════════════════════════════════════════════════════════════
-- OLO · Guardar los datos de la app en TABLAS (sin cambiar la app)
--
-- PROBLEMA
--   La app guarda todo en un solo documento JSON (public.app_estado). Las
--   tablas turno, embarque, colaborador, etc. existen, pero nadie las llena.
--
-- SOLUCIÓN
--   Un trigger en app_estado copia cada guardado a las tablas. La app sigue
--   leyendo y escribiendo app_estado igual que siempre: nada cambia para los
--   usuarios. Si la copia falla, el guardado de la app NO se cancela: el
--   error queda anotado en public.sync_error y se reintenta en el próximo.
--
--   Es de una sola vía: app → tablas. Lo que edites a mano en las tablas NO
--   llega a la app.
--
-- CÓMO CORRERLO
--   Supabase Studio → SQL Editor → New query → pegar todo → Run
--   Requiere: app_estado.sql, roles.sql y supabase_migracion.sql ya corridos.
--   Si volvés a correr supabase_migracion.sql, corré este otra vez después.
--   Idempotente. Todo o nada: si algo falla, no queda ningún cambio.
--   Para desactivarlo, ver el final del archivo.
-- ═══════════════════════════════════════════════════════════════════════

BEGIN;
-- Si alguna tabla está ocupada, abortar pronto en vez de hacer esperar a la app.
SET LOCAL lock_timeout = '5s';

-- ───────────────────────────────────────────────────────────────
-- 1. COLUMNAS Y TABLAS QUE FALTABAN
-- ───────────────────────────────────────────────────────────────

-- app_id = id del turno en la app; app_datos = el turno tal como lo mandó.
ALTER TABLE public.turno ADD COLUMN IF NOT EXISTS app_id    text;
ALTER TABLE public.turno ADD COLUMN IF NOT EXISTS app_datos jsonb;

-- Horas extra ya calculadas, con la misma regla y los mismos ajustes que la app.
-- costo_extra_crc incluye el recargo; costo_total_crc = lo que muestra la app.
ALTER TABLE public.turno ADD COLUMN IF NOT EXISTS horas_normales   numeric(6,2);
ALTER TABLE public.turno ADD COLUMN IF NOT EXISTS horas_extra      numeric(6,2);
ALTER TABLE public.turno ADD COLUMN IF NOT EXISTS costo_normal_crc numeric(14,0);
ALTER TABLE public.turno ADD COLUMN IF NOT EXISTS costo_extra_crc  numeric(14,0);
ALTER TABLE public.turno ADD COLUMN IF NOT EXISTS costo_total_crc  numeric(14,0);

CREATE UNIQUE INDEX IF NOT EXISTS ux_turno_app_id ON public.turno (app_id);

-- La app permite dos turnos de la misma persona con igual hora de entrada.
-- La regla se conserva solo para los turnos que no vienen de la app.
ALTER TABLE public.turno DROP CONSTRAINT IF EXISTS turno_colaborador_id_fecha_hora_entrada_key;
CREATE UNIQUE INDEX IF NOT EXISTS ux_turno_directo
  ON public.turno (colaborador_id, fecha, hora_entrada) WHERE app_id IS NULL;

-- Ajustes generales (tarifa, bloqueMin, umbralExtra, factorExtra).
CREATE TABLE IF NOT EXISTS public.parametro (
  clave          text PRIMARY KEY,
  valor          jsonb NOT NULL,
  actualizado_en timestamptz NOT NULL DEFAULT now()
);

-- Bitácora completa: la app conserva 2000 entradas y se puede vaciar; esta no.
CREATE TABLE IF NOT EXISTS public.bitacora (
  id      text PRIMARY KEY,
  ts      timestamptz,
  usuario text,
  rol     text,
  accion  text,
  entidad text,
  detalle text
);
CREATE INDEX IF NOT EXISTS ix_bitacora_ts ON public.bitacora (ts DESC);

-- Copia de cada turno que desaparece de la app (borrado o pisado).
CREATE TABLE IF NOT EXISTS public.turno_eliminado (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  app_id        text NOT NULL,
  datos         jsonb NOT NULL,
  eliminado_en  timestamptz NOT NULL DEFAULT now(),
  eliminado_por uuid
);

-- Lo que no se pudo copiar, y por qué.
CREATE TABLE IF NOT EXISTS public.sync_error (
  ambito     text NOT NULL,
  ref        text NOT NULL,
  mensaje    text NOT NULL,
  datos      jsonb,
  ultima_en  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (ambito, ref)
);

-- Solo lectura para usuarios del sistema; errores y eliminados, solo admin.
ALTER TABLE public.parametro       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bitacora        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.turno_eliminado ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sync_error      ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS parametro_lectura ON public.parametro;
CREATE POLICY parametro_lectura ON public.parametro
  FOR SELECT TO authenticated USING (public.es_del_sistema());
DROP POLICY IF EXISTS bitacora_lectura ON public.bitacora;
CREATE POLICY bitacora_lectura ON public.bitacora
  FOR SELECT TO authenticated USING (public.es_del_sistema());
DROP POLICY IF EXISTS turno_eliminado_lectura ON public.turno_eliminado;
CREATE POLICY turno_eliminado_lectura ON public.turno_eliminado
  FOR SELECT TO authenticated USING (public.es_admin());
DROP POLICY IF EXISTS sync_error_lectura ON public.sync_error;
CREATE POLICY sync_error_lectura ON public.sync_error
  FOR SELECT TO authenticated USING (public.es_admin());

REVOKE ALL ON public.parametro, public.bitacora, public.turno_eliminado, public.sync_error
  FROM anon, authenticated;
GRANT SELECT ON public.parametro, public.bitacora, public.turno_eliminado, public.sync_error
  TO authenticated;

-- ───────────────────────────────────────────────────────────────
-- 2. REGLAS QUE LA APP NO APLICA
--    La app acepta turnos traslapados y repartos que exceden la jornada
--    (solo avisa). Se exceptúan sus turnos; para el resto todo sigue igual.
-- ───────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.fn_sin_solape()
RETURNS trigger
LANGUAGE plpgsql SET search_path = ''
AS $$
BEGIN
  IF NEW.app_id IS NOT NULL THEN RETURN NEW; END IF;
  IF EXISTS (
    SELECT 1 FROM public.turno t
     WHERE t.colaborador_id = NEW.colaborador_id
       AND t.fecha = NEW.fecha
       AND t.id <> NEW.id
       AND (NEW.hora_entrada, NEW.hora_salida) OVERLAPS (t.hora_entrada, t.hora_salida)
  ) THEN
    RAISE EXCEPTION 'El colaborador ya tiene un turno que se traslapa ese día';
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.fn_valida_reparto()
RETURNS trigger
LANGUAGE plpgsql SET search_path = ''
AS $$
DECLARE v_asignadas numeric; v_jornada numeric; v_app text;
BEGIN
  SELECT t.horas_totales, t.app_id INTO v_jornada, v_app
    FROM public.turno t WHERE t.id = NEW.turno_id;
  IF v_app IS NOT NULL THEN RETURN NEW; END IF;
  SELECT COALESCE(SUM(te.horas_asignadas), 0) INTO v_asignadas
    FROM public.turno_embarque te WHERE te.turno_id = NEW.turno_id;
  IF v_jornada IS NOT NULL AND v_asignadas > v_jornada + 0.01 THEN
    RAISE EXCEPTION 'El reparto por embarque (% h) excede la jornada del turno (% h)', v_asignadas, v_jornada;
  END IF;
  RETURN NEW;
END $$;

-- ───────────────────────────────────────────────────────────────
-- 3. COPIA DEL DOCUMENTO A LAS TABLAS
-- ───────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.fn_sync_anotar(p_ambito text, p_ref text, p_msg text, p_datos jsonb DEFAULT NULL)
RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = ''
AS $$
  INSERT INTO public.sync_error (ambito, ref, mensaje, datos)
  VALUES (p_ambito, p_ref, p_msg, p_datos)
  ON CONFLICT (ambito, ref) DO UPDATE
    SET mensaje = EXCLUDED.mensaje, datos = EXCLUDED.datos, ultima_en = now();
$$;

-- Solo toca lo que cambió respecto a las tablas, así que guardar sigue siendo
-- rápido y lo que haya quedado pendiente se completa solo en el próximo guardado.
-- p_max: tiempo máximo para copiar turnos (NULL = sin límite, para la carga inicial).
CREATE OR REPLACE FUNCTION public.sincronizar_tablas(p_datos jsonb, p_max interval DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' SET lock_timeout = '2s'
AS $$
DECLARE
  v_t       record;
  v_turno   uuid;
  v_depto   smallint;
  v_colab   integer;
  v_cli     integer;
  v_usuario uuid;
  v_tarifa  numeric;
  v_viejos  uuid[];
  v_embs    uuid[];
  v_ini     timestamptz := clock_timestamp();
  v_faltan  boolean := false;
  v_hoy     date := (now() AT TIME ZONE 'America/Costa_Rica')::date;
BEGIN
  -- Documento incompleto: no tocar nada (evita vaciar las tablas por error).
  IF jsonb_typeof(p_datos->'turnos') IS DISTINCT FROM 'array' THEN
    PERFORM public.fn_sync_anotar('general', 'documento', 'El documento no trae la lista de turnos; no se sincronizó.');
    RETURN;
  END IF;

  -- El chequeo de reparto es diferido: sin esto fallaría en el COMMIT, fuera
  -- del alcance de los EXCEPTION, y tumbaría el guardado de la app.
  SET CONSTRAINTS public.tg_valida_reparto IMMEDIATE;

  SELECT p.id INTO v_usuario FROM public.perfil p WHERE p.id = auth.uid();

  -- 3.1 Catálogos: activo = está en la lista de la app.
  BEGIN
    INSERT INTO public.departamento (nombre, orden)
    SELECT trim(x.v), (min(x.n) * 10)::smallint
      FROM jsonb_array_elements_text(p_datos->'departamentos') WITH ORDINALITY AS x(v, n)
     WHERE trim(x.v) <> ''
       AND NOT EXISTS (SELECT 1 FROM public.departamento d WHERE d.nombre = trim(x.v))
     GROUP BY trim(x.v);

    INSERT INTO public.cliente (nombre)
    SELECT DISTINCT trim(x.v) FROM jsonb_array_elements_text(p_datos->'clientes') AS x(v)
     WHERE trim(x.v) <> ''
       AND NOT EXISTS (SELECT 1 FROM public.cliente c WHERE c.nombre = trim(x.v));

    INSERT INTO public.colaborador (nombre_completo)
    SELECT DISTINCT trim(x.v) FROM jsonb_array_elements_text(p_datos->'colaboradores') AS x(v)
     WHERE trim(x.v) <> ''
       AND NOT EXISTS (SELECT 1 FROM public.colaborador c WHERE c.nombre_completo = trim(x.v));

    UPDATE public.departamento d SET activo = NOT d.activo
     WHERE jsonb_typeof(p_datos->'departamentos') = 'array'
       AND d.activo <> (d.nombre IN (SELECT trim(v) FROM jsonb_array_elements_text(p_datos->'departamentos') AS x(v)));
    UPDATE public.cliente c SET activo = NOT c.activo
     WHERE jsonb_typeof(p_datos->'clientes') = 'array'
       AND c.activo <> (c.nombre IN (SELECT trim(v) FROM jsonb_array_elements_text(p_datos->'clientes') AS x(v)));
    UPDATE public.colaborador c SET activo = NOT c.activo
     WHERE jsonb_typeof(p_datos->'colaboradores') = 'array'
       AND c.activo <> (c.nombre_completo IN (SELECT trim(v) FROM jsonb_array_elements_text(p_datos->'colaboradores') AS x(v)));

    DELETE FROM public.sync_error WHERE ambito = 'catalogos';
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.fn_sync_anotar('catalogos', '-', SQLERRM);
  END;

  -- 3.2 Parámetros y tarifa (la vigente se cierra y se abre una nueva).
  BEGIN
    INSERT INTO public.parametro AS p (clave, valor)
    SELECT k, p_datos->k
      FROM unnest(ARRAY['tarifa','bloqueMin','umbralExtra','factorExtra']) AS k
     WHERE p_datos ? k
    ON CONFLICT (clave) DO UPDATE SET valor = EXCLUDED.valor, actualizado_en = now()
      WHERE p.valor IS DISTINCT FROM EXCLUDED.valor;

    v_tarifa := NULLIF(p_datos->>'tarifa', '')::numeric;
    IF v_tarifa > 0 AND NOT EXISTS (
      SELECT 1 FROM public.tarifa
       WHERE proveedor_id IS NULL AND vigente_hasta IS NULL AND monto_crc = round(v_tarifa, 2)
    ) THEN
      UPDATE public.tarifa SET monto_crc = v_tarifa
       WHERE proveedor_id IS NULL AND vigente_hasta IS NULL AND vigente_desde >= v_hoy;
      IF NOT FOUND THEN
        UPDATE public.tarifa SET vigente_hasta = v_hoy - 1
         WHERE proveedor_id IS NULL AND vigente_hasta IS NULL;
        INSERT INTO public.tarifa (proveedor_id, monto_crc, vigente_desde) VALUES (NULL, v_tarifa, v_hoy);
      END IF;
    END IF;
    DELETE FROM public.sync_error WHERE ambito = 'parametros';
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.fn_sync_anotar('parametros', '-', SQLERRM);
  END;

  -- 3.3 Presupuestos mensuales globales: { "2026-08": 4200000 }
  BEGIN
    IF jsonb_typeof(p_datos->'presupuestos') = 'object' THEN
      INSERT INTO public.presupuesto AS p (anio, mes, monto_crc)
      SELECT split_part(e.key, '-', 1)::smallint, split_part(e.key, '-', 2)::smallint, e.value::numeric
        FROM jsonb_each_text(p_datos->'presupuestos') e
       WHERE e.key ~ '^\d{4}-\d{2}$' AND e.value IS NOT NULL
      ON CONFLICT (anio, mes) WHERE departamento_id IS NULL
      DO UPDATE SET monto_crc = EXCLUDED.monto_crc, aprobado_en = now()
        WHERE p.monto_crc IS DISTINCT FROM EXCLUDED.monto_crc;

      DELETE FROM public.presupuesto p
       WHERE p.departamento_id IS NULL
         AND NOT (p_datos->'presupuestos' ? (p.anio || '-' || lpad(p.mes::text, 2, '0')));
    END IF;
    DELETE FROM public.sync_error WHERE ambito = 'presupuestos';
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.fn_sync_anotar('presupuestos', '-', SQLERRM);
  END;

  -- 3.4 Bitácora: solo se agrega, nunca se borra.
  BEGIN
    IF jsonb_typeof(p_datos->'bitacora') = 'array' THEN
      INSERT INTO public.bitacora (id, ts, usuario, rol, accion, entidad, detalle)
      SELECT b->>'id',
             CASE WHEN b->>'ts' ~ '^\d{4}-\d{2}-\d{2}T' THEN (b->>'ts')::timestamptz END,
             b->>'usuario', b->>'rol', b->>'accion', b->>'entidad', b->>'detalle'
        FROM jsonb_array_elements(p_datos->'bitacora') AS b
       WHERE b->>'id' IS NOT NULL
         AND NOT EXISTS (SELECT 1 FROM public.bitacora x WHERE x.id = b->>'id')
      ON CONFLICT (id) DO NOTHING;
    END IF;
    DELETE FROM public.sync_error WHERE ambito = 'bitacora';
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.fn_sync_anotar('bitacora', '-', SQLERRM);
  END;

  -- 3.5 Turnos que ya no están en la app: se archivan y se quitan.
  BEGIN
    SELECT array_agg(t.id) INTO v_viejos
      FROM public.turno t
     WHERE t.app_id IS NOT NULL
       AND t.app_id NOT IN (SELECT e->>'id' FROM jsonb_array_elements(p_datos->'turnos') e
                             WHERE e->>'id' IS NOT NULL);
    IF v_viejos IS NOT NULL THEN
      INSERT INTO public.turno_eliminado (app_id, datos, eliminado_por)
      SELECT t.app_id, t.app_datos, auth.uid() FROM public.turno t WHERE t.id = ANY (v_viejos);
      WITH sueltos AS (
        DELETE FROM public.turno_embarque te WHERE te.turno_id = ANY (v_viejos) RETURNING te.embarque_id
      )
      SELECT array_agg(DISTINCT s.embarque_id) INTO v_embs FROM sueltos s;
      DELETE FROM public.turno t WHERE t.id = ANY (v_viejos);
      DELETE FROM public.embarque e
       WHERE e.id = ANY (v_embs)
         AND NOT EXISTS (SELECT 1 FROM public.turno_embarque te WHERE te.embarque_id = e.id);
    END IF;
    DELETE FROM public.sync_error WHERE ambito = 'eliminados';
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.fn_sync_anotar('eliminados', '-', SQLERRM);
  END;

  -- 3.6 Turnos nuevos o modificados. Uno malo no detiene a los demás.
  DELETE FROM public.sync_error WHERE ambito = 'turno';

  FOR v_t IN
    SELECT x.app_id, x.d
      FROM (SELECT DISTINCT ON (e->>'id') e->>'id' AS app_id, e AS d
              FROM jsonb_array_elements(p_datos->'turnos') WITH ORDINALITY AS j(e, n)
             ORDER BY e->>'id', n DESC) x
      LEFT JOIN public.turno t ON t.app_id = x.app_id
     WHERE t.id IS NULL OR t.app_datos IS DISTINCT FROM x.d
  LOOP
    IF clock_timestamp() - v_ini > p_max THEN
      PERFORM public.fn_sync_anotar('general', 'pendientes',
        'Quedaron turnos por copiar; se completan en el próximo guardado.');
      v_faltan := true;
      EXIT;
    END IF;
    BEGIN
      IF v_t.app_id IS NULL THEN RAISE EXCEPTION 'Turno sin id'; END IF;

      -- Los nombres que ya no están en el catálogo se crean como inactivos.
      SELECT id INTO v_depto FROM public.departamento WHERE nombre = trim(v_t.d->>'departamento');
      IF v_depto IS NULL THEN
        INSERT INTO public.departamento (nombre, activo) VALUES (trim(v_t.d->>'departamento'), false)
        RETURNING id INTO v_depto;
      END IF;
      SELECT id INTO v_cli FROM public.cliente WHERE nombre = trim(v_t.d->>'cliente');
      IF v_cli IS NULL THEN
        INSERT INTO public.cliente (nombre, activo) VALUES (trim(v_t.d->>'cliente'), false)
        RETURNING id INTO v_cli;
      END IF;
      SELECT min(id) INTO v_colab FROM public.colaborador WHERE nombre_completo = trim(v_t.d->>'colaborador');
      IF v_colab IS NULL THEN
        INSERT INTO public.colaborador (nombre_completo, activo) VALUES (trim(v_t.d->>'colaborador'), false)
        RETURNING id INTO v_colab;
      END IF;

      -- Al editar se conservan la tarifa congelada y quién lo registró.
      INSERT INTO public.turno (app_id, app_datos, fecha, departamento_id, colaborador_id, cliente_id,
                                hora_entrada, hora_salida, descanso_min, nota, registrado_por, tarifa_hora_crc)
      VALUES (v_t.app_id, v_t.d, (v_t.d->>'fecha')::date, v_depto, v_colab, v_cli,
              (v_t.d->>'entrada')::time, (v_t.d->>'salida')::time,
              COALESCE(NULLIF(v_t.d->>'descansoMin', '')::numeric, 0)::smallint,
              NULLIF(v_t.d->>'nota', ''), v_usuario, NULLIF(p_datos->>'tarifa', '')::numeric)
      ON CONFLICT (app_id) DO UPDATE SET
        app_datos = EXCLUDED.app_datos, fecha = EXCLUDED.fecha,
        departamento_id = EXCLUDED.departamento_id, colaborador_id = EXCLUDED.colaborador_id,
        cliente_id = EXCLUDED.cliente_id, hora_entrada = EXCLUDED.hora_entrada,
        hora_salida = EXCLUDED.hora_salida, descanso_min = EXCLUDED.descanso_min, nota = EXCLUDED.nota
      RETURNING id INTO v_turno;

      -- Embarques: se rehacen los vínculos del turno.
      WITH q AS (DELETE FROM public.turno_embarque WHERE turno_id = v_turno RETURNING embarque_id)
      SELECT array_agg(q.embarque_id) INTO v_embs FROM q;

      IF jsonb_typeof(v_t.d->'embarques') = 'array' THEN
        WITH cod AS (
          SELECT upper(trim(e->>'codigo')) AS codigo,
                 NULLIF(sum(COALESCE(NULLIF(e->>'horas', '')::numeric, 0)), 0) AS horas
            FROM jsonb_array_elements(v_t.d->'embarques') e
           WHERE COALESCE(trim(e->>'codigo'), '') <> ''
           GROUP BY 1
        ), emb AS (
          INSERT INTO public.embarque (codigo, cliente_id, fecha_arribo)
          SELECT cod.codigo, v_cli, (v_t.d->>'fecha')::date FROM cod
          ON CONFLICT (codigo, fecha_arribo) DO UPDATE SET cliente_id = EXCLUDED.cliente_id
          RETURNING id, codigo
        )
        INSERT INTO public.turno_embarque (turno_id, embarque_id, horas_asignadas)
        SELECT v_turno, emb.id, cod.horas FROM emb JOIN cod USING (codigo);
      END IF;

      -- Limpia los embarques que esta edición dejó sin ningún turno.
      DELETE FROM public.embarque e
       WHERE e.id = ANY (v_embs)
         AND NOT EXISTS (SELECT 1 FROM public.turno_embarque te WHERE te.embarque_id = e.id);
    EXCEPTION WHEN OTHERS THEN
      PERFORM public.fn_sync_anotar('turno', COALESCE(v_t.app_id, '(sin id)'), SQLERRM, v_t.d);
    END;
  END LOOP;

  -- 3.7 Horas extra (misma regla que repartoExtraDiario en la app): el umbral es
  -- por persona y por DÍA; los primeros turnos consumen las horas normales y el
  -- excedente cae en los últimos. Se usa la tarifa actual, igual que la app.
  BEGIN
    WITH par AS (
      SELECT COALESCE(NULLIF(p_datos->>'tarifa', '')::numeric, 2750)     AS tarifa,
             COALESCE(NULLIF(p_datos->>'bloqueMin', '')::numeric, 15)    AS bloque,
             COALESCE(NULLIF(p_datos->>'umbralExtra', '')::numeric, 9.5) AS umbral,
             COALESCE(NULLIF(p_datos->>'factorExtra', '')::numeric, 1.5) AS factor
    ), orden AS (
      SELECT e->>'id' AS app_id, max(n) AS n
        FROM jsonb_array_elements(p_datos->'turnos') WITH ORDINALITY AS j(e, n)
       GROUP BY 1
    ), minutos AS (
      SELECT t.id, t.fecha, t.colaborador_id, t.hora_entrada, t.hora_salida, o.n,
             GREATEST(0, EXTRACT(EPOCH FROM (t.hora_salida - t.hora_entrada)) / 60
                         + CASE WHEN t.hora_salida < t.hora_entrada THEN 1440 ELSE 0 END
                         - t.descanso_min) AS m
        FROM public.turno t JOIN orden o ON o.app_id = t.app_id
    ), horas AS (
      SELECT q.*, round(CASE WHEN par.bloque > 1 THEN round(q.m / par.bloque) * par.bloque ELSE q.m END / 60, 2) AS h
        FROM minutos q CROSS JOIN par
    ), acum AS (
      SELECT x.id, x.h,
             COALESCE(sum(x.h) OVER (PARTITION BY x.fecha, x.colaborador_id
                                     ORDER BY x.hora_entrada, x.hora_salida, x.n
                                     ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 0) AS previas
        FROM horas x
    ), reparto AS (
      SELECT a.id, a.h,
             CASE WHEN par.umbral > 0 THEN round(LEAST(a.h, GREATEST(0, par.umbral - a.previas)), 2)
                  ELSE a.h END AS hn,
             par.tarifa, par.factor
        FROM acum a CROSS JOIN par
    ), calc AS (
      SELECT id, hn, h - hn AS he,
             -- float8 y floor(x + 0.5): mismo redondeo que Math.round en la app.
             floor(hn::float8 * tarifa::float8 + 0.5)::numeric AS cn,
             floor((h - hn)::float8 * factor::float8 * tarifa::float8 + 0.5)::numeric AS ce,
             floor((hn::float8 + (h - hn)::float8 * factor::float8) * tarifa::float8 + 0.5)::numeric AS ct
        FROM reparto
    )
    UPDATE public.turno t
       SET horas_normales = c.hn, horas_extra = c.he,
           costo_normal_crc = c.cn, costo_extra_crc = c.ce, costo_total_crc = c.ct
      FROM calc c
     WHERE t.id = c.id
       AND (t.horas_normales, t.horas_extra, t.costo_normal_crc, t.costo_extra_crc, t.costo_total_crc)
           IS DISTINCT FROM (c.hn, c.he, c.cn, c.ce, c.ct);
    DELETE FROM public.sync_error WHERE ambito = 'horas_extra';
  EXCEPTION WHEN OTHERS THEN
    PERFORM public.fn_sync_anotar('horas_extra', '-', SQLERRM);
  END;

  IF NOT v_faltan THEN
    DELETE FROM public.sync_error WHERE ambito = 'general';
  END IF;
END $$;

-- Vista legible: un turno por fila, con sus horas extra y costos.
CREATE OR REPLACE VIEW public.v_turno_extra WITH (security_invoker = on) AS
SELECT t.id, t.fecha, d.nombre AS departamento, co.nombre_completo AS colaborador,
       cl.nombre AS cliente, t.hora_entrada, t.hora_salida, t.descanso_min,
       t.horas_normales + t.horas_extra AS horas,
       t.horas_normales, t.horas_extra,
       t.costo_normal_crc, t.costo_extra_crc, t.costo_total_crc, t.nota
  FROM public.turno t
  JOIN public.departamento d ON d.id  = t.departamento_id
  JOIN public.cliente cl     ON cl.id = t.cliente_id
  JOIN public.colaborador co ON co.id = t.colaborador_id
 WHERE t.app_id IS NOT NULL;
REVOKE ALL ON public.v_turno_extra FROM anon, authenticated;
GRANT SELECT ON public.v_turno_extra TO authenticated;

-- ───────────────────────────────────────────────────────────────
-- 4. TRIGGER: corre en cada guardado y nunca lo bloquea
-- ───────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.fn_app_estado_a_tablas()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  BEGIN
    PERFORM public.sincronizar_tablas(NEW.datos, interval '2 seconds');
  EXCEPTION WHEN OTHERS THEN
    BEGIN
      PERFORM public.fn_sync_anotar('general', 'sincronizar_tablas', SQLERRM);
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'sincronizar_tablas: %', SQLERRM;
    END;
  END;
  RETURN NULL;
END $$;

-- Funciones internas: nadie las llama desde la API.
REVOKE ALL ON FUNCTION public.sincronizar_tablas(jsonb, interval)       FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.fn_sync_anotar(text, text, text, jsonb)   FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.fn_app_estado_a_tablas()                  FROM PUBLIC, anon, authenticated;

-- ───────────────────────────────────────────────────────────────
-- 5. CARGA INICIAL de todo lo que ya existe, y activación
--    La carga pesada va antes del trigger para no frenar a la app; la
--    segunda pasada recoge lo que se haya guardado mientras tanto.
-- ───────────────────────────────────────────────────────────────

SELECT public.sincronizar_tablas(datos) FROM public.app_estado WHERE clave = 'cedis:datos:v2';

DROP TRIGGER IF EXISTS tg_app_estado_a_tablas ON public.app_estado;
CREATE TRIGGER tg_app_estado_a_tablas
  AFTER INSERT OR UPDATE ON public.app_estado
  FOR EACH ROW WHEN (NEW.clave = 'cedis:datos:v2')
  EXECUTE FUNCTION public.fn_app_estado_a_tablas();

SELECT public.sincronizar_tablas(datos) FROM public.app_estado WHERE clave = 'cedis:datos:v2';

COMMIT;

-- ───────────────────────────────────────────────────────────────
-- 6. VERIFICACIÓN (se puede correr sola cuando quieras)
--    turnos_app = turnos_tabla y errores = 0 → todo está en tablas.
--    Si no devuelve filas, o ultimo_guardado es viejo, la app no está
--    guardando en la nube: ver supabse/diagnostico.sql (roles).
-- ───────────────────────────────────────────────────────────────
SELECT a.actualizado AT TIME ZONE 'America/Costa_Rica'               AS ultimo_guardado,
       jsonb_array_length(a.datos->'turnos')                         AS turnos_app,
       (SELECT count(*) FROM public.turno WHERE app_id IS NOT NULL)  AS turnos_tabla,
       (SELECT sum(horas_extra) FROM public.turno)                   AS horas_extra,
       (SELECT count(*) FROM public.embarque)                        AS embarques,
       (SELECT count(*) FROM public.colaborador)                     AS colaboradores,
       (SELECT count(*) FROM public.presupuesto)                     AS presupuestos,
       (SELECT count(*) FROM public.bitacora)                        AS bitacora,
       (SELECT count(*) FROM public.sync_error)                      AS errores
  FROM public.app_estado a
 WHERE a.clave = 'cedis:datos:v2';

-- Detalle de errores:       SELECT * FROM public.sync_error;
-- Turnos con horas extra:   SELECT * FROM public.v_turno_extra ORDER BY fecha DESC;
-- Turnos borrados/pisados:  SELECT * FROM public.turno_eliminado ORDER BY eliminado_en DESC;

-- PARA DESACTIVARLO (la app sigue igual y las tablas quedan como estén):
--   DROP TRIGGER IF EXISTS tg_app_estado_a_tablas ON public.app_estado;
