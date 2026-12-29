import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  ResponsiveContainer, ComposedChart, Bar, Line, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ReferenceLine, Cell, LineChart
} from "recharts";

/* ═══════════════════════════════════════════════════════════════
   MARCA OLO — único punto de cambio de la identidad visual.
   Colores muestreados del logo y de la aplicación de movilidad.
   ═══════════════════════════════════════════════════════════════ */
const MARCA = {
  logo: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAK0AAABQCAYAAABro/WEAAANs0lEQVR42u2df3BU13XHv+fe+3ZXWklIyAgwIH6ZH8bBP3DHiQtjEYyTGJxOabrKdBxjp2Ech7h2sDM1f6SzrMNM43HriTNTu/WQ1g2eJMPOkKRDWjdjGtZgO60NNhgLCyEhflh2JEC/Vrt6+969p3/srvgxaAWktfbB/cy80Wh3pXvvOd937zn3vX2HcBYqHEZKib9+/PGFBw4cXKlZ351NZ+Z6fm6aEwpPHBoaYt/zyBgDEKEsYQYJgWg0CsdxuK+39/DE+vqsp/33GiZNOrj45pv3btq8eQ8R+YW/EADM5TTR1NSkUqmU//i3v/3cvnfe2eC6OV8QqVE+bqSUgggr97z99k4AEoC+gpGN9JOZo9/dsGFF68GWJRC04szp03We70+OVlY2pIfS7OU8YpQxzBBCIBQKoTIaRX9ff3t9fX0mWlV5YEJt7a4/uvPOnU88+eRR3/OK4+bCATpHsCylxLqvf7354Hv7H0wPDt6V87wq3/fBhmHYwBgDIQSoXMV6oVKMATPDcRywMZBSQkiJcDiMcCT8fmPjrJ9s++X2F4goE4/HRSKRMJcr2ofuv/+5N3bv2eD7vk8YRbQEQ0RCClp5+PjxKxJtsX/HjvXV/c1T679zuK21eTiTXTiczcLXuqADhtY6UD5iZhhjoJQCM0MVfFRZWTlYXV2ze/L1U57btn37TuYRvbJiZiIiYubwl7/0pX/63e49azPZLIwxICJDRCBBUKSKMzEK/6DskVIWDcMkBBtm1p6HnOvK9CAtHuwfeHbF0mUPP75+fXMikXjvcoULAEIIOI6T12YJoeSFdGXjKPZr/bp1t6796r3be7q7Z7uuCwZYCGGo0DAJIilloHxUtNkFPqK+3t7q/v7+VadO9az6k3vv/ckvf/3rbxJRjgGI5uZm4TiOWbN69U/b246sHUynPQBaCMFEJApTs2BmYubAGKPouHPOUAFAEpEUUoKEMDnP844dOzbvzT17fvP0955ekEgkOB6PiyttZ6zjDxAsP/PMMwve+Z+3f3PixPHZOc/zpFJGSklEJIs+AiPYPmIu+kgIKZmIdCab9Q9/2Lp2zeov/1Q5jmkGhEgmk/ovvvKV5o72jjWu6+aUUk5h+SJc3QgicqSUXm9v36S3fvf6FmYWSJRZLxMAM4udr/7nlt7e3klSKp+IHM47+GqGAEglpRp23VxH+5E1D33ta81JQAtmFq1tbU9lhoZYKSWDdJb+H+FoY/QnXR8ve2z9+mUJJEwsFpPl0LFYLCYTSJj1Dz+8rPvjj5dpYzQAdS05h5nhKCUzQ0N86ODBp5hZqG+sXbskPTB4C+c/IEvEHszMOshn7WhvKil5aGiI9+97NwYglUwmy2KV6S7044P3349ls1mWUvIYawcYlM9WguYgZmCUCZOZJQPc19t3yzfWrl2ijnd2rjS+L4lIl3Ks1pqEECqIMcNYDiQiobUm3/e/wMwOEXnFTHU8/ZgCfGZ2lt1xxxd8rUlKKUqthCLjAtoEL7BjwIQdwFGjCpeIjNFaHu/sXKm05rt9rUfNfImIfd+n6dOn986eO2dnznULcX8QbMGkpORTp083tLe13VUQIV3kTCYwI5PNzvnBpk3TAHTG43FKJBLjJtpi+z/YtGlaZigzp5CwjOYkkNbIrrgdfkMdyPPBAdnyAjMo5KBiXyvoyEkg5FxUuEQEX2tozXerYXd4fmH/dTQlGgCyftJ1h3++fXvMHR4OUExAYDD++Lbb7pRSvun7vilk2xf5KGmjtezq6VkIoLOlpWVcvV5sv6unZ6HWuuRKyACkYZz+7EIMLWoEMjlABES0xgDVlZh5qg/hlqPgcGi02VYYYzCcc+crR6lGrTWklFRq6fE8Tw1ns7KwJxiIkOlG3Chb0KLTmUzNJZ3zxqDtw7ZqAOju7h5Xrxfbbz/cXsPGXEqUA8q4wGAGlM2BgyRaAPD8kldYiYiM1nCkbFT9/f2QUo65t0dEHIlEdBnEepfMTbgJLWjRQogxE0gigu/7qK6qml5OY3Bz2VrP90HiEkIyQYAQhSNAga0QY94SwMwQUqJ/YADCdd3AXPL7fw8niDBlasOscurTgvkLFwmiUROUa80/OdeF0CWSsGsNBtCfvyJYNmSyQ76V61nRaq0hrCkuMMxoGfq4JddsZ5QLwwRrBkvQsKK1WNFaLFa0FosVrcWK1mKxorVYrGgtVrQWixWtxWJFa7GitVisaC0WK1qLFa3FYkVrsVjRWqxoLRYrWovFitZisaK1WNFaLFa0FosVrcWK1mKxorVYrGgtVrQWS7mI1j4x8QKDqPIqHkNE9qGJ59sD4lIeqHzNGARAZSRSVsaoikaVnVbyMDOUUhAVFRVWtAUMM955e9975dSn1kOHDxnm8i2e/SmLNhKJQFRGo7pQB3fMPzDGBGqQSSQBANr3L8kgoVAIc2+YXVYPVZaOOKOUAl+K7ZnzNQxM8WcQjkJfxy6fAKM1olVVWvm+1yGlnMfMplRiphwHFRUVEEIEZloeHh7mSCSChsmT8dFHXSXdXRz75ClTPgGAhoaGcR1nsf0b5s9Pd+X7PuZUS+EQKFoBIhms6jbRCkCpkpU8mNlIKYXWfoeqqak5cbrn1LxSJzsR4djRzs8s+cziQ1r7gZlp7/rc5+izt93O6fRQtPCYflnCKMIJhdxbFi06AgCLFi0aV9EW259cX/+hkFIjX03zonXQiBlaCEze8RYaUgcAbRCY54czg5SCPPYJOOKUmnFZCIHKaNWHioheU8pZ4fkeXyxEYGYIITDQ3x8Z6OtbGNTYSpSoDkNERpCQkXDo0IOPPPLxQ9/61rgWvgOAYvvf27z55L//x6tHBwcGbiiUeqVR9oFALZ0QAQvhRnQWUoCSpUqNQjkOJtRMeEMtWLjwta6Pur6f83Ilt7+EECAiE7ik7WxlGDH6CmVYKYlwpHIHEZmmpiaVSqXGe0nhJkARkff5pUtfU1LNNfnAdvSzLxIKTqXG8yKzgo+4ZHwglFLudfV128XzL7ywb9J1kw4WZhw9RrIiCkYLznG2z6MOyxhDoUhE33rL4q0AsHz58rKYrhpiMQaAxlmz/jUcCZMxZqxsOUAJ2GUkYgRNRJhQO+H1LVu3tgki0vMWzEtEo1EqlOG8Zva/iAjGmFwoFJLXT7v+X3744ouHY7GYTCQSZSHaZDKp44B4+ZVX/ru2tu5VAiQDHq4hiMj4Od9UVVfTrUuWfF9rDRGLxeRLL7/8i8lTp7wYDoUdz/OYwT7yNXGvVkx+J8w3Ssrw1Ounvvvkxo0bjTFi27Zt5TXueBxEhOYH7n9k2owZZ9gYxxjjA9C4eicYBmCY2fdynqitneDcevuSZ/7hpZd2x2IxqZLJpAEgf7tnz/r7vvjFgY9OnPzuQH+/8vVIpOAXY10iAgXoui8zg8F87lYK57NwIYVAdVUVps2Y/vNHHnvsr+65557TzEzlttIkEgkTj8fFo48+euyHzz7b9Ktf/OrFnu7fL3NzOWjfBwFM55RRpTwIkI/43DyJmYmZJRFROBQW1dfV9MyeM3vj1p/97J/ZGJlMJjWNRA15T/LfJp5e8tud//XgmTO997ru8Dzt+ygKmI2B7/uBOVWJCI5SI7tEQgo4joNQKHS8trbujdmzGv9xyyuvvG6MweUKtpis/eUDDzz31htvbvA8zyei0W5cMEIIIQStPNTRsRP5auL6MockAJhQKIQ/W736zz/5ffdXM5mhFTk3N9HzvJELKNqYvJgDIFwG8pdli5OiEJBSwgmFdCgU3j979sx/++a6dT/+/KpVJ4vjx0X2/EbeYObQxieeuLGjo+MmKeVNgwPp2q6urnDjzMbFPNJk+VpDKoncsDt05Ej7obr6Opo6dapm5nfnzp27/++ef76ViNLFMXNesZc1oHEQLeLxuCjG20II7N69u+HVHTsWHNi/f5ZU6uaTx05UhsLO5OnTZ8wYymSYCFS+MywQCYXQcbSzNTOUHmycORMT6mpPVtfUtM6cM+eDzZs3t+ZyOQBALBaTyWRyxF4XGtnE43GxK5EQRJQDsL9wjPBBe1swigsTgY2B53lA5/lv/f2PfgQAMhaLIZlM6qAsp0XBFpyIpUuXdgPoBrD73K3J0IEDgbjkTkRwXRcAcKij/aITw65du/SFu1pqFMMYABSPx2nXrl0j20WpVAo519UIDtSEJoGmsy8sX77cbEokmACdTCYDmaUUZx1mpubmZtHd3U3n+IiHh4eDlESLpqam82aN5cuXm0QiYVKplH+xCaXUzaNcuCoT5F0ETiFlkDr7QiqVQuLq2Q7iKwkzygydSqXOe+HC3y8W3FssgcKK1mJFa7FY0VosVrQWK1qLxYrWYrGitVxlKGuCT9HYUlI8Hhc7duwQ9913X6BuKyyXe4ytaD9l0um0W7xMvnfvXmsQK9ryhpkxd/78Wd/ZuLHrzJkzMhqNBuby64RwGDPmzTu5atUq14r2GsodjDHo6e55eeuWH4MRlMiAoH2f6yZOpNVr/vQOAHsvvE3QivYqhoiQHhwUgfo2MxG054GI4GXK56tpVrSf5nSb/xp+cGRLBGJmKWVZ3XBsRfvpx7YUsP7m44RyOvmtjCyBW7GsCSxWtBaLjWnLG2PMyHHVlQLIP4Gn7L4kaUX7B1JRUYGqqirkcjmQuPoWLu37iEajcBynbPr0v8DOU9G9ZN5AAAAAAElFTkSuQmCC",   // logo OLO incrustado, fondo transparente

  fuentes: "https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap",
  display: "'Poppins',ui-sans-serif,system-ui,sans-serif",
  cuerpo:  "'Poppins',ui-sans-serif,system-ui,-apple-system,sans-serif",
  dato:    "'Poppins',ui-sans-serif,system-ui,sans-serif",              // cifras (tabular)
  codigo:  "'IBM Plex Mono',ui-monospace,SFMono-Regular,monospace",     // códigos de contenedor

  fondo:   "#EEF0F1",   // fondo de página OLO
  placa:   "#FFFFFF",   // tarjetas
  placa2:  "#F0F2F3",   // campos de formulario y botones secundarios
  tinta:   "#1A1A1A",   // texto principal
  tinta2:  "#686E73",   // texto secundario (4,5:1 sobre el fondo gris)
  tinta3:  "#8E959A",   // etiquetas y ejes (3,0:1)
  linea:   "#E4E6E8",   // bordes
  linea2:  "#EEF0F1",   // divisiones internas y rejilla de gráficos

  senal:   "#00B497",   // teal OLO exacto — rellenos: cinta del ciclo, barras de progreso
  senalGrafico: "#00A88D",// mismo matiz, 3,0:1 sobre blanco — mínimo para elementos no textuales
  senalOscuro: "#008570",// mismo matiz, 4,6:1 sobre blanco — botones, enlaces y texto teal
  acero:   "#251E1F",   // DATOS — negro del logo: barras de horas y costo real
  acero2:  "#B7E4D9",   // banda de incertidumbre
  acero3:  "#E6F6F2",

  alerta:  "#D93A2B",   // sobregiro
  alertaSuave: "#FDECEA",
  aviso:   "#E29B29",   // "al límite" — punto del semáforo (relleno)
  avisoTexto: "#A06B16", // el mismo ámbar legible como texto (4,6:1)
  ok:      "#008570",
  okSuave: "#E6F6F2",

  radio:      "14px",   // tarjetas
  radioChico: "10px",   // botones y campos
  sombra:  "0 1px 3px rgba(26,26,26,.07), 0 1px 2px rgba(26,26,26,.04)",
};

const CSS = `
@import url('${MARCA.fuentes}');

.cedis{
  --concreto:${MARCA.fondo}; --placa:${MARCA.placa}; --placa-2:${MARCA.placa2};
  --tinta:${MARCA.tinta}; --tinta-2:${MARCA.tinta2}; --tinta-3:${MARCA.tinta3};
  --linea:${MARCA.linea}; --linea-2:${MARCA.linea2};
  --senal:${MARCA.senal}; --senal-oscuro:${MARCA.senalOscuro}; --senal-gr:${MARCA.senalGrafico};
  --acero:${MARCA.acero}; --acero-2:${MARCA.acero2}; --acero-3:${MARCA.acero3};
  --alerta:${MARCA.alerta}; --alerta-suave:${MARCA.alertaSuave};
  --ok:${MARCA.ok}; --ok-suave:${MARCA.okSuave}; --aviso:${MARCA.aviso}; --aviso-texto:${MARCA.avisoTexto};
  --radio:${MARCA.radio}; --radio-chico:${MARCA.radioChico}; --sombra:${MARCA.sombra};
  --dis:${MARCA.display}; --cuerpo:${MARCA.cuerpo}; --dato:${MARCA.dato}; --codigo:${MARCA.codigo};
  font-family:var(--cuerpo); color:var(--tinta); background:var(--concreto);
  min-height:100%; -webkit-font-smoothing:antialiased;
}
.cedis *{box-sizing:border-box;}
.cedis button{font-family:inherit;}
.cedis :focus-visible{outline:2px solid var(--senal); outline-offset:2px;}
@media (prefers-reduced-motion: reduce){ .cedis *{transition:none!important; animation:none!important;} }

/* ── tipografía ── */
.cedis .rot{font-family:var(--dis); text-transform:uppercase; letter-spacing:.11em; font-weight:600; font-size:10.5px; color:var(--tinta-2); line-height:1.2;}
.cedis .rot-b{font-family:var(--dis); text-transform:uppercase; letter-spacing:.08em; font-weight:600;}
.cedis .num{font-family:var(--dato); font-variant-numeric:tabular-nums; font-weight:600; letter-spacing:-.01em;}
.cedis h1,.cedis h2,.cedis h3{font-family:var(--dis); margin:0; font-weight:600; letter-spacing:-.01em;}
.cedis h1{font-size:19px;} .cedis h2{font-size:16px;}
.cedis h3{font-size:11px; letter-spacing:.11em; text-transform:uppercase; color:var(--tinta-2); font-weight:600;}

/* ── estructura ── */
.cedis .marco{max-width:1120px; margin:0 auto; padding:0 16px 120px;}
.cedis .barra{background:#fff; border-bottom:4px solid var(--senal); padding:14px 16px 13px; position:sticky; top:0; z-index:30;}
.cedis .barra-in{max-width:1120px; margin:0 auto; display:flex; align-items:center; gap:14px; flex-wrap:wrap;}
.cedis .barra .divisor{width:1px; align-self:stretch; background:var(--linea);}
.cedis .sello{background:var(--senal-oscuro); color:#fff; font-family:var(--dis); font-weight:600; text-transform:uppercase; letter-spacing:.1em; font-size:10px; padding:5px 10px; border-radius:999px;}

/* ── cinta del ciclo (elemento firma) ── */
.cedis .cinta{background:#fff; border-bottom:1px solid var(--linea); position:sticky; top:0; z-index:20;}
.cedis .cinta-in{max-width:1120px; margin:0 auto; padding:12px 16px 14px;}
.cedis .cinta-cab{display:flex; align-items:baseline; justify-content:space-between; gap:10px; margin-bottom:10px; flex-wrap:wrap;}
.cedis .corchete{display:flex; align-items:stretch; border-top:3px solid var(--senal); border-radius:3px;}
.cedis .dia{flex:1; min-width:0; padding:7px 4px 0; text-align:center; position:relative;}
.cedis .dia-rot{font-family:var(--dis); font-size:10px; font-weight:600; letter-spacing:.07em; color:var(--tinta-3); text-transform:uppercase;}
.cedis .dia-fec{font-family:var(--dato); font-size:10px; color:var(--tinta-3); font-variant-numeric:tabular-nums;}
.cedis .dia.hoy .dia-rot,.cedis .dia.hoy .dia-fec{color:var(--tinta); font-weight:700;}
.cedis .dia.hoy::before{content:""; position:absolute; top:-3px; left:12%; right:12%; height:3px; background:var(--acero); border-radius:3px;}
.cedis .bar-col{height:34px; display:flex; align-items:flex-end; justify-content:center; margin-top:5px;}
.cedis .bar{width:56%; min-height:3px; background:var(--senal); border-radius:3px 3px 0 0; transition:height .3s ease;}
.cedis .bar.vacia{background:var(--linea); height:3px;}
.cedis .dia-h{font-family:var(--dato); font-size:10px; color:var(--tinta-2); padding:3px 0 0; font-variant-numeric:tabular-nums;}

/* ── superficies ── */
.cedis .placa{background:#fff; border-radius:var(--radio); box-shadow:var(--sombra); margin-top:16px; overflow:hidden;}
.cedis .placa-cab{padding:14px 18px; border-bottom:1px solid var(--linea); display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;}
.cedis .placa-cue{padding:18px;}
.cedis .rejilla{display:grid; gap:1px; background:var(--linea); border-radius:var(--radio); box-shadow:var(--sombra); overflow:hidden;}
.cedis .kpi{background:#fff; padding:14px 16px;}
.cedis .kpi .rot{margin-bottom:7px;}
.cedis .kpi-v{font-family:var(--dato); font-variant-numeric:tabular-nums; font-size:25px; font-weight:600; line-height:1.1; letter-spacing:-.025em;}
.cedis .kpi-s{font-size:12.5px; color:var(--tinta-2); margin-top:4px; line-height:1.45;}
.cedis .g4,.cedis .g2,.cedis .g3{grid-template-columns:repeat(2,1fr);}
@media(max-width:420px){ .cedis .g3,.cedis .g4{grid-template-columns:1fr;} }
@media(min-width:640px){ .cedis .g4{grid-template-columns:repeat(4,1fr);} .cedis .g2{grid-template-columns:repeat(2,1fr);} .cedis .g3{grid-template-columns:repeat(3,1fr);} }

/* ── formulario ── */
.cedis label.campo{display:block; margin-bottom:14px;}
.cedis label.campo>span{display:block; font-family:var(--dis); text-transform:uppercase; letter-spacing:.11em; font-size:10.5px; font-weight:600; color:var(--tinta-2); margin-bottom:6px;}
.cedis input,.cedis select,.cedis textarea{
  width:100%; padding:12px 13px; border:1px solid transparent; background:var(--placa-2);
  font-family:var(--cuerpo); font-size:16px; color:var(--tinta); border-radius:var(--radio-chico);
  transition:border-color .15s, background .15s;
}
.cedis input.num-in{font-variant-numeric:tabular-nums;}
.cedis input:focus,.cedis select:focus,.cedis textarea:focus{background:#fff; border-color:var(--senal); outline:none; box-shadow:0 0 0 3px var(--acero-3);}
.cedis .fila{display:grid; grid-template-columns:1fr 1fr; gap:12px;}
.cedis .chips{display:flex; flex-wrap:wrap; gap:7px;}
.cedis .chip{border:1px solid var(--linea); background:#fff; padding:8px 14px; border-radius:999px; font-family:var(--cuerpo); font-weight:500; font-size:13px; cursor:pointer; color:var(--tinta-2); transition:all .15s;}
.cedis .chip:hover{border-color:var(--senal-oscuro); color:var(--tinta);}
.cedis .chip[aria-pressed="true"]{background:var(--senal-oscuro); border-color:var(--senal-oscuro); color:#fff;}
.cedis .btn{border:1px solid var(--senal-oscuro); background:var(--senal-oscuro); color:#fff; padding:12px 20px; border-radius:var(--radio-chico); font-family:var(--cuerpo); font-weight:600; font-size:14px; cursor:pointer; transition:filter .15s;}
.cedis .btn:hover:not(:disabled){filter:brightness(.93);}
.cedis .btn:disabled{opacity:.4; cursor:not-allowed;}
.cedis .btn-2{background:#fff; color:var(--tinta); border-color:var(--linea);}
.cedis .btn-2:hover:not(:disabled){border-color:var(--tinta-3); filter:none;}
.cedis .btn-s{padding:8px 14px; font-size:13px;}
.cedis .btn-senal{background:var(--senal-oscuro); border-color:var(--senal-oscuro); color:#fff;}
.cedis .btn-peligro{background:#fff; border-color:var(--alerta); color:var(--alerta);}
.cedis .lig{background:none; border:0; color:var(--senal-oscuro); font-size:13px; font-weight:500; cursor:pointer; padding:4px 6px; border-radius:6px;}
.cedis .lig:hover{background:var(--acero-3);}

/* ── embarques ── */
.cedis .emb-fila{display:grid; grid-template-columns:1fr 92px 40px; gap:8px; align-items:center; margin-bottom:9px;}
.cedis .cont-cod{font-family:var(--codigo); text-transform:uppercase; letter-spacing:.04em;}
.cedis .marca{display:inline-block; font-family:var(--codigo); font-size:11px; letter-spacing:.03em; border:1px solid var(--linea); border-radius:6px; padding:3px 7px; text-transform:uppercase; background:var(--placa-2); color:var(--tinta-2); white-space:nowrap;}
.cedis .x{border:1px solid var(--linea); background:#fff; border-radius:var(--radio-chico); width:40px; height:44px; cursor:pointer; color:var(--tinta-2); font-size:17px;}
.cedis .x:hover:not(:disabled){border-color:var(--alerta); color:var(--alerta);}

/* ── tablas ── */
.cedis .tabla-env{overflow-x:auto; -webkit-overflow-scrolling:touch;}
.cedis table{width:100%; border-collapse:collapse; font-size:13.5px; min-width:520px;}
.cedis th{font-family:var(--dis); text-transform:uppercase; letter-spacing:.09em; font-size:10px; font-weight:600; color:var(--tinta-2); text-align:left; padding:10px 14px; border-bottom:1px solid var(--linea); white-space:nowrap;}
.cedis td{padding:11px 14px; border-bottom:1px solid var(--linea-2); vertical-align:top;}
.cedis td.n,.cedis th.n{text-align:right; font-family:var(--dato); font-variant-numeric:tabular-nums; white-space:nowrap;}
.cedis tbody tr:hover{background:var(--linea-2);}
.cedis tr:last-child td{border-bottom:0;}
.cedis .tot td{border-top:2px solid var(--acero); font-weight:600; background:var(--placa-2);}
.cedis .tot:hover td{background:var(--placa-2);}

/* ── desglose ── */
.cedis .desg{display:flex; flex-direction:column; gap:11px;}
.cedis .desg-f{display:grid; grid-template-columns:1fr auto; gap:8px; align-items:baseline;}
.cedis .desg-n{font-size:13.5px; font-weight:500;}
.cedis .pista{height:8px; background:var(--linea-2); grid-column:1/-1; border-radius:999px; overflow:hidden;}
.cedis .pista i{display:block; height:100%; background:var(--senal); border-radius:999px;}

/* ── estados ── */
.cedis .aviso{padding:12px 14px; font-size:13.5px; line-height:1.5; color:var(--aviso-texto); border-left:4px solid var(--aviso); background:#FDF6EA; border-radius:var(--radio-chico);}
.cedis .aviso.rojo{border-color:var(--alerta); background:var(--alerta-suave); color:#8C231A;}
.cedis .aviso.verde{border-color:var(--ok); background:var(--ok-suave); color:#00604F;}
.cedis .vacio{padding:44px 20px; text-align:center; color:var(--tinta-2);}
.cedis .vacio p{margin:0 0 16px; font-size:14px; line-height:1.55;}

/* ── navegación ── */
.cedis .nav{position:fixed; bottom:0; left:0; right:0; background:#fff; display:flex; z-index:40;
  box-shadow:0 -1px 3px rgba(26,26,26,.08); padding-bottom:env(safe-area-inset-bottom);}
.cedis .nav button{flex:1; background:none; border:0; border-top:3px solid transparent; color:var(--tinta-2); padding:12px 4px 14px; font-family:var(--cuerpo); font-weight:500; font-size:13px; cursor:pointer;}
.cedis .nav button[aria-current="page"]{color:var(--senal-oscuro); border-top-color:var(--senal); font-weight:600;}
.cedis .paso{display:flex; align-items:center; gap:8px;}
.cedis .paso button{width:38px; height:38px; border:1px solid var(--linea); background:#fff; border-radius:var(--radio-chico); cursor:pointer; font-size:16px; line-height:1; color:var(--tinta);}
.cedis .paso button:hover:not(:disabled){border-color:var(--senal-oscuro); color:var(--senal-oscuro);}
.cedis .paso button:disabled{opacity:.35; cursor:not-allowed;}
.cedis .toast{position:fixed; left:16px; right:16px; bottom:82px; background:var(--tinta); color:#fff; padding:14px 16px; border-radius:var(--radio-chico); z-index:50; font-size:14px; display:flex; gap:11px; align-items:center; box-shadow:0 6px 20px rgba(26,26,26,.2);}
.cedis .toast .sello{flex-shrink:0;}
@media(min-width:900px){ .cedis .toast{left:auto; right:24px; max-width:420px;} }
.cedis .semaforo{width:10px; height:10px; border-radius:999px; display:inline-block; flex-shrink:0;}

/* ── login ── */
.cedis .login-fondo{min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px; background:var(--concreto);}
.cedis .login-caja{background:#fff; border-radius:var(--radio); box-shadow:var(--sombra); width:100%; max-width:380px; overflow:hidden; border-top:4px solid var(--senal);}
.cedis .login-cab{padding:26px 26px 6px; text-align:center;}
.cedis .login-cab img{height:38px; margin-bottom:14px;}
.cedis .login-cue{padding:10px 26px 26px;}
.cedis .login-err{margin-top:4px; margin-bottom:12px;}
/* etiqueta de rol en la barra superior */
.cedis .usuario-caja{display:flex; align-items:center; gap:10px;}
.cedis .rol-pill{font-family:var(--dis); text-transform:uppercase; letter-spacing:.08em; font-size:9.5px; font-weight:600; padding:4px 9px; border-radius:999px; background:var(--acero-3); color:var(--senal-oscuro); border:1px solid var(--acero-2);}
.cedis .rol-pill.admin{background:var(--acero); color:#fff; border-color:var(--acero);}
`;

/* ════════════════════════════════════════════════════════
   1. REGLAS DE NEGOCIO
   ════════════════════════════════════════════════════════ */

const TARIFA_DEFECTO = 2750;          // ₡ por hora por colaborador
const DIA_CORTE = 5;                  // 5 = viernes (JS: 0=Dom … 6=Sáb)
const DIAS = ["VIE", "SÁB", "DOM", "LUN", "MAR", "MIÉ", "JUE"];
const MESES = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Set","Oct","Nov","Dic"];

/* — fechas locales sin corrimiento UTC — */
const aFecha = (iso) => { const [a,m,d] = iso.split("-").map(Number); return new Date(a, m-1, d); };
const aISO   = (f) => `${f.getFullYear()}-${String(f.getMonth()+1).padStart(2,"0")}-${String(f.getDate()).padStart(2,"0")}`;
const sumaDias = (f, n) => { const x = new Date(f); x.setDate(x.getDate()+n); return x; };
const hoyISO = () => aISO(new Date());
const fmtCorto = (iso) => { const f = aFecha(iso); return `${String(f.getDate()).padStart(2,"0")}/${String(f.getMonth()+1).padStart(2,"0")}`; };
const fmtLargo = (iso) => { const f = aFecha(iso); return `${String(f.getDate()).padStart(2,"0")}/${String(f.getMonth()+1).padStart(2,"0")}/${f.getFullYear()}`; };
// Fecha y hora local a partir de un ISO datetime (para la bitácora).
const fmtFechaHora = (isoTs) => {
  const f = new Date(isoTs);
  if (isNaN(f)) return isoTs || "";
  const p = (n) => String(n).padStart(2, "0");
  return `${p(f.getDate())}/${p(f.getMonth()+1)}/${f.getFullYear()} ${p(f.getHours())}:${p(f.getMinutes())}`;
};

/**
 * Ciclo operativo VIERNES → JUEVES.
 * offset 0 = ciclo que contiene la fecha (en curso);  -1 = ciclo cerrado anterior.
 */
function ciclo(fechaRef = new Date(), offset = 0) {
  const d = new Date(fechaRef); d.setHours(0,0,0,0);
  const atras = (d.getDay() - DIA_CORTE + 7) % 7;   // días transcurridos desde el viernes
  const inicio = sumaDias(d, -atras + offset*7);    // viernes
  const fin = sumaDias(inicio, 6);                  // jueves
  return { inicio: aISO(inicio), fin: aISO(fin), etiqueta: `${fmtCorto(aISO(inicio))} – ${fmtCorto(aISO(fin))}` };
}
/** El viernes se audita el ciclo recién cerrado ⇒ siempre offset −1. */
const cicloAuditoria = (ref = new Date()) => ciclo(ref, -1);
const enRango = (iso, r) => iso >= r.inicio && iso <= r.fin;

/**
 * Horas trabajadas. Soporta turnos que cruzan medianoche y descuenta el
 * tiempo no laborado (almuerzo/café). Redondeo configurable al bloque más cercano.
 */
function horasTurno(entrada, salida, descansoMin = 0, bloqueMin = 1) {
  if (!entrada || !salida) return 0;
  const [h1,m1] = entrada.split(":").map(Number);
  const [h2,m2] = salida.split(":").map(Number);
  let min = (h2*60 + m2) - (h1*60 + m1);
  if (min < 0) min += 1440;                         // el turno cruzó medianoche
  // entrada == salida son 0 h, no 24: casi siempre es un error de digitación
  min = Math.max(0, min - (descansoMin || 0));
  if (bloqueMin > 1) min = Math.round(min / bloqueMin) * bloqueMin;
  return Math.round((min / 60) * 100) / 100;
}
/* ── Horas extra ──
   Reglas de negocio (configurables en Ajustes):
   - El umbral se aplica al TOTAL de horas que un colaborador trabaja en un DÍA,
     sumando todos sus turnos/procesos. Hasta UMBRAL_EXTRA_DEFECTO (9.5) horas en
     el día se pagan a tarifa normal; lo que exceda es extra, a tarifa × FACTOR.
   - El excedente se asigna cronológicamente a los ÚLTIMOS turnos del día, y las
     horas extra se cargan al cliente de esos turnos (no a un selector manual).
   Ejemplo: Pepito 07:00–17:00 (proc. 1 = 10 h) y 17:00–20:00 (proc. 2 = 3 h) = 13 h
   ⇒ 9.5 normales + 3.5 extra; las 3.5 extra caen en el 2º turno (proc. 2). */
const UMBRAL_EXTRA_DEFECTO = 9.5;  // horas normales por colaborador por DÍA antes de la extra
const FACTOR_EXTRA_DEFECTO = 1.5;  // recargo de la hora extra

/** Separa un total de horas en normales y extra según el umbral (uso genérico). */
function desgloseHoras(horasTot, umbral = UMBRAL_EXTRA_DEFECTO) {
  const h = Math.max(0, horasTot || 0);
  const u = umbral > 0 ? umbral : Infinity;
  const normales = Math.min(h, u);
  const extra = Math.max(0, h - u);
  return { normales: Math.round(normales * 100) / 100, extra: Math.round(extra * 100) / 100 };
}

/* ── Reparto diario de horas extra por colaborador ──
   Dada una lista de turnos, agrupa por (fecha + colaborador), ordena cada grupo
   cronológicamente y reparte el umbral diario: los primeros turnos consumen las
   horas normales; cuando se cruza el umbral, el resto del día es extra.
   Devuelve un Map turnoId → { horasNormales, horasExtra } (horas efectivas del turno). */
function repartoExtraDiario(turnos, umbral = UMBRAL_EXTRA_DEFECTO, bloqueMin = 1) {
  const u = umbral > 0 ? umbral : Infinity;
  const grupos = new Map();   // clave "fecha|colaborador" → turnos
  (turnos || []).forEach(t => {
    const k = `${t.fecha}|${t.colaborador || ""}`;
    (grupos.get(k) || grupos.set(k, []).get(k)).push(t);
  });
  const out = new Map();
  grupos.forEach(lista => {
    // Orden cronológico dentro del día: por entrada, luego salida.
    const orden = lista.slice().sort((a, b) =>
      (a.entrada || "").localeCompare(b.entrada || "") || (a.salida || "").localeCompare(b.salida || ""));
    let acum = 0;   // horas ya contadas del día (antes de este turno)
    orden.forEach(t => {
      const h = horasTurno(t.entrada, t.salida, t.descansoMin || 0, bloqueMin);
      // Cuántas de estas h caen bajo el umbral (normales) y cuántas por encima (extra).
      const restanteNormal = Math.max(0, u - acum);
      const normales = Math.min(h, restanteNormal);
      const extra = Math.max(0, h - normales);
      acum += h;
      out.set(t.id, { horasNormales: Math.round(normales * 100) / 100, horasExtra: Math.round(extra * 100) / 100 });
    });
  });
  return out;
}

/* Anota cada turno con _hn (horas normales) y _he (horas extra) según el reparto
   diario por colaborador. Las funciones de costo leen estas anotaciones; si un turno
   no viene anotado, caen al cálculo por-turno (compatibilidad hacia atrás).
   Usar SIEMPRE antes de costear/reportar una lista de turnos. */
function anotarExtra(turnos, umbral = UMBRAL_EXTRA_DEFECTO, bloqueMin = 1) {
  const lista = turnos || [];
  // Idempotente: si ya vienen anotados (p. ej. anotados globalmente antes de filtrar),
  // no se recalcula, para no romper el reparto diario al trabajar sobre un subconjunto.
  if (lista.length && lista.every(t => t._hn != null || t._he != null)) return lista;
  const mapa = repartoExtraDiario(lista, umbral, bloqueMin);
  return lista.map(t => {
    const r = mapa.get(t.id);
    return r ? { ...t, _hn: r.horasNormales, _he: r.horasExtra } : t;
  });
}

/** Devuelve { normales, extra } de un turno: usa la anotación diaria si existe,
    o cae al desglose por-turno (p. ej. en el formulario antes de guardar). */
function horasTurnoNE(t, umbral = UMBRAL_EXTRA_DEFECTO, bloqueMin = 1) {
  if (t && (t._hn != null || t._he != null)) {
    return { normales: Math.round((t._hn || 0) * 100) / 100, extra: Math.round((t._he || 0) * 100) / 100 };
  }
  const h = horasTurno(t.entrada, t.salida, t.descansoMin || 0, bloqueMin);
  return desgloseHoras(h, umbral);
}

/**
 * Costo de UN turno con horas extra. Las primeras `umbral` horas van a tarifa;
 * el excedente a tarifa × factor. Devuelve colones enteros.
 */
function costoTurno(horas, tarifa = TARIFA_DEFECTO, umbral = UMBRAL_EXTRA_DEFECTO, factor = FACTOR_EXTRA_DEFECTO) {
  const { normales, extra } = desgloseHoras(horas, umbral);
  return Math.round((normales + extra * factor) * tarifa);
}

/** Costo de un turno usando su reparto normal/extra diario (anotado) o por-turno. */
function costoDeTurno(t, tarifa, bloqueMin = 1, umbral = UMBRAL_EXTRA_DEFECTO, factor = FACTOR_EXTRA_DEFECTO) {
  const { normales, extra } = horasTurnoNE(t, umbral, bloqueMin);
  return Math.round((normales + extra * factor) * tarifa);
}

/** Suma el costo de una lista de turnos. Anota el reparto diario primero. */
function costoTurnos(turnos, tarifa, bloqueMin = 1, umbral = UMBRAL_EXTRA_DEFECTO, factor = FACTOR_EXTRA_DEFECTO) {
  const anot = anotarExtra(turnos, umbral, bloqueMin);
  return anot.reduce((s, t) => s + costoDeTurno(t, tarifa, bloqueMin, umbral, factor), 0);
}

/** Total de horas extra (para KPIs) de una lista de turnos, con reparto diario. */
function horasExtraTurnos(turnos, bloqueMin = 1, umbral = UMBRAL_EXTRA_DEFECTO) {
  const anot = anotarExtra(turnos, umbral, bloqueMin);
  return Math.round(anot.reduce((s, t) => s + horasTurnoNE(t, umbral, bloqueMin).extra, 0) * 100) / 100;
}

/**
 * Desglose de un turno separando la parte NORMAL de la EXTRA. Ambas se atribuyen
 * al mismo cliente del turno (t.cliente); las horas extra se decidieron a nivel
 * de día/colaborador y caen en los últimos turnos del día (ver anotarExtra).
 * Devuelve las horas y el costo de cada parte.
 */
function desgloseTurnoCliente(t, tarifa, bloqueMin = 1, umbral = UMBRAL_EXTRA_DEFECTO, factor = FACTOR_EXTRA_DEFECTO) {
  const { normales, extra } = horasTurnoNE(t, umbral, bloqueMin);
  // Las horas extra se cargan al mismo cliente del turno donde caen (reparto cronológico).
  const clienteNormal = t.cliente || "—";
  return {
    horasNormales: normales,
    horasExtra: extra,
    clienteNormal,
    clienteExtra: clienteNormal,
    costoNormal: Math.round(normales * tarifa),
    costoExtra: Math.round(extra * factor * tarifa),
  };
}

/** ¿El turno pertenece al `cliente`? (su cliente, normal y extra, son el mismo). */
function turnoTocaCliente(t, cliente) {
  if (!cliente) return true;
  return t.cliente === cliente;
}

/**
 * Horas y costo ATRIBUIBLES a un cliente dentro de un turno.
 * Las horas extra se cargan al cliente del propio turno, así que o todo el turno
 * pertenece al cliente filtrado o nada. Mantiene coherencia entre Embarques y Tablero.
 */
function atribuibleACliente(t, cliente, tarifa, bloqueMin = 1, umbral = UMBRAL_EXTRA_DEFECTO, factor = FACTOR_EXTRA_DEFECTO) {
  const d = desgloseTurnoCliente(t, tarifa, bloqueMin, umbral, factor);
  if (cliente && d.clienteNormal !== cliente) return { horas: 0, normales: 0, extra: 0, costo: 0 };
  return {
    horas: Math.round((d.horasNormales + d.horasExtra) * 100) / 100,   // total (ordinarias + extra)
    normales: d.horasNormales, extra: d.horasExtra,
    costo: d.costoNormal + d.costoExtra,
  };
}

/**
 * Reparte las horas de un turno entre sus embarques.
 * - Si el embarque tiene `horas` cargadas, se respetan.
 * - Las horas del turno que no quedaron asignadas se reparten en partes iguales
 *   entre los embarques SIN horas explícitas (caso más común en patio).
 * - Si ningún embarque trae horas, se divide la jornada completa en partes iguales.
 * Devuelve [{ codigo, horas }] con las horas efectivas por embarque.
 */
function horasPorEmbarque(turno, bloqueMin = 1) {
  const horasTot = horasTurno(turno.entrada, turno.salida, turno.descansoMin || 0, bloqueMin);
  const emb = (turno.embarques || []).filter(e => (e.codigo || "").trim());
  if (!emb.length) return [];
  const conHoras = emb.filter(e => Number(e.horas) > 0);
  const sinHoras = emb.filter(e => !(Number(e.horas) > 0));
  const asignadas = conHoras.reduce((s, e) => s + Number(e.horas), 0);
  const resto = Math.max(0, horasTot - asignadas);
  // Reparto del resto entre los que no tienen horas explícitas.
  const porSin = sinHoras.length ? resto / sinHoras.length : 0;
  return emb.map(e => ({
    codigo: (e.codigo || "").trim().toUpperCase(),
    horas: Number(e.horas) > 0 ? Number(e.horas) : Math.round(porSin * 100) / 100,
  }));
}

/**
 * Agrega el costo por código de embarque a través de MUCHOS turnos y colaboradores.
 * El costo de cada turno (con horas extra, calculadas a nivel de turno) se reparte
 * entre sus embarques en proporción a las horas de cada uno. Así, si un turno tuvo
 * hora extra, ese recargo se prorratea entre los embarques que atendió.
 * Devuelve filas ordenadas por costo descendente.
 */
const SIN_EMBARQUE = "(sin embarque)";   // fila que agrupa horas no asignadas a un contenedor

function costoPorEmbarque(turnosRaw, tarifa, bloqueMin = 1, umbral = UMBRAL_EXTRA_DEFECTO, factor = FACTOR_EXTRA_DEFECTO, cliente = "", incluirSinEmbarque = true) {
  const turnos = anotarExtra(turnosRaw, umbral, bloqueMin);   // reparto diario de extra
  const m = new Map();
  const acumular = (codigo, horas, costo, t, normales = 0, extra = 0) => {
    const a = m.get(codigo) || {
      codigo, horas: 0, normales: 0, extra: 0, costo: 0, turnos: 0, clientes: new Set(), departamentos: new Set(), colaboradores: new Set(),
      primera: t.fecha, ultima: t.fecha,
    };
    a.horas += horas;
    a.normales += normales;
    a.extra += extra;
    a.costo += costo;
    a.turnos += 1;
    if (t.cliente) a.clientes.add(t.cliente);
    if (t.departamento) a.departamentos.add(t.departamento);
    if (t.colaborador) a.colaboradores.add(t.colaborador);
    if (t.fecha < a.primera) a.primera = t.fecha;
    if (t.fecha > a.ultima) a.ultima = t.fecha;
    m.set(codigo, a);
  };
  turnos.forEach(t => {
    const at = atribuibleACliente(t, cliente, tarifa, bloqueMin, umbral, factor);
    if (at.horas <= 0 && at.costo <= 0) return;   // el turno no aporta a este cliente
    const reparto = horasPorEmbarque(t, bloqueMin);
    const horasEmb = reparto.reduce((s, e) => s + e.horas, 0);
    // El costo/horas del cliente se reparte entre los embarques en proporción a sus horas.
    // Si el turno no tiene embarques (o solo cubren parte), el resto va a "(sin embarque)".
    const totHturno = horasTurno(t.entrada, t.salida, t.descansoMin || 0, bloqueMin) || horasEmb || 1;
    reparto.forEach(({ codigo, horas }) => {
      const frac = totHturno > 0 ? horas / totHturno : 0;
      acumular(codigo, Math.round(at.horas * frac * 100) / 100, at.costo * frac, t, at.normales * frac, at.extra * frac);
    });
    // Horas atribuibles que quedaron fuera de cualquier embarque.
    const cubiertas = Math.min(horasEmb, totHturno);
    const fraccionSin = totHturno > 0 ? Math.max(0, (totHturno - cubiertas) / totHturno) : (reparto.length ? 0 : 1);
    if (incluirSinEmbarque && fraccionSin > 0.0001) {
      acumular(SIN_EMBARQUE, Math.round(at.horas * fraccionSin * 100) / 100, at.costo * fraccionSin, t, at.normales * fraccionSin, at.extra * fraccionSin);
    }
  });
  return [...m.values()]
    .map(x => ({
      codigo: x.codigo,
      horas: Math.round(x.horas * 100) / 100,
      normales: Math.round(x.normales * 100) / 100,
      extra: Math.round(x.extra * 100) / 100,
      costo: Math.round(x.costo),
      turnos: x.turnos,
      personas: x.colaboradores.size,
      clientes: [...x.clientes].sort(),
      departamentos: [...x.departamentos].sort(),
      primera: x.primera,
      ultima: x.ultima,
      sinEmbarque: x.codigo === SIN_EMBARQUE,
    }))
    // "(sin embarque)" siempre al final; el resto por costo descendente.
    .sort((a, b) => (a.sinEmbarque - b.sinEmbarque) || (b.costo - a.costo));
}

/* — formato — */
const miles = (n) => { const s = String(Math.abs(Math.round(n || 0))); return (n < 0 ? "-" : "") + s.replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
const crc  = (n) => "₡" + miles(n);
const crcK = (n) => Math.abs(n) >= 1e6 ? "₡" + (n/1e6).toFixed(1).replace(".",",") + "M"
                  : Math.abs(n) >= 1e3 ? "₡" + miles(n/1e3) + "k" : "₡" + miles(n);
const hh   = (n) => (n || 0).toFixed(2).replace(".", ",");
const pct  = (n) => (isFinite(n) ? Math.round(n*100) : 0) + "%";

/**
 * Proyección de horas/costo para las próximas semanas.
 * Mezcla regresión lineal (tendencia) con suavizado exponencial (nivel reciente)
 * y amortigua la pendiente para no extrapolar de forma explosiva.
 */
function proyectar(serie, semanas = 4, { alfa = 0.4, amort = 0.85, mezcla = 0.6 } = {}) {
  const y = serie.filter((v) => isFinite(v));
  if (y.length < 2) {
    const base = y[0] || 0;
    return { puntos: Array.from({length:semanas}, () => ({ valor: base, min: base, max: base })),
             pendiente: 0, sigma: 0, confianza: "baja" };
  }
  const n = y.length;
  // Mínimos cuadrados: y = a + b·x
  const sx = (n-1)*n/2, sxx = (n-1)*n*(2*n-1)/6;
  const sy = y.reduce((a,b)=>a+b,0);
  const sxy = y.reduce((a,v,i)=>a+v*i,0);
  const den = n*sxx - sx*sx;
  const b = den === 0 ? 0 : (n*sxy - sx*sy) / den;
  const a = (sy - b*sx) / n;
  // Nivel suavizado (EWMA)
  let ewma = y[0];
  for (let i=1;i<n;i++) ewma = alfa*y[i] + (1-alfa)*ewma;
  // Error residual → banda de incertidumbre (~80 %)
  const res = y.map((v,i)=> v - (a + b*i));
  const sigma = Math.sqrt(res.reduce((s,r)=>s+r*r,0) / Math.max(1, n-2));
  const puntos = [];
  let acumAmort = 0;
  for (let h=1; h<=semanas; h++) {
    acumAmort += Math.pow(amort, h);
    const reg = a + b*(n-1+h);
    const sua = ewma + b*acumAmort;
    const v = Math.max(0, mezcla*reg + (1-mezcla)*sua);
    const margen = 1.28 * sigma * Math.sqrt(h);      // el error crece con el horizonte
    puntos.push({ valor: v, min: Math.max(0, v-margen), max: v+margen });
  }
  const cv = sigma / (sy/n || 1);
  return { puntos, pendiente: b, sigma, confianza: cv < 0.15 ? "alta" : cv < 0.35 ? "media" : "baja" };
}

/** Ejecución presupuestaria del mes con ritmo de gasto proyectado. */
function ejecucion(gastado, presupuesto, ref = new Date()) {
  const dias = new Date(ref.getFullYear(), ref.getMonth()+1, 0).getDate();
  const transcurridos = Math.max(1, ref.getDate());
  const ritmo = gastado / transcurridos;
  const proyectado = ritmo * dias;
  const p = presupuesto > 0 ? gastado / presupuesto : 0;
  const pProy = presupuesto > 0 ? proyectado / presupuesto : 0;
  const estado = presupuesto <= 0 ? "sin"
    : pProy > 1.05 ? "excedido" : pProy > 0.95 ? "limite" : "meta";
  return { dias, transcurridos, ritmo, proyectado, p, pProy, estado,
           disponible: presupuesto - gastado };
}
const COLOR_ESTADO = { meta: MARCA.ok, limite: MARCA.aviso, excedido: MARCA.alerta, sin: MARCA.tinta3 };
// Los KPI y el texto del semáforo usan la variante legible; el punto de color usa el relleno.
const COLOR_ESTADO_TEXTO = { meta: MARCA.ok, limite: MARCA.avisoTexto, excedido: MARCA.alerta, sin: MARCA.tinta2 };
const TEXTO_ESTADO = { meta:"Dentro de presupuesto", limite:"Al límite del ritmo", excedido:"Ritmo por encima del presupuesto", sin:"Sin presupuesto cargado" };

/* ════════════════════════════════════════════════════════
   2. PERSISTENCIA
   ════════════════════════════════════════════════════════ */

const K_DATOS = "cedis:datos:v2";
const memoria = {};

/* Cliente Supabase inicializado por out/supabase-bridge.js (window.supabase).
   Si no está disponible, la app cae a localStorage / memoria sin romperse. */
const sb = () =>
  (typeof window !== "undefined" &&
    window.supabase &&
    typeof window.supabase.from === "function")
    ? window.supabase
    : null;

const almacen = {
  // Guarda el último diagnóstico para que la UI pueda avisar.
  ultimoError: null,
  async leer(k) {
    // 1) Supabase (fuente de verdad)
    const cli = sb();
    let remoto = null, huboError = false;
    if (cli) {
      try {
        const { data, error } = await cli
          .from("app_estado").select("datos").eq("clave", k).maybeSingle();
        if (error) {
          huboError = true;
          this.ultimoError = "Lectura: " + error.message;
          console.warn("[almacen] lectura Supabase:", error.message);
        } else if (data && data.datos) {
          remoto = data.datos;
        }
      } catch (e) {
        huboError = true;
        console.warn("[almacen] Supabase no disponible al leer:", e);
      }
    }
    // 2) Respaldo local
    let local = null;
    try { const r = localStorage.getItem(k); if (r) local = JSON.parse(r); } catch {}

    // Preferimos lo remoto; si no hay o falló, usamos lo local para no perder de vista los datos.
    const elegido = remoto || local || memoria[k] || null;
    if (elegido) memoria[k] = elegido;
    return elegido;
  },
  async escribir(k, v) {
    memoria[k] = v;
    // Respaldo local siempre (rápido y offline)
    try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
    // Supabase
    const cli = sb();
    if (cli) {
      try {
        const { error } = await cli
          .from("app_estado")
          .upsert({ clave: k, datos: v }, { onConflict: "clave" });
        if (error) {
          this.ultimoError = "Guardado: " + error.message;
          console.warn("[almacen] escritura Supabase:", error.message);
          return { ok: false, error: error.message };
        }
        this.ultimoError = null;
        return { ok: true };
      } catch (e) {
        console.warn("[almacen] Supabase no disponible al escribir:", e);
        return { ok: false, error: String(e && e.message || e) };
      }
    }
    return { ok: false, error: "Sin cliente Supabase" };
  },
};

const BASE = {
  tarifa: TARIFA_DEFECTO,
  bloqueMin: 15,
  umbralExtra: UMBRAL_EXTRA_DEFECTO,   // horas normales antes de la hora extra
  factorExtra: FACTOR_EXTRA_DEFECTO,   // recargo de la hora extra (1.5 = +50 %)
  departamentos: ["Recepción", "Valor agregado", "Crossdock", "Pesado", "Alisto", "Despacho", "Zona Franca", "El Coco"],
  clientes: ["EPA", "Cofersa", "Zona Franca", "OLO"],
  colaboradores: [],
  turnos: [],
  presupuestos: {},   // { "2026-08": 4200000 }
  bitacora: [],       // registro de cambios: [{ id, ts, usuario, rol, accion, entidad, detalle }]
};

const BITACORA_MAX = 2000;   // tope de entradas conservadas (las más recientes)

/* ════════════════════════════════════════════════════════
   3. DATOS DE EJEMPLO (8 ciclos, para ver tendencias)
   ════════════════════════════════════════════════════════ */

function datosEjemplo() {
  const nombres = ["Marvin Ureña Castro","Kimberly Solano Vega","Josué Ramírez Mora","Andrey Chinchilla Rojas",
    "Génesis Aguilar Núñez","Wilberth Zúñiga Salas","Dayana Picado Herrera","Randall Obando Cerdas",
    "Steven Barrantes Mena","Yorleny Fallas Rivera"];
  const prefijos = ["MSCU","TGHU","CSQU","MAEU","HLXU","TCLU"];
  const rnd = (a,b) => a + Math.random()*(b-a);
  const pick = (x) => x[Math.floor(Math.random()*x.length)];
  const turnos = [];
  let id = 1;
  for (let s = 8; s >= 0; s--) {
    const c = ciclo(new Date(), -s);
    const carga = 1 + (8-s)*0.045 + rnd(-0.12, 0.12);          // tendencia creciente + ruido
    for (let d = 0; d < 7; d++) {
      const fecha = aISO(sumaDias(aFecha(c.inicio), d));
      if (fecha > hoyISO()) continue;
      const dom = sumaDias(aFecha(c.inicio), d).getDay() === 0;
      const gente = Math.max(0, Math.round((dom ? 2 : 6) * carga));
      for (let p = 0; p < gente; p++) {
        const eIni = pick(["06:00","06:30","07:00","07:30","13:00"]);
        const [h,m] = eIni.split(":").map(Number);
        const dur = Math.round(rnd(5,10) * 2) / 2;
        const fin = (h*60 + m + dur*60 + 30) % 1440;
        const salida = `${String(Math.floor(fin/60)).padStart(2,"0")}:${String(fin%60).padStart(2,"0")}`;
        const nEmb = 1 + Math.floor(Math.random()*3);
        const embarques = Array.from({length:nEmb}, (_,i) => ({
          id: `e${id}-${i}`,
          codigo: `${pick(prefijos)}${Math.floor(1000000+Math.random()*8999999)}`,
          horas: Math.round((dur/nEmb)*100)/100,
        }));
        turnos.push({
          id: `t${id++}`, fecha, departamento: pick(BASE.departamentos),
          colaborador: pick(nombres), cliente: pick(BASE.clientes),
          entrada: eIni, salida, descansoMin: 30, embarques, nota: "",
        });
      }
    }
  }
  const presupuestos = {};
  const hoy = new Date();
  for (let i = 3; i >= 0; i--) {
    const f = new Date(hoy.getFullYear(), hoy.getMonth()-i, 1);
    presupuestos[`${f.getFullYear()}-${String(f.getMonth()+1).padStart(2,"0")}`] = 5200000;
  }
  return { ...BASE, colaboradores: nombres, turnos, presupuestos };
}

/* ════════════════════════════════════════════════════════
   4. PIEZAS DE INTERFAZ
   ════════════════════════════════════════════════════════ */

const Kpi = ({ rot, valor, sub, color }) => (
  <div className="kpi">
    <div className="rot">{rot}</div>
    <div className="kpi-v" style={color ? { color } : undefined}>{valor}</div>
    {sub && <div className="kpi-s">{sub}</div>}
  </div>
);

function Desglose({ filas, total, unidad = "crc" }) {
  const max = Math.max(...filas.map(f => f.valor), 1);
  if (!filas.length) return <p className="kpi-s">Sin movimientos en el período.</p>;
  return (
    <div className="desg">
      {filas.map(f => (
        <div key={f.nombre}>
          <div className="desg-f">
            <span className="desg-n">{f.nombre}</span>
            <span className="num" style={{ fontSize: 13 }}>
              {unidad === "crc" ? crc(f.valor) : hh(f.valor) + " h"}
              <span style={{ color: "var(--tinta-3)", marginLeft: 8 }}>{pct(f.valor / (total || 1))}</span>
            </span>
          </div>
          <div className="pista"><i style={{ width: `${(f.valor / max) * 100}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

/* ── ELEMENTO FIRMA: la cinta del ciclo Viernes → Jueves ── */
function CintaCiclo({ turnos, rango, tarifa, titulo, derecha, umbral = UMBRAL_EXTRA_DEFECTO, factor = FACTOR_EXTRA_DEFECTO }) {
  const dias = useMemo(() => {
    const ini = aFecha(rango.inicio);
    return Array.from({ length: 7 }, (_, i) => {
      const iso = aISO(sumaDias(ini, i));
      const h = turnos.filter(t => t.fecha === iso)
        .reduce((s,t) => s + horasTurno(t.entrada, t.salida, t.descansoMin), 0);
      return { iso, rot: DIAS[i], h };
    });
  }, [turnos, rango]);
  const max = Math.max(...dias.map(d => d.h), 1);
  const totH = dias.reduce((s,d) => s + d.h, 0);
  const totCosto = costoTurnos(turnos, tarifa, 1, umbral, factor);
  const hoy = hoyISO();
  return (
    <div className="cinta">
      <div className="cinta-in">
        <div className="cinta-cab">
          <div>
            <div className="rot">{titulo || "Ciclo operativo · viernes a jueves"}</div>
            <div className="num" style={{ fontSize: 15, fontWeight: 600, marginTop: 3 }}>
              {fmtLargo(rango.inicio)} → {fmtLargo(rango.fin)}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            {derecha || (<>
              <div className="rot">Acumulado</div>
              <div className="num" style={{ fontSize: 15, fontWeight: 600, marginTop: 3 }}>
                {hh(totH)} h · {crc(totCosto)}
              </div>
            </>)}
          </div>
        </div>
        <div className="corchete">
          {dias.map(d => (
            <div key={d.iso} className={"dia" + (d.iso === hoy ? " hoy" : "")}>
              <div className="dia-rot">{d.rot}</div>
              <div className="dia-fec">{fmtCorto(d.iso)}</div>
              <div className="bar-col">
                <div className={"bar" + (d.h ? "" : " vacia")} style={{ height: d.h ? `${(d.h/max)*100}%` : 2 }} />
              </div>
              <div className="dia-h">{d.h ? hh(d.h) : "—"}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── selector de ciclo con flechas ── */
// Convierte una fecha ISO en el offset (nº de ciclos respecto al ciclo en curso).
const offsetDeFecha = (iso) => {
  const inicioCurso = ciclo(new Date(), 0).inicio;
  const inicioSel = ciclo(aFecha(iso), 0).inicio;
  const dias = Math.round((aFecha(inicioSel) - aFecha(inicioCurso)) / 86400000);
  return Math.min(0, Math.round(dias / 7));
};

const PasoCiclo = ({ offset, setOffset }) => {
  const rango = ciclo(new Date(), offset);
  return (
    <div className="paso" style={{ flexWrap: "wrap", justifyContent: "flex-end" }}>
      <button onClick={() => setOffset(offset - 1)} aria-label="Ciclo anterior">‹</button>
      <span className="rot-b" style={{ fontSize: 12, minWidth: 96, textAlign: "center" }}>
        {offset === 0 ? "En curso" : offset === -1 ? "Recién cerrado" : `${Math.abs(offset)} ciclos atrás`}
      </span>
      <button onClick={() => setOffset(Math.min(0, offset + 1))} disabled={offset >= 0} aria-label="Ciclo siguiente">›</button>
      {/* Saltar a la semana de cualquier día */}
      <input type="date" className="num-in" value={rango.inicio} max={hoyISO()}
        title="Ir a la semana de esta fecha"
        onChange={(e) => { if (e.target.value) setOffset(offsetDeFecha(e.target.value)); }}
        style={{ width: "auto", padding: "6px 8px", fontSize: 13 }} />
    </div>
  );
};

/* ── exportar CSV ── */
function descargarCSV(nombre, filas) {
  const csv = filas.map(f => f.map(c => {
    const s = String(c ?? "");
    return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }).join(";")).join("\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url; a.download = nombre; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ── exportar a Excel (.xls) ──
   Genera un libro con una o varias hojas usando SpreadsheetML (XML de Excel).
   Cada hoja = { nombre, filas: [[celda, celda…], …] }. La primera fila es el encabezado.
   Excel lo abre nativo, con columnas separadas y números como números. */
function descargarExcel(nombreArchivo, hojas) {
  const esc = (s) => String(s ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
  const celda = (v, esEncabezado) => {
    const num = typeof v === "number" && isFinite(v);
    const tipo = num ? "Number" : "String";
    const valor = num ? v : esc(v);
    const estilo = esEncabezado ? ' ss:StyleID="hd"' : "";
    return `<Cell${estilo}><Data ss:Type="${tipo}">${valor}</Data></Cell>`;
  };
  const hojaXml = (h) => {
    const filas = (h.filas || []).map((fila, i) =>
      `<Row>${fila.map(c => celda(c, i === 0)).join("")}</Row>`).join("");
    // Nombre de hoja válido: sin caracteres prohibidos, máx. 31, no vacío.
    const nombre = esc((h.nombre || "Hoja").replace(/[\\/?*\[\]:]/g, " ").slice(0, 31) || "Hoja");
    return `<Worksheet ss:Name="${nombre}"><Table>${filas}</Table></Worksheet>`;
  };
  // SpreadsheetML 2003 válido: un solo <Font> por estilo (dos <Font> corrompen el archivo).
  const xml =
    '<?xml version="1.0"?>' +
    '<?mso-application progid="Excel.Sheet"?>' +
    '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"' +
    ' xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' +
    '<Styles>' +
    '<Style ss:ID="Default" ss:Name="Normal"><Alignment ss:Vertical="Bottom"/></Style>' +
    '<Style ss:ID="hd">' +
    '<Font ss:Bold="1" ss:Color="#FFFFFF"/>' +
    '<Interior ss:Color="#251E1F" ss:Pattern="Solid"/>' +
    '</Style>' +
    '</Styles>' +
    (hojas || []).map(hojaXml).join("") +
    '</Workbook>';
  // Sin BOM: el prólogo XML ya declara la codificación; el BOM antes del <?xml?> corrompe el .xls.
  const url = URL.createObjectURL(new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url; a.download = nombreArchivo.endsWith(".xls") ? nombreArchivo : nombreArchivo + ".xls";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ════════════════════════════════════════════════════════
   5. PANTALLA · REGISTRO DIARIO
   ════════════════════════════════════════════════════════ */

const TURNO_VACIO = () => ({
  id: null, fecha: hoyISO(), departamento: "", colaborador: "", cliente: "",
  entrada: "07:00", salida: "", descansoMin: 30, nota: "",
  embarques: [{ id: "n1", codigo: "", horas: "" }],
});

function Registro({ datos, guardar, borrar, avisar }) {
  const [f, setF] = useState(TURNO_VACIO);
  const [nuevoCliente, setNuevoCliente] = useState(false);
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));

  const UM = datos.umbralExtra ?? UMBRAL_EXTRA_DEFECTO;
  const FX = datos.factorExtra ?? FACTOR_EXTRA_DEFECTO;

  const horas = horasTurno(f.entrada, f.salida, Number(f.descansoMin) || 0, datos.bloqueMin);

  // Horas que el colaborador YA tiene registradas ese día (sin contar este turno si se edita).
  const horasPreviasDia = useMemo(() => {
    const nombre = f.colaborador.trim();
    if (!nombre) return 0;
    return datos.turnos
      .filter(t => t.fecha === f.fecha && t.colaborador === nombre && t.id !== f.id)
      .reduce((s,t) => s + horasTurno(t.entrada, t.salida, t.descansoMin, datos.bloqueMin), 0);
  }, [datos.turnos, f.fecha, f.colaborador, f.id, datos.bloqueMin]);

  // El umbral se aplica al TOTAL del día: lo ya trabajado consume cupo normal primero.
  const restanteNormal = Math.max(0, UM - horasPreviasDia);
  const horasNormales = Math.round(Math.min(horas, restanteNormal) * 100) / 100;
  const horasExtra = Math.round(Math.max(0, horas - horasNormales) * 100) / 100;
  const costoNormal = Math.round(horasNormales * datos.tarifa);
  const costoExtra = Math.round(horasExtra * datos.tarifa * FX);
  const costo = costoNormal + costoExtra;
  const embValidos = f.embarques.filter(e => e.codigo.trim());
  const horasAsignadas = embValidos.reduce((s,e) => s + (Number(e.horas) || 0), 0);
  const descuadre = horasAsignadas > 0 && Math.abs(horasAsignadas - horas) > 0.02;

  const delDia = useMemo(
    () => datos.turnos.filter(t => t.fecha === f.fecha)
      .sort((a,b) => (a.entrada || "").localeCompare(b.entrada || "")),
    [datos.turnos, f.fecha]
  );
  // Reparto diario de extra para mostrar correctamente cada turno del día.
  const delDiaAnot = useMemo(() => anotarExtra(delDia, UM, datos.bloqueMin), [delDia, UM, datos.bloqueMin]);
  const totDia = delDia.reduce((s,t) => s + horasTurno(t.entrada, t.salida, t.descansoMin), 0);
  const totDiaCosto = costoTurnos(delDia, datos.tarifa, datos.bloqueMin, UM, FX);

  // El embarque es obligatorio: debe haber al menos uno con código para poder registrar.
  const listo = f.departamento && f.colaborador.trim() && f.cliente && f.entrada && f.salida && horas > 0
    && embValidos.length > 0;

  const setEmb = (i, k, v) => setF(p => {
    const e = p.embarques.map((x,j) => j === i ? { ...x, [k]: v } : x);
    return { ...p, embarques: e };
  });
  const addEmb = () => setF(p => ({ ...p, embarques: [...p.embarques, { id: "n"+Date.now(), codigo: "", horas: "" }] }));
  const delEmb = (i) => setF(p => ({ ...p, embarques: p.embarques.filter((_,j) => j !== i) }));

  const repartir = () => setF(p => {
    const v = p.embarques.filter(e => e.codigo.trim());
    if (!v.length) return p;
    const c = Math.round((horas / v.length) * 100) / 100;
    let k = 0;
    return { ...p, embarques: p.embarques.map(e => e.codigo.trim() ? { ...e, horas: (k++ === v.length-1 ? Math.round((horas - c*(v.length-1))*100)/100 : c) } : e) };
  });

  const enviar = () => {
    if (!embValidos.length) { avisar("Registrá al menos un embarque para poder guardar el turno."); return; }
    if (!listo) return;
    guardar({
      id: f.id || "t" + Date.now() + Math.random().toString(36).slice(2,6),
      fecha: f.fecha, departamento: f.departamento, colaborador: f.colaborador.trim(),
      cliente: f.cliente,
      entrada: f.entrada, salida: f.salida,
      descansoMin: Number(f.descansoMin) || 0, nota: f.nota.trim(),
      embarques: embValidos.map(e => ({ id: e.id, codigo: e.codigo.trim().toUpperCase(), horas: Number(e.horas) || 0 })),
    });
    avisar(`${f.id ? "Turno actualizado" : "Turno registrado"} · ${hh(horas)} h · ${crc(costo)}`);
    setF({ ...TURNO_VACIO(), fecha: f.fecha, departamento: f.departamento, cliente: f.cliente });
  };

  const editar = (t) => {
    setF({ ...t, descansoMin: t.descansoMin ?? 0, nota: t.nota || "",
      embarques: t.embarques.length ? t.embarques : [{ id: "n1", codigo: "", horas: "" }] });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="placa">
        <div className="placa-cab">
          <h2>{f.id ? "Editar turno" : "Registrar turno"}</h2>
          {f.id && <button className="lig" onClick={() => setF(TURNO_VACIO())}>Cancelar edición</button>}
        </div>
        <div className="placa-cue">
          <div className="fila">
            <label className="campo"><span>Fecha de operación</span>
              <input type="date" className="num-in" value={f.fecha} max={hoyISO()} onChange={e => set("fecha", e.target.value)} />
            </label>
            <label className="campo"><span>Cliente / cuenta</span>
              {nuevoCliente ? (
                <input autoFocus placeholder="Nombre del cliente" value={f.cliente} onChange={e => set("cliente", e.target.value)} onBlur={() => !f.cliente && setNuevoCliente(false)} />
              ) : (
                <select value={f.cliente} onChange={e => e.target.value === "__nuevo" ? (setNuevoCliente(true), set("cliente","")) : set("cliente", e.target.value)}>
                  <option value="">Seleccionar…</option>
                  {datos.clientes.map(c => <option key={c} value={c}>{c}</option>)}
                  <option value="__nuevo">+ Agregar cliente</option>
                </select>
              )}
            </label>
          </div>

          <div className="campo" style={{ marginBottom: 14 }}>
            <span style={{ display:"block", fontFamily:"var(--dis)", textTransform:"uppercase", letterSpacing:".12em", fontSize:10, fontWeight:600, color:"var(--tinta-2)", marginBottom:6 }}>Departamento</span>
            <div className="chips">
              {datos.departamentos.map(d => (
                <button key={d} type="button" className="chip" aria-pressed={f.departamento === d} onClick={() => set("departamento", d)}>{d}</button>
              ))}
            </div>
          </div>

          <label className="campo"><span>Colaborador externo</span>
            <input list="lista-colabs" placeholder="Nombre y apellidos" value={f.colaborador} onChange={e => set("colaborador", e.target.value)} />
            <datalist id="lista-colabs">{datos.colaboradores.map(c => <option key={c} value={c} />)}</datalist>
          </label>

          <div className="fila">
            <label className="campo"><span>Hora de entrada</span>
              <input type="time" className="num-in" value={f.entrada} onChange={e => set("entrada", e.target.value)} />
            </label>
            <label className="campo"><span>Hora de salida</span>
              <input type="time" className="num-in" value={f.salida} onChange={e => set("salida", e.target.value)} />
            </label>
          </div>
          <label className="campo"><span>Tiempo no laborado (min)</span>
            <input type="number" className="num-in" min="0" step="15" value={f.descansoMin} onChange={e => set("descansoMin", e.target.value)} />
          </label>

          {/* — Embarques / contenedores — */}
          <div style={{ borderTop: "1px solid var(--linea-2)", paddingTop: 14, marginTop: 4 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10, gap:8, flexWrap:"wrap" }}>
              <h3>Embarques trabajados <span style={{ color: "var(--alerta)" }} title="Obligatorio">*</span></h3>
              <button className="lig" onClick={repartir} disabled={!horas}>Repartir horas en partes iguales</button>
            </div>
            {f.embarques.map((e, i) => (
              <div className="emb-fila" key={e.id}>
                <input className="cont-cod" placeholder="MSCU1234567 / N.º embarque" value={e.codigo}
                  onChange={ev => setEmb(i, "codigo", ev.target.value.toUpperCase())} />
                <input className="num-in" type="number" step="0.25" min="0" placeholder="h" value={e.horas}
                  onChange={ev => setEmb(i, "horas", ev.target.value)} />
                <button className="x" onClick={() => delEmb(i)} aria-label="Quitar embarque" disabled={f.embarques.length === 1}>×</button>
              </div>
            ))}
            <button className="btn btn-2 btn-s" onClick={addEmb} style={{ marginTop: 2 }}>+ Otro embarque</button>
            {descuadre && (
              <div className="aviso" style={{ marginTop: 12 }}>
                Las horas asignadas a embarques suman {hh(horasAsignadas)} h y el turno da {hh(horas)} h.
                Ajustá el reparto o dejá las horas de embarque en blanco si no llevás detalle parcial.
              </div>
            )}
          </div>

          <label className="campo" style={{ marginTop: 14 }}><span>Observaciones</span>
            <textarea rows="2" placeholder="Atrasos, retrabajos, incidencias…" value={f.nota} onChange={e => set("nota", e.target.value)} />
          </label>

          {/* — cálculo en vivo — */}
          <div className="rejilla g4" style={{ marginBottom: 14 }}>
            <Kpi rot="Horas del turno" valor={hh(horas)}
              sub={horasExtra > 0 ? `${hh(horasNormales)} normales + ${hh(horasExtra)} extra` : `Bloques de ${datos.bloqueMin} min`} />
            <Kpi rot="Horas extra" valor={hh(horasExtra)}
              sub={horasPreviasDia > 0 ? `${hh(horasPreviasDia)} h previas hoy · umbral ${hh(UM)} h/día` : `sobre ${hh(UM)} h por día`}
              color={horasExtra > 0 ? "var(--alerta)" : undefined} />
            <Kpi rot={`Costo · ₡${miles(datos.tarifa)}/h`} valor={crc(costo)}
              sub={horasExtra > 0 ? `${crc(costoNormal)} + ${crc(costoExtra)} extra` : "Costo operativo del turno"} />
            <Kpi rot="Embarques" valor={String(embValidos.length)} sub={embValidos.length ? embValidos.map(e => e.codigo).join(" · ") : "Sin detalle"} />
          </div>
          {horasExtra > 0 && (
            <div className="aviso" style={{ marginBottom: 14 }}>
              {horasPreviasDia > 0
                ? <>Con las {hh(horasPreviasDia)} h que {f.colaborador || "el colaborador"} ya trabajó hoy, este turno cruza el umbral de {hh(UM)} h/día: </>
                : <>Este turno supera las {hh(UM)} h del día: </>}
              {hh(horasExtra)} h se pagan como extra a ₡{miles(Math.round(datos.tarifa * FX))}/h
              (tarifa ×{String(FX).replace(".",",")}), {crc(costoExtra)} de recargo. Las horas extra se cargan a <strong>{f.cliente || "este cliente"}</strong>.
            </div>
          )}

          <button className="btn btn-senal" onClick={enviar} disabled={!listo} style={{ width: "100%" }}>
            {f.id ? "Guardar cambios" : "Registrar turno"}
          </button>
          {!listo && <p className="kpi-s" style={{ marginTop: 8 }}>Faltan: {[
            !f.departamento && "departamento", !f.colaborador.trim() && "colaborador",
            !f.cliente && "cliente", !f.salida && "hora de salida", (f.salida && horas <= 0) && "horas válidas",
            !embValidos.length && "al menos un embarque",
          ].filter(Boolean).join(", ")}.</p>}
        </div>
      </div>

      {/* — turnos ya registrados ese día — */}
      <div className="placa">
        <div className="placa-cab">
          <h2>Registrado el {fmtLargo(f.fecha)}</h2>
          <span className="num" style={{ fontSize: 13 }}>{delDia.length} turnos · {hh(totDia)} h · {crc(totDiaCosto)}</span>
        </div>
        {delDia.length === 0 ? (
          <div className="vacio"><p>Todavía no hay turnos para esta fecha. El primero que registrés aparece acá.</p></div>
        ) : (
          <div className="tabla-env">
            <table>
              <thead><tr>
                <th>Colaborador</th><th>Depto.</th><th>Cliente</th><th className="n">Entrada</th><th className="n">Salida</th>
                <th className="n">Horas</th><th className="n">Costo</th><th>Embarques</th><th></th>
              </tr></thead>
              <tbody>
                {delDiaAnot.map(t => {
                  const h = horasTurno(t.entrada, t.salida, t.descansoMin);
                  const ext = horasTurnoNE(t, UM, datos.bloqueMin).extra;
                  return (
                    <tr key={t.id}>
                      <td style={{ fontWeight: 600 }}>{t.colaborador}</td>
                      <td>{t.departamento}</td>
                      <td>{t.cliente}</td>
                      <td className="n">{t.entrada}</td><td className="n">{t.salida}</td>
                      <td className="n">{hh(h)}{ext > 0 && <span className="marca" style={{ marginLeft: 6, color: "var(--alerta)", borderColor: "var(--alerta)" }}>+{hh(ext)} ex</span>}</td>
                      <td className="n">{crc(costoDeTurno(t, datos.tarifa, datos.bloqueMin, UM, FX))}</td>
                      <td><div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
                        {t.embarques.map(e => <span className="marca" key={e.id}>{e.codigo}{e.horas ? ` · ${hh(e.horas)}h` : ""}</span>)}
                      </div></td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <button className="lig" onClick={() => editar(t)}>Editar</button>
                        <button className="lig" style={{ color: "var(--alerta)" }} onClick={() => borrar(t.id)}>Borrar</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

/* ════════════════════════════════════════════════════════
   6. PANTALLA · AUDITORÍA SEMANAL (VIE → JUE)
   ════════════════════════════════════════════════════════ */

function agrupar(turnosRaw, clave, tarifa, umbral = UMBRAL_EXTRA_DEFECTO, factor = FACTOR_EXTRA_DEFECTO, bloqueMin = 1) {
  const turnos = anotarExtra(turnosRaw, umbral, bloqueMin);
  const m = new Map();
  turnos.forEach(t => {
    const { normales, extra } = horasTurnoNE(t, umbral, bloqueMin);
    const h = normales + extra;
    const k = t[clave] || "—";
    const a = m.get(k) || { nombre: k, horas: 0, normales: 0, extra: 0, costo: 0, turnos: 0 };
    a.horas += h; a.normales += normales; a.extra += extra; a.costo += costoDeTurno(t, tarifa, bloqueMin, umbral, factor); a.turnos++;
    m.set(k, a);
  });
  return [...m.values()].sort((a,b) => b.costo - a.costo);
}

/**
 * Agrupa POR CLIENTE. Normal y extra del turno van al mismo cliente (t.cliente),
 * ya que la extra se decide por acumulado diario del colaborador.
 */
function agruparPorCliente(turnosRaw, tarifa, umbral = UMBRAL_EXTRA_DEFECTO, factor = FACTOR_EXTRA_DEFECTO, bloqueMin = 1) {
  const turnos = anotarExtra(turnosRaw, umbral, bloqueMin);
  const m = new Map();
  turnos.forEach(t => {
    // Normal y extra van al mismo cliente del turno (reparto cronológico diario).
    const d = desgloseTurnoCliente(t, tarifa, bloqueMin, umbral, factor);
    const a = m.get(d.clienteNormal) || { nombre: d.clienteNormal, horas: 0, normales: 0, extra: 0, costo: 0, turnos: 0 };
    a.horas += d.horasNormales + d.horasExtra;
    a.normales += d.horasNormales;
    a.extra += d.horasExtra;
    a.costo += d.costoNormal + d.costoExtra;
    a.turnos++;
    m.set(d.clienteNormal, a);
  });
  return [...m.values()]
    .map(x => ({ ...x, horas: Math.round(x.horas*100)/100, normales: Math.round(x.normales*100)/100, extra: Math.round(x.extra*100)/100, costo: Math.round(x.costo) }))
    .sort((a,b) => b.costo - a.costo);
}

function Semana({ datos, offset, setOffset }) {
  const T = datos.tarifa;
  const UM = datos.umbralExtra ?? UMBRAL_EXTRA_DEFECTO;
  const FX = datos.factorExtra ?? FACTOR_EXTRA_DEFECTO;

  // Filtro por departamento (multi-selección). [] = todos.
  const [fDeptos, setFDeptos] = useState([]);
  const toggleDepto = (d) => setFDeptos(p => p.includes(d) ? p.filter(x => x !== d) : [...p, d]);

  // Modo de período: "ciclo" (viernes→jueves) o "rango" (fechas libres).
  const [modo, setModo] = useState("ciclo");
  const cicloActual = useMemo(() => ciclo(new Date(), offset), [offset]);
  const [rDesde, setRDesde] = useState(cicloActual.inicio);
  const [rHasta, setRHasta] = useState(cicloActual.fin);
  // Al navegar el ciclo con las flechas, mantené sincronizado el rango libre.
  useEffect(() => { setRDesde(cicloActual.inicio); setRHasta(cicloActual.fin); }, [cicloActual.inicio, cicloActual.fin]);

  const rango = modo === "ciclo" ? cicloActual : { inicio: rDesde, fin: rHasta, etiqueta: `${fmtCorto(rDesde)} – ${fmtCorto(rHasta)}` };
  const previo = useMemo(() => {
    if (modo === "ciclo") return ciclo(new Date(), offset - 1);
    // Rango libre: el período inmediatamente anterior, de igual duración.
    const dur = Math.round((aFecha(rHasta) - aFecha(rDesde)) / 86400000) + 1;
    const fin = aISO(sumaDias(aFecha(rDesde), -1));
    const ini = aISO(sumaDias(aFecha(rDesde), -dur));
    return { inicio: ini, fin, etiqueta: `${fmtCorto(ini)} – ${fmtCorto(fin)}` };
  }, [modo, offset, rDesde, rHasta]);

  const pasaDepto = (t) => fDeptos.length === 0 || fDeptos.includes(t.departamento);
  // Anotar extra diario sobre TODOS los turnos antes de filtrar por depto, para que
  // el umbral por día/colaborador considere todos sus procesos del día.
  const turnosAnot = useMemo(() => anotarExtra(datos.turnos, UM, datos.bloqueMin), [datos.turnos, UM, datos.bloqueMin]);
  const enCiclo = useMemo(() => turnosAnot.filter(t => enRango(t.fecha, rango) && pasaDepto(t)), [turnosAnot, rango.inicio, rango.fin, fDeptos]);
  const enPrevio = useMemo(() => turnosAnot.filter(t => enRango(t.fecha, previo) && pasaDepto(t)), [turnosAnot, previo, fDeptos]);

  const suma = (ts) => ts.reduce((s,t) => s + horasTurno(t.entrada, t.salida, t.descansoMin), 0);
  const horas = suma(enCiclo), horasPrev = suma(enPrevio);
  const costo = costoTurnos(enCiclo, T, datos.bloqueMin, UM, FX);
  const horasExtra = horasExtraTurnos(enCiclo, datos.bloqueMin, UM);
  const personas = new Set(enCiclo.map(t => t.colaborador)).size;
  const embarques = enCiclo.reduce((s,t) => s + t.embarques.length, 0);
  const delta = horasPrev > 0 ? (horas - horasPrev) / horasPrev : 0;

  const porCliente = agruparPorCliente(enCiclo, T, UM, FX, datos.bloqueMin);
  const porDepto   = agrupar(enCiclo, "departamento", T, UM, FX);
  const porPersona = agrupar(enCiclo, "colaborador", T, UM, FX);

  /* — RESUMEN DIARIO: total por día de jornadas/turnos, horas y costos — */
  const resumenDiario = useMemo(() => {
    // Un día por cada fecha del período (para ciclo son 7; para rango, todas las del rango).
    const ini = aFecha(rango.inicio);
    const ndias = Math.round((aFecha(rango.fin) - ini) / 86400000) + 1;
    return Array.from({ length: Math.max(0, ndias) }, (_, i) => {
      const iso = aISO(sumaDias(ini, i));
      // Anotar el reparto diario de extra sobre los turnos de ESTE día.
      const ts = anotarExtra(enCiclo.filter(t => t.fecha === iso), UM, datos.bloqueMin);
      let horasT = 0, horasN = 0, horasE = 0, costoN = 0, costoE = 0;
      const cols = new Set();
      ts.forEach(t => {
        const { normales, extra } = horasTurnoNE(t, UM, datos.bloqueMin);
        horasT += normales + extra; horasN += normales; horasE += extra;
        costoN += Math.round(normales * T);
        costoE += Math.round(extra * T * FX);
        if (t.colaborador) cols.add(t.colaborador);
      });
      return {
        iso,
        colaboradores: cols.size,
        turnos: ts.length,
        horas: Math.round(horasN * 100) / 100,          // horas ORDINARIAS (las extra van aparte)
        horasExtra: Math.round(horasE * 100) / 100,
        subtotalNormal: Math.round(costoN),
        costoExtra: Math.round(costoE),
        totalDia: Math.round(costoN + costoE),
      };
    });
  }, [enCiclo, rango.inicio, rango.fin, T, UM, FX, datos.bloqueMin]);

  const totDiario = useMemo(() => resumenDiario.reduce((a, d) => ({
    colaboradores: 0, turnos: a.turnos + d.turnos, horas: a.horas + d.horas,
    horasExtra: a.horasExtra + d.horasExtra, subtotalNormal: a.subtotalNormal + d.subtotalNormal,
    costoExtra: a.costoExtra + d.costoExtra, totalDia: a.totalDia + d.totalDia,
  }), { turnos: 0, horas: 0, horasExtra: 0, subtotalNormal: 0, costoExtra: 0, totalDia: 0 }), [resumenDiario]);
  // Colaboradores distintos en todo el período (no la suma de los diarios).
  const colsPeriodo = new Set(enCiclo.map(t => t.colaborador)).size;

  const exportarDiario = () => {
    const montoHora = T;
    const montoHoraExtra = Math.round(T * FX);
    const filas = [[
      "Fecha", "Cantidad colaboradores", "Cantidad de horas ordinarias", "Cantidad de costo",
      "Monto hora", "Sub total jornada normal", "Cantidad horas extra", "Monto hora extra",
      "Cantidad costo horas extra", "Total horas extra", "Total general del día",
    ]];
    resumenDiario.forEach(d => {
      filas.push([
        fmtLargo(d.iso), d.colaboradores, hh(d.horas), d.subtotalNormal,
        montoHora, d.subtotalNormal, hh(d.horasExtra), montoHoraExtra, d.costoExtra, d.costoExtra, d.totalDia,
      ]);
    });
    filas.push([
      "TOTAL", colsPeriodo, hh(totDiario.horas), totDiario.subtotalNormal,
      montoHora, totDiario.subtotalNormal, hh(totDiario.horasExtra), montoHoraExtra, totDiario.costoExtra, totDiario.costoExtra, totDiario.totalDia,
    ]);
    const suf = fDeptos.length ? "_" + fDeptos.join("-").replace(/[^\w-]/g, "") : "";
    descargarCSV(`resumen_diario${suf}_${rango.inicio}_${rango.fin}.csv`, filas);
  };

  // Si el ciclo mostrado está vacío, buscá el ciclo más reciente que sí tenga turnos.
  const cicloConDatos = useMemo(() => {
    if (enCiclo.length || !datos.turnos.length) return null;
    for (let o = 0; o >= -12; o--) {
      const c = ciclo(new Date(), o);
      if (datos.turnos.some(t => enRango(t.fecha, c))) return { offset: o, rango: c };
    }
    return null;
  }, [enCiclo.length, datos.turnos]);

  const exportar = () => {
    const filas = [["Fecha","Departamento","Colaborador","Cliente","Entrada","Salida","Descanso (min)","Horas","Horas normales","Horas extra","Tarifa CRC","Costo normal CRC","Costo extra CRC","Costo total CRC","Embarques","Observaciones"]];
    anotarExtra(enCiclo, UM, datos.bloqueMin).slice().sort((a,b) => a.fecha.localeCompare(b.fecha)).forEach(t => {
      const h = horasTurno(t.entrada, t.salida, t.descansoMin);
      const { normales, extra } = horasTurnoNE(t, UM, datos.bloqueMin);
      const costoNorm = Math.round(normales * T);
      const costoExt = Math.round(extra * T * FX);
      filas.push([fmtLargo(t.fecha), t.departamento, t.colaborador, t.cliente, t.entrada, t.salida,
        t.descansoMin || 0, hh(h), hh(normales), hh(extra), T, costoNorm, costoExt, costoNorm + costoExt,
        t.embarques.map(e => e.codigo + (e.horas ? `(${hh(e.horas)}h)` : "")).join(" | "), t.nota || ""]);
    });
    filas.push([]);
    filas.push([modo === "ciclo" ? "TOTAL CICLO" : "TOTAL RANGO", `${fmtLargo(rango.inicio)} a ${fmtLargo(rango.fin)}`, "", "", "", "", "",
      hh(horas), hh(horas - horasExtra), hh(horasExtra), T, "", "", Math.round(costo)]);
    descargarCSV(`${modo === "ciclo" ? "auditoria" : "reporte_rango"}_${rango.inicio}_${rango.fin}.csv`, filas);
  };

  return (
    <>
      {modo === "ciclo" ? (
        <CintaCiclo turnos={enCiclo} rango={rango} tarifa={T} umbral={UM} factor={FX}
          titulo={offset === -1 ? "Ciclo a auditar · recién cerrado" : offset === 0 ? "Ciclo en curso" : "Ciclo histórico"}
          derecha={<PasoCiclo offset={offset} setOffset={setOffset} />} />
      ) : (
        <div className="cinta"><div className="cinta-in">
          <div className="cinta-cab">
            <div>
              <div className="rot">Reporte por rango de fechas</div>
              <div className="num" style={{ fontSize: 15, fontWeight: 600, marginTop: 3 }}>
                {fmtLargo(rango.inicio)} → {fmtLargo(rango.fin)}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="rot">Acumulado</div>
              <div className="num" style={{ fontSize: 15, fontWeight: 600, marginTop: 3 }}>
                {hh(horas)} h · {crc(costo)}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-end", flexWrap: "wrap" }}>
            <label className="campo" style={{ margin: 0 }}><span>Desde</span>
              <input type="date" className="num-in" value={rDesde} max={rHasta || hoyISO()}
                onChange={e => setRDesde(e.target.value)} style={{ width: "auto" }} />
            </label>
            <label className="campo" style={{ margin: 0 }}><span>Hasta</span>
              <input type="date" className="num-in" value={rHasta} min={rDesde} max={hoyISO()}
                onChange={e => setRHasta(e.target.value)} style={{ width: "auto" }} />
            </label>
          </div>
        </div></div>
      )}

      <div className="marco">
        {/* Selector de período: ciclo viernes→jueves o rango libre */}
        <div className="chips" style={{ marginTop: 14 }}>
          <button className="chip" aria-pressed={modo === "ciclo"} onClick={() => setModo("ciclo")}>Ciclo viernes → jueves</button>
          <button className="chip" aria-pressed={modo === "rango"} onClick={() => setModo("rango")}>Rango de fechas</button>
        </div>

        <div className="rejilla g4" style={{ marginTop: 14 }}>
          <Kpi rot="Horas del ciclo" valor={hh(horas)} sub={`${enCiclo.length} turnos · ${hh(horasExtra)} h extra`} />
          <Kpi rot="Costo del ciclo" valor={crc(costo)} sub={`Tarifa ₡${miles(T)}/h · extra ×${String(FX).replace(".",",")}`} />
          <Kpi rot="Horas extra" valor={hh(horasExtra)}
            sub={horasExtra > 0 ? `${crc(Math.round(horasExtra * T * FX))} en recargo` : `sobre ${hh(UM)} h por día/persona`}
            color={horasExtra > 0 ? "var(--alerta)" : undefined} />
          <Kpi rot={modo === "ciclo" ? "Contra ciclo anterior" : "Contra período anterior"} valor={(delta >= 0 ? "+" : "") + pct(delta)}
            sub={`${hh(horasPrev)} h el período previo`}
            color={delta > 0.1 ? "var(--alerta)" : delta < -0.05 ? "var(--ok)" : undefined} />
        </div>

        {/* ── RESUMEN DIARIO (primer reporte) ── */}
        <div className="placa">
          <div className="placa-cab" style={{ gap: 10, flexWrap: "wrap" }}>
            <h2>Resumen diario</h2>
            <button className="btn btn-2 btn-s" onClick={exportarDiario} disabled={!enCiclo.length}>Descargar CSV</button>
          </div>
          <div className="placa-cue" style={{ paddingBottom: 0 }}>
            <div className="rot" style={{ marginBottom: 8 }}>Filtrar por departamento</div>
            <div className="chips">
              <button className="chip" aria-pressed={fDeptos.length === 0}
                onClick={() => setFDeptos([])}>Todos los departamentos</button>
              {datos.departamentos.map(d => (
                <button key={d} className="chip" aria-pressed={fDeptos.includes(d)}
                  onClick={() => toggleDepto(d)}>{d}</button>
              ))}
            </div>
            {fDeptos.length > 0 && (
              <div style={{ marginTop: 8, color: "var(--tinta-2)", fontSize: 13 }}>
                Mostrando {fDeptos.length} departamento{fDeptos.length > 1 ? "s" : ""}: <strong>{fDeptos.join(", ")}</strong>.{" "}
                <button className="lig" onClick={() => setFDeptos([])}>Limpiar</button>
              </div>
            )}
          </div>
          {!enCiclo.length ? (
            <div className="vacio"><p>No hay jornadas en el período{fDeptos.length ? ` para ${fDeptos.join(", ")}` : ""}.</p></div>
          ) : (
            <div className="tabla-env">
              <table>
                <thead><tr>
                  <th>Fecha</th>
                  <th className="n">Colaboradores</th>
                  <th className="n">Horas ordinarias</th>
                  <th className="n">Monto hora</th>
                  <th className="n">Sub total jornada normal</th>
                  <th className="n">Horas extra</th>
                  <th className="n">Monto hora extra</th>
                  <th className="n">Costo horas extra</th>
                  <th className="n">Total general del día</th>
                </tr></thead>
                <tbody>
                  {resumenDiario.map(d => (
                    <tr key={d.iso} style={d.turnos === 0 ? { color: "var(--tinta-3)" } : undefined}>
                      <td style={{ fontWeight: 600 }}>{fmtLargo(d.iso)}
                        <div style={{ fontSize: 11, color: "var(--tinta-3)", fontWeight: 400 }}>{DIAS[(aFecha(d.iso).getDay() - DIA_CORTE + 7) % 7]} · {d.turnos} turnos</div>
                      </td>
                      <td className="n">{d.colaboradores}</td>
                      <td className="n">{hh(d.horas)}</td>
                      <td className="n" style={{ color: "var(--tinta-2)" }}>{crc(T)}</td>
                      <td className="n">{crc(d.subtotalNormal)}</td>
                      <td className="n" style={{ color: d.horasExtra > 0 ? "var(--alerta)" : undefined }}>{hh(d.horasExtra)}</td>
                      <td className="n" style={{ color: "var(--tinta-2)" }}>{crc(Math.round(T * FX))}</td>
                      <td className="n" style={{ color: d.costoExtra > 0 ? "var(--alerta)" : undefined }}>{crc(d.costoExtra)}</td>
                      <td className="n" style={{ fontWeight: 600 }}>{crc(d.totalDia)}</td>
                    </tr>
                  ))}
                  <tr className="tot">
                    <td>Gran total</td>
                    <td className="n">{colsPeriodo}</td>
                    <td className="n">{hh(totDiario.horas)}</td>
                    <td className="n" style={{ color: "var(--tinta-2)" }}>{crc(T)}</td>
                    <td className="n">{crc(totDiario.subtotalNormal)}</td>
                    <td className="n">{hh(totDiario.horasExtra)}</td>
                    <td className="n" style={{ color: "var(--tinta-2)" }}>{crc(Math.round(T * FX))}</td>
                    <td className="n">{crc(totDiario.costoExtra)}</td>
                    <td className="n" style={{ fontWeight: 700 }}>{crc(totDiario.totalDia)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>

        {modo === "ciclo" && offset === 0 && (
          <div className="aviso" style={{ marginTop: 14 }}>
            Este ciclo todavía está abierto. El corte de auditoría se hace el viernes sobre el ciclo recién cerrado
            ({fmtLargo(previo.inicio)} → {fmtLargo(previo.fin)}).{" "}
            <button className="lig" onClick={() => setOffset(-1)}>Ver ese ciclo</button>
          </div>
        )}

        {modo === "ciclo" && cicloConDatos && (
          <div className="aviso" style={{ marginTop: 14 }}>
            No hay turnos en el ciclo mostrado. El ciclo más reciente con registros es
            {" "}{fmtLargo(cicloConDatos.rango.inicio)} → {fmtLargo(cicloConDatos.rango.fin)}
            {cicloConDatos.offset === 0 ? " (en curso)" : cicloConDatos.offset === -1 ? " (recién cerrado)" : ""}.{" "}
            <button className="lig" onClick={() => setOffset(cicloConDatos.offset)}>Ver ese ciclo</button>
          </div>
        )}

        <div className="rejilla g2" style={{ marginTop: 14, background: "transparent", border: 0, gap: 14 }}>
          <div className="placa" style={{ marginTop: 0 }}>
            <div className="placa-cab"><h2>Por cliente</h2></div>
            <div className="placa-cue"><Desglose filas={porCliente.map(x => ({ nombre: x.nombre, valor: x.costo }))} total={costo} /></div>
          </div>
          <div className="placa" style={{ marginTop: 0 }}>
            <div className="placa-cab"><h2>Por departamento</h2></div>
            <div className="placa-cue"><Desglose filas={porDepto.map(x => ({ nombre: x.nombre, valor: x.costo }))} total={costo} /></div>
          </div>
        </div>

        <div className="placa">
          <div className="placa-cab">
            <h2>Horas por colaborador</h2>
            <button className="btn btn-2 btn-s" onClick={exportar} disabled={!enCiclo.length}>Exportar CSV</button>
          </div>
          {!porPersona.length ? (
            <div className="vacio"><p>No hay turnos en este ciclo. Cambiá de ciclo con las flechas o registrá turnos en la pestaña Registrar.</p></div>
          ) : (
            <div className="tabla-env">
              <table>
                <thead><tr><th>Colaborador</th><th className="n">Turnos</th><th className="n">Horas ordinarias</th><th className="n">Horas extra</th><th className="n">Total horas</th><th className="n">Costo</th></tr></thead>
                <tbody>
                  {porPersona.map(p => (
                    <tr key={p.nombre}>
                      <td style={{ fontWeight: 600 }}>{p.nombre}</td>
                      <td className="n">{p.turnos}</td>
                      <td className="n">{hh(p.normales)}</td>
                      <td className="n" style={{ color: p.extra > 0 ? "var(--alerta)" : "var(--tinta-3)" }}>{p.extra > 0 ? hh(p.extra) : "—"}</td>
                      <td className="n" style={{ color: "var(--tinta-2)" }}>{hh(p.horas)}</td>
                      <td className="n">{crc(p.costo)}</td>
                    </tr>
                  ))}
                  <tr className="tot">
                    <td>Total del ciclo</td><td className="n">{enCiclo.length}</td>
                    <td className="n">{hh(horas - horasExtra)}</td>
                    <td className="n">{hh(horasExtra)}</td>
                    <td className="n">{hh(horas)}</td><td className="n">{crc(costo)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="placa">
          <div className="placa-cab"><h2>Detalle de embarques</h2></div>
          {!enCiclo.length ? <div className="vacio"><p>Sin embarques en el ciclo.</p></div> : (
            <div className="tabla-env">
              <table>
                <thead><tr><th>Fecha</th><th>Colaborador</th><th>Cliente</th><th className="n">Ordinarias</th><th className="n">Extra</th><th>Contenedores / embarques</th></tr></thead>
                <tbody>
                  {enCiclo.slice().sort((a,b) => a.fecha.localeCompare(b.fecha) || a.entrada.localeCompare(b.entrada)).map(t => (
                    <tr key={t.id}>
                      <td className="n">{fmtCorto(t.fecha)}</td>
                      <td>{t.colaborador}</td><td>{t.cliente}</td>
                      {(() => { const ne = horasTurnoNE(t, UM, datos.bloqueMin); return (<>
                        <td className="n">{hh(ne.normales)}</td>
                        <td className="n" style={{ color: ne.extra > 0 ? "var(--alerta)" : "var(--tinta-3)" }}>{ne.extra > 0 ? hh(ne.extra) : "—"}</td>
                      </>); })()}
                      <td><div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
                        {t.embarques.length ? t.embarques.map(e => <span className="marca" key={e.id}>{e.codigo}{e.horas ? ` · ${hh(e.horas)}h` : ""}</span>)
                          : <span style={{ color: "var(--tinta-3)" }}>sin detalle</span>}
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

/* ════════════════════════════════════════════════════════
   7. PANTALLA · TABLERO FINANCIERO Y PROYECCIÓN
   ════════════════════════════════════════════════════════ */

const claveMes = (iso) => iso.slice(0, 7);
const nombreMes = (k) => { const [a,m] = k.split("-"); return `${MESES[Number(m)-1]} ${a}`; };

/* Tabla de reporte agregada con barra de proporción y botón de descarga Excel. */
function TablaReporte({ titulo, etiqueta, filas, totalCosto, onExcel }) {
  const max = Math.max(...filas.map(f => f.costo), 1);
  return (
    <div className="placa">
      <div className="placa-cab">
        <h2>{titulo}</h2>
        <button className="btn btn-2 btn-s" onClick={onExcel} disabled={!filas.length}>Descargar Excel</button>
      </div>
      {!filas.length ? <div className="vacio"><p>Sin movimientos en el período.</p></div> : (
        <div className="tabla-env">
          <table>
            <thead><tr>
              <th>{etiqueta}</th><th className="n">Turnos</th><th className="n">Personas</th>
              <th className="n">Horas ordinarias</th><th className="n">Horas extra</th><th className="n">Costo</th><th className="n">%</th>
            </tr></thead>
            <tbody>
              {filas.map(r => (
                <tr key={r.nombre}>
                  <td style={{ fontWeight: 500 }}>{r.nombre}
                    <div className="pista" style={{ marginTop: 5 }}><i style={{ width: `${(r.costo/max)*100}%` }} /></div>
                  </td>
                  <td className="n">{r.turnos}</td>
                  <td className="n">{r.personas}</td>
                  <td className="n">{hh(r.normales)}</td>
                  <td className="n" style={{ color: r.extra > 0 ? "var(--alerta)" : "var(--tinta-3)" }}>{r.extra > 0 ? hh(r.extra) : "—"}</td>
                  <td className="n" style={{ fontWeight: 600 }}>{crc(r.costo)}</td>
                  <td className="n" style={{ color: "var(--tinta-2)" }}>{pct(r.costo / (totalCosto || 1))}</td>
                </tr>
              ))}
              <tr className="tot">
                <td>Total</td>
                <td className="n">{filas.reduce((s,r)=>s+r.turnos,0)}</td>
                <td className="n"></td>
                <td className="n">{hh(filas.reduce((s,r)=>s+(r.normales||0),0))}</td>
                <td className="n">{hh(filas.reduce((s,r)=>s+(r.extra||0),0))}</td>
                <td className="n">{crc(totalCosto)}</td>
                <td className="n">100%</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Tablero({ datos, setPresupuesto, soloLectura = false }) {
  const T = datos.tarifa;
  const UM = datos.umbralExtra ?? UMBRAL_EXTRA_DEFECTO;
  const FX = datos.factorExtra ?? FACTOR_EXTRA_DEFECTO;
  const [semanasBase, setSemanasBase] = useState(8);   // ventana de análisis (4–8)
  const [horizonte, setHorizonte] = useState(4);

  /* — filtros de cliente y departamento (afectan todo el tablero) — */
  const [fCliente, setFCliente] = useState("");        // "" = todos
  const [fDepto, setFDepto] = useState("");            // "" = todos

  // Anotar el reparto diario de extra sobre TODOS los turnos (antes de filtrar),
  // así el umbral por día/colaborador considera todos sus procesos del día.
  const turnosAnot = useMemo(() => anotarExtra(datos.turnos, UM, datos.bloqueMin), [datos.turnos, UM, datos.bloqueMin]);
  const turnos = useMemo(() =>
    turnosAnot.filter(t =>
      turnoTocaCliente(t, fCliente) &&
      (!fDepto || t.departamento === fDepto)),
    [turnosAnot, fCliente, fDepto]);

  const hayFiltro = !!(fCliente || fDepto);

  // Horas/costo atribuibles al filtro de cliente (si no hay filtro, todo el turno).
  const hAtrib = (t) => atribuibleACliente(t, fCliente, T, datos.bloqueMin, UM, FX).horas;
  const cAtrib = (t) => atribuibleACliente(t, fCliente, T, datos.bloqueMin, UM, FX).costo;
  const sumaHAtrib = (ts) => Math.round(ts.reduce((s,t) => s + hAtrib(t), 0) * 100) / 100;
  const sumaCAtrib = (ts) => ts.reduce((s,t) => s + cAtrib(t), 0);

  /* — serie por ciclo Vie→Jue (12 ciclos hacia atrás, sin incluir el abierto) — */
  const serie = useMemo(() => {
    const out = [];
    for (let i = 12; i >= 1; i--) {
      const c = ciclo(new Date(), -i);
      const ts = turnos.filter(t => enRango(t.fecha, c));
      out.push({ etiqueta: c.etiqueta, inicio: c.inicio, horas: sumaHAtrib(ts),
                 costo: sumaCAtrib(ts),
                 personas: new Set(ts.map(t => t.colaborador)).size });
    }
    return out;
  }, [turnos, T, UM, FX, fCliente]);

  const conDatos = serie.filter(s => s.horas > 0);
  const ventana = conDatos.slice(-semanasBase);
  const pron = useMemo(() => proyectar(ventana.map(s => s.horas), horizonte), [ventana, horizonte]);

  const datosGrafico = useMemo(() => {
    const base = serie.slice(-Math.max(semanasBase, 8)).map(s => ({ etiqueta: s.etiqueta, real: s.horas }));
    if (base.length) base[base.length-1].proy = base[base.length-1].real;
    pron.puntos.forEach((p, i) => {
      const c = ciclo(new Date(), i);   // ciclos futuros: 0 = en curso, 1, 2…
      base.push({ etiqueta: c.etiqueta, proy: Math.round(p.valor*100)/100,
                  banda: [Math.round(p.min*100)/100, Math.round(p.max*100)/100] });
    });
    return base;
  }, [serie, pron, semanasBase]);

  const horasPromPersona = ventana.length
    ? ventana.reduce((s,v) => s + v.horas, 0) / Math.max(1, ventana.reduce((s,v) => s + v.personas, 0)) : 0;

  /* — histórico mensual — */
  const meses = useMemo(() => {
    const m = new Map();
    turnos.forEach(t => {
      const k = claveMes(t.fecha);
      const at = atribuibleACliente(t, fCliente, T, datos.bloqueMin, UM, FX);
      const a = m.get(k) || { k, horas: 0, costo: 0 };
      a.horas += at.horas; a.costo += at.costo; m.set(k, a);
    });
    return [...m.values()].sort((a,b) => a.k.localeCompare(b.k)).slice(-12)
      .map(x => ({ ...x, horas: Math.round(x.horas*100)/100, costo: Math.round(x.costo),
                   etiqueta: nombreMes(x.k), presupuesto: datos.presupuestos[x.k] || 0 }));
  }, [turnos, datos.presupuestos, T, UM, FX, fCliente]);

  /* — presupuesto del mes seleccionado — */
  const [mesSel, setMesSel] = useState(claveMes(hoyISO()));
  const presupuesto = datos.presupuestos[mesSel] || 0;
  const gastoMes = useMemo(() => sumaCAtrib(turnos.filter(t => claveMes(t.fecha) === mesSel)),
    [turnos, mesSel, T, UM, FX, fCliente]);
  const esMesActual = mesSel === claveMes(hoyISO());
  const ej = ejecucion(gastoMes, presupuesto, esMesActual ? new Date() : new Date(Number(mesSel.slice(0,4)), Number(mesSel.slice(5,7)), 0));
  const opcionesMes = useMemo(() => {
    const s = new Set([...Object.keys(datos.presupuestos), ...datos.turnos.map(t => claveMes(t.fecha)), claveMes(hoyISO())]);
    return [...s].sort().reverse();
  }, [datos.presupuestos, datos.turnos]);

  const turnosAnio = turnos.filter(t => t.fecha.startsWith(hoyISO().slice(0,4)));
  const anioHoras = sumaHAtrib(turnosAnio);
  const anioCosto = sumaCAtrib(turnosAnio);

  /* — reportes agregados (respetan los filtros; costo/horas atribuibles al cliente filtrado) — */
  const agrupar = (campo) => {
    const m = new Map();
    turnos.forEach(t => {
      const clave = t[campo] || "(sin dato)";
      const at = atribuibleACliente(t, fCliente, T, datos.bloqueMin, UM, FX);
      if (at.horas <= 0 && at.costo <= 0) return;   // el turno no aporta a este cliente
      const { extra } = horasTurnoNE(t, UM, datos.bloqueMin);
      const a = m.get(clave) || { nombre: clave, turnos: 0, horas: 0, normales: 0, extra: 0, costo: 0, personas: new Set() };
      a.turnos += 1; a.horas += at.horas; a.normales += at.normales; a.extra += extra;
      a.costo += at.costo; a.personas.add(t.colaborador);
      m.set(clave, a);
    });
    return [...m.values()]
      .map(x => ({ nombre: x.nombre, turnos: x.turnos, horas: Math.round(x.horas*100)/100,
                   normales: Math.round(x.normales*100)/100,
                   extra: Math.round(x.extra*100)/100, personas: x.personas.size, costo: Math.round(x.costo) }))
      .sort((a,b) => b.costo - a.costo);
  };
  // Por cliente (normal y extra del turno van al mismo cliente). Si hay filtro, solo esa fila.
  const repCliente = useMemo(() => {
    const base = agruparPorCliente(turnos, T, UM, FX, datos.bloqueMin)
      .filter(x => !fCliente || x.nombre === fCliente);
    const pers = new Map();
    turnos.forEach(t => {
      (pers.get(t.cliente) || pers.set(t.cliente, new Set()).get(t.cliente)).add(t.colaborador);
    });
    return base.map(x => ({ ...x, personas: (pers.get(x.nombre) || new Set()).size }));
  }, [turnos, T, UM, FX, datos.bloqueMin, fCliente]);
  const repDepto = useMemo(() => agrupar("departamento"), [turnos, T, UM, FX, fCliente]);
  const repColaborador = useMemo(() => agrupar("colaborador"), [turnos, T, UM, FX, fCliente]);

  const totHoras = sumaHAtrib(turnos);
  const totExtra = Math.round(turnos.reduce((s,t) => {
    if (fCliente && t.cliente !== fCliente) return s;
    return s + horasTurnoNE(t, UM, datos.bloqueMin).extra;
  }, 0) * 100) / 100;
  const totCosto = sumaCAtrib(turnos);

  const filasReporte = (rep, etiqueta) => [
    [etiqueta, "Turnos", "Personas", "Horas ordinarias", "Horas extra", "Horas totales", "Costo ₡"],
    ...rep.map(r => [r.nombre, r.turnos, r.personas, r.normales, r.extra, r.horas, r.costo]),
    ["TOTAL", turnos.length, new Set(turnos.map(t=>t.colaborador)).size,
      Math.round((totHoras - totExtra)*100)/100, totExtra, Math.round(totHoras*100)/100, totCosto],
  ];

  const filasDetalle = () => [
    ["Fecha","Departamento","Colaborador","Cliente","Entrada","Salida","Descanso min","Horas","Horas normales","Horas extra","Costo ₡","Embarques","Nota"],
    ...turnos.slice().sort((a,b) => a.fecha.localeCompare(b.fecha)).map(t => {
      const h = horasTurno(t.entrada, t.salida, t.descansoMin);
      const { normales, extra } = horasTurnoNE(t, UM, datos.bloqueMin);
      return [t.fecha, t.departamento, t.colaborador, t.cliente, t.entrada, t.salida,
              t.descansoMin || 0, Math.round(h*100)/100, hh(normales), hh(extra), costoDeTurno(t, T, datos.bloqueMin, UM, FX),
              (t.embarques||[]).map(e => e.codigo).join(" | "), t.nota || ""];
    }),
  ];

  const sufijoFiltro = (fCliente ? "_" + fCliente : "") + (fDepto ? "_" + fDepto : "");

  const exportarTodo = () => {
    descargarExcel(`reporte_horas${sufijoFiltro}`, [
      { nombre: "Por cliente", filas: filasReporte(repCliente, "Cliente") },
      { nombre: "Por departamento", filas: filasReporte(repDepto, "Departamento") },
      { nombre: "Por colaborador", filas: filasReporte(repColaborador, "Colaborador") },
      { nombre: "Mensual", filas: [
        ["Mes","Horas","Costo ₡","Presupuesto ₡","Ejecución %"],
        ...meses.slice().reverse().map(m => [m.etiqueta, m.horas, m.costo, m.presupuesto || 0,
          m.presupuesto ? Math.round(100*m.costo/m.presupuesto) : ""]),
      ]},
      { nombre: "Detalle", filas: filasDetalle() },
    ]);
  };

  const tooltipStyle = { background: MARCA.placa, border: `1px solid ${MARCA.linea}`, borderRadius: 8,
    boxShadow: "0 6px 20px rgba(26,26,26,.12)", color: MARCA.tinta, fontSize: 12, fontFamily: MARCA.dato };
  const tooltipItem = { color: MARCA.tinta };
  const tooltipLabel = { color: MARCA.tinta2, fontWeight: 600 };
  const ejeTick = { fontSize: 10, fontFamily: MARCA.dato, fill: MARCA.tinta3 };

  return (
    <div className="marco">
      {/* ── FILTROS ── */}
      <div className="placa" style={{ marginTop: 14 }}>
        <div className="placa-cue" style={{ display: "flex", gap: 14, alignItems: "flex-end", flexWrap: "wrap" }}>
          <label className="campo" style={{ margin: 0, minWidth: 200, flex: "1 1 200px" }}><span>Cliente</span>
            <select value={fCliente} onChange={e => setFCliente(e.target.value)}>
              <option value="">Todos los clientes</option>
              {datos.clientes.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label className="campo" style={{ margin: 0, minWidth: 200, flex: "1 1 200px" }}><span>Departamento</span>
            <select value={fDepto} onChange={e => setFDepto(e.target.value)}>
              <option value="">Todos los departamentos</option>
              {datos.departamentos.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </label>
          {hayFiltro && (
            <button className="btn btn-2 btn-s" onClick={() => { setFCliente(""); setFDepto(""); }}>Limpiar filtros</button>
          )}
          <button className="btn btn-senal btn-s" onClick={exportarTodo}>Descargar Excel (todo)</button>
        </div>
        {hayFiltro && (
          <div className="placa-cue" style={{ paddingTop: 0, color: "var(--tinta-2)", fontSize: 13 }}>
            Mostrando {turnos.length} turno(s){fCliente ? ` · cliente: ${fCliente}` : ""}{fDepto ? ` · depto: ${fDepto}` : ""}.
          </div>
        )}
      </div>

      <div className="rejilla g4" style={{ marginTop: 14 }}>
        <Kpi rot={`Horas ${hoyISO().slice(0,4)}`} valor={hh(anioHoras)} sub="personal externo, año a la fecha" />
        <Kpi rot={`Costo ${hoyISO().slice(0,4)}`} valor={crcK(anioCosto)} sub={`${crc(anioCosto)} · ${hh(totExtra)} h extra`} />
        <Kpi rot="Promedio por ciclo" valor={hh(ventana.reduce((s,v)=>s+v.horas,0) / (ventana.length||1))}
             sub={`últimos ${ventana.length} ciclos`} />
        <Kpi rot="Tendencia semanal" valor={(pron.pendiente >= 0 ? "+" : "") + hh(pron.pendiente) + " h"}
             sub={`confianza ${pron.confianza}`}
             color={pron.pendiente > 0 ? "var(--alerta)" : "var(--ok)"} />
      </div>

      {/* ── PRESUPUESTO ── */}
      <div className="placa">
        <div className="placa-cab">
          <h2>Presupuesto contra ejecución</h2>
          <select value={mesSel} onChange={e => setMesSel(e.target.value)} style={{ width: "auto", padding: "7px 10px", fontSize: 14 }}>
            {opcionesMes.map(k => <option key={k} value={k}>{nombreMes(k)}</option>)}
          </select>
        </div>
        <div className="placa-cue">
          <label className="campo" style={{ maxWidth: 320 }}><span>Presupuesto aprobado del mes (₡)</span>
            <input type="number" className="num-in" min="0" step="50000" value={presupuesto || ""}
              placeholder="0" readOnly={soloLectura} disabled={soloLectura}
              onChange={e => { if (!soloLectura) setPresupuesto(mesSel, Number(e.target.value) || 0); }} />
          </label>

          <div className="pista" style={{ height: 22, position: "relative", marginBottom: 8 }}>
            <i style={{ width: `${Math.min(100, ej.p*100)}%`, background: COLOR_ESTADO[ej.estado] }} />
            {presupuesto > 0 && ej.pProy > ej.p && (
              <span style={{ position:"absolute", top:0, bottom:0, left:`${Math.min(100, ej.pProy*100)}%`, width:2, background:"var(--tinta)" }} />
            )}
          </div>
          <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, color:"var(--tinta-2)", marginBottom:14 }}>
            <span className="num">{crc(gastoMes)} ejecutado</span>
            <span className="num">{presupuesto ? crc(presupuesto) : "sin presupuesto"}</span>
          </div>

          <div className="rejilla g4">
            <Kpi rot="Ejecución" valor={pct(ej.p)} sub={`${ej.transcurridos} de ${ej.dias} días`} color={COLOR_ESTADO_TEXTO[ej.estado]} />
            <Kpi rot="Disponible" valor={crcK(ej.disponible)} sub={ej.disponible < 0 ? "sobregiro" : crc(ej.disponible)}
                 color={ej.disponible < 0 ? "var(--alerta)" : undefined} />
            <Kpi rot="Ritmo diario" valor={crcK(ej.ritmo)} sub="promedio del mes en curso" />
            <Kpi rot="Cierre proyectado" valor={crcK(ej.proyectado)} sub={presupuesto ? `${pct(ej.pProy)} del presupuesto` : "cargá el presupuesto"}
                 color={COLOR_ESTADO_TEXTO[ej.estado]} />
          </div>

          <div className={"aviso " + (ej.estado === "excedido" ? "rojo" : ej.estado === "meta" ? "verde" : "")} style={{ marginTop: 14, display:"flex", gap:10, alignItems:"flex-start" }}>
            <span className="semaforo" style={{ background: COLOR_ESTADO[ej.estado], marginTop: 4 }} />
            <span>
              <strong>{TEXTO_ESTADO[ej.estado]}.</strong>{" "}
              {presupuesto > 0 && (ej.estado === "excedido"
                ? `Al ritmo actual el mes cierra en ${crc(ej.proyectado)}, ${crc(ej.proyectado - presupuesto)} por encima. Equivale a ${hh((ej.proyectado - presupuesto)/T)} horas de más.`
                : ej.estado === "limite"
                ? `El cierre proyectado (${crc(ej.proyectado)}) queda a menos de 5 % del techo. Conviene revisar la asignación de la próxima semana.`
                : `Quedan ${crc(ej.disponible)} disponibles, equivalentes a ${hh(ej.disponible / T)} horas de personal externo.`)}
              {presupuesto <= 0 && "Ingresá el monto aprobado para activar el semáforo y el cierre proyectado."}
            </span>
          </div>
        </div>
      </div>

      {/* ── PROYECCIÓN ── */}
      <div className="placa">
        <div className="placa-cab">
          <h2>Proyección de demanda</h2>
          <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
            <span className="rot">Base</span>
            <div className="chips">
              {[4,6,8].map(n => <button key={n} className="chip" aria-pressed={semanasBase===n} onClick={() => setSemanasBase(n)}>{n} sem</button>)}
            </div>
            <span className="rot">Horizonte</span>
            <div className="chips">
              {[2,4,6].map(n => <button key={n} className="chip" aria-pressed={horizonte===n} onClick={() => setHorizonte(n)}>{n}</button>)}
            </div>
          </div>
        </div>
        <div className="placa-cue">
          {conDatos.length < 2 ? (
            <div className="vacio"><p>Se necesitan al menos dos ciclos cerrados con registros para calcular tendencia.</p></div>
          ) : (<>
            <div style={{ height: 260, marginLeft: -14 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={datosGrafico} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
                  <CartesianGrid stroke={MARCA.linea2} vertical={false} />
                  <XAxis dataKey="etiqueta" tick={ejeTick} interval={0} angle={-38} textAnchor="end" height={52} />
                  <YAxis tick={ejeTick} width={44} />
                  <Tooltip contentStyle={tooltipStyle} itemStyle={tooltipItem} labelStyle={tooltipLabel}
                    formatter={(v, n) => Array.isArray(v) ? [`${hh(v[0])} – ${hh(v[1])} h`, "Rango probable"]
                      : [`${hh(v)} h · ${crc(v*T)}`, n === "real" ? "Real" : "Proyectado"]} />
                  <Area dataKey="banda" stroke="none" fill={MARCA.senal} fillOpacity={0.15} isAnimationActive={false} />
                  <Bar dataKey="real" fill={MARCA.acero} radius={[3,3,0,0]} barSize={16} isAnimationActive={false} />
                  <Line dataKey="proy" stroke={MARCA.senalGrafico} strokeWidth={2.5} strokeDasharray="6 4" dot={{ r: 3.5, fill: MARCA.senalGrafico }} isAnimationActive={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <div className="tabla-env" style={{ marginTop: 10 }}>
              <table>
                <thead><tr><th>Ciclo proyectado</th><th className="n">Horas est.</th><th className="n">Rango</th><th className="n">Costo est.</th><th className="n">Personas aprox.</th></tr></thead>
                <tbody>
                  {pron.puntos.map((p, i) => {
                    const c = ciclo(new Date(), i);
                    return (
                      <tr key={i}>
                        <td className="num">{fmtLargo(c.inicio)} → {fmtLargo(c.fin)}{i === 0 && <span className="marca" style={{ marginLeft: 8 }}>en curso</span>}</td>
                        <td className="n" style={{ fontWeight: 600 }}>{hh(p.valor)}</td>
                        <td className="n" style={{ color: "var(--tinta-2)" }}>{hh(p.min)} – {hh(p.max)}</td>
                        <td className="n">{crc(p.valor * T)}</td>
                        <td className="n">{horasPromPersona > 0 ? Math.ceil(p.valor / horasPromPersona) : "—"}</td>
                      </tr>
                    );
                  })}
                  <tr className="tot">
                    <td>Total del horizonte</td>
                    <td className="n">{hh(pron.puntos.reduce((s,p)=>s+p.valor,0))}</td><td className="n"></td>
                    <td className="n">{crc(pron.puntos.reduce((s,p)=>s+p.valor,0) * T)}</td><td className="n"></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="kpi-s" style={{ marginTop: 10 }}>
              Mezcla de regresión lineal sobre los últimos {ventana.length} ciclos con suavizado exponencial del nivel reciente;
              la pendiente se amortigua un 15 % por semana. El rango cubre cerca del 80 % de los desenlaces según la dispersión histórica
              (desviación de {hh(pron.sigma)} h). Confianza {pron.confianza}. El costo proyectado es una estimación a tarifa base
              (₡{miles(T)}/h) y no incluye recargo por horas extra, que depende de cómo se distribuyan las horas por turno.
            </p>
          </>)}
        </div>
      </div>

      {/* ── HISTÓRICO MENSUAL ── */}
      <div className="placa">
        <div className="placa-cab"><h2>Histórico mensual</h2></div>
        <div className="placa-cue">
          {!meses.length ? <div className="vacio"><p>Sin historial todavía.</p></div> : (<>
            <div style={{ height: 230, marginLeft: -14 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={meses} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
                  <CartesianGrid stroke={MARCA.linea2} vertical={false} />
                  <XAxis dataKey="etiqueta" tick={ejeTick} />
                  <YAxis tickFormatter={crcK} tick={ejeTick} width={52} />
                  <Tooltip contentStyle={tooltipStyle} itemStyle={tooltipItem} labelStyle={tooltipLabel}
                    formatter={(v, n) => [crc(v), n === "costo" ? "Costo real" : "Presupuesto"]} />
                  <Bar dataKey="costo" radius={[3,3,0,0]} barSize={26} isAnimationActive={false}>
                    {meses.map((m,i) => <Cell key={i} fill={m.presupuesto && m.costo > m.presupuesto ? MARCA.alerta : MARCA.acero} />)}
                  </Bar>
                  <Line dataKey="presupuesto" stroke={MARCA.tinta2} strokeWidth={2} strokeDasharray="4 4" dot={false} isAnimationActive={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <div className="tabla-env" style={{ marginTop: 10 }}>
              <table>
                <thead><tr><th>Mes</th><th className="n">Horas</th><th className="n">Costo</th><th className="n">Presupuesto</th><th className="n">Ejecución</th></tr></thead>
                <tbody>
                  {meses.slice().reverse().map(m => (
                    <tr key={m.k}>
                      <td>{m.etiqueta}</td><td className="n">{hh(m.horas)}</td><td className="n">{crc(m.costo)}</td>
                      <td className="n" style={{ color: "var(--tinta-2)" }}>{m.presupuesto ? crc(m.presupuesto) : "—"}</td>
                      <td className="n" style={{ color: m.presupuesto && m.costo > m.presupuesto ? "var(--alerta)" : undefined, fontWeight: 600 }}>
                        {m.presupuesto ? pct(m.costo / m.presupuesto) : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>)}
        </div>
      </div>

      {/* ── REPORTES POR CLIENTE / DEPARTAMENTO / COLABORADOR ── */}
      <TablaReporte titulo="Reporte por cliente" etiqueta="Cliente" filas={repCliente} totalCosto={totCosto}
        onExcel={() => descargarExcel(`reporte_cliente${sufijoFiltro}`, [{ nombre: "Por cliente", filas: filasReporte(repCliente, "Cliente") }])} />

      <TablaReporte titulo="Reporte por departamento" etiqueta="Departamento" filas={repDepto} totalCosto={totCosto}
        onExcel={() => descargarExcel(`reporte_departamento${sufijoFiltro}`, [{ nombre: "Por departamento", filas: filasReporte(repDepto, "Departamento") }])} />

      <TablaReporte titulo="Reporte por colaborador" etiqueta="Colaborador" filas={repColaborador} totalCosto={totCosto}
        onExcel={() => descargarExcel(`reporte_colaborador${sufijoFiltro}`, [{ nombre: "Por colaborador", filas: filasReporte(repColaborador, "Colaborador") }])} />

      {/* ── DETALLE COMPLETO ── */}
      <div className="placa">
        <div className="placa-cab">
          <h2>Detalle de turnos</h2>
          <button className="btn btn-2 btn-s" onClick={() => descargarExcel(`detalle_turnos${sufijoFiltro}`, [{ nombre: "Detalle", filas: filasDetalle() }])}
            disabled={!turnos.length}>Descargar Excel</button>
        </div>
        {!turnos.length ? <div className="vacio"><p>Sin turnos en el filtro seleccionado.</p></div> : (
          <div className="tabla-env">
            <table>
              <thead><tr>
                <th>Fecha</th><th>Departamento</th><th>Colaborador</th><th>Cliente</th>
                <th className="n">Horas</th><th className="n">Costo</th>
              </tr></thead>
              <tbody>
                {turnos.slice().sort((a,b) => b.fecha.localeCompare(a.fecha) || (b.entrada||"").localeCompare(a.entrada||"")).slice(0, 200).map(t => {
                  const h = horasTurno(t.entrada, t.salida, t.descansoMin);
                  const ext = horasTurnoNE(t, UM, datos.bloqueMin).extra;
                  return (
                    <tr key={t.id}>
                      <td className="n">{fmtCorto(t.fecha)}</td>
                      <td>{t.departamento}</td><td>{t.colaborador}</td><td>{t.cliente}</td>
                      <td className="n">{hh(h)}{ext > 0 && <span className="marca" style={{ marginLeft: 6, color: "var(--alerta)", borderColor: "var(--alerta)" }}>+{hh(ext)} ex</span>}</td>
                      <td className="n" style={{ fontWeight: 600 }}>{crc(costoDeTurno(t, T, datos.bloqueMin, UM, FX))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {turnos.length > 200 && <p className="kpi-s" style={{ padding: "10px 14px" }}>Mostrando los 200 más recientes. Descargá el Excel para ver todos ({turnos.length}).</p>}
          </div>
        )}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   8. PANTALLA · CATÁLOGOS Y PARÁMETROS
   ════════════════════════════════════════════════════════ */

function ListaEditable({ titulo, items, onAdd, onDel, placeholder }) {
  const [v, setV] = useState("");
  return (
    <div>
      <h3 style={{ marginBottom: 8 }}>{titulo}</h3>
      <div className="chips" style={{ marginBottom: 10 }}>
        {items.length ? items.map(i => (
          <span key={i} className="chip" style={{ cursor: "default", display: "inline-flex", gap: 8, alignItems: "center" }}>
            {i}<button onClick={() => onDel(i)} aria-label={`Quitar ${i}`}
              style={{ background:"none", border:0, cursor:"pointer", color:"var(--alerta)", fontSize:14, padding:0 }}>×</button>
          </span>
        )) : <span className="kpi-s">Lista vacía.</span>}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input value={v} placeholder={placeholder} onChange={e => setV(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && v.trim()) { onAdd(v.trim()); setV(""); } }} />
        <button className="btn btn-2 btn-s" onClick={() => { if (v.trim()) { onAdd(v.trim()); setV(""); } }}>Agregar</button>
      </div>
    </div>
  );
}

function Ajustes({ datos, setDatos, avisar, esAdmin = true, registrar = () => {} }) {
  const up = (p) => setDatos(d => ({ ...d, ...p }));
  const [confirmar, setConfirmar] = useState(false);
  const [verBitacora, setVerBitacora] = useState(false);
  const UM = datos.umbralExtra ?? UMBRAL_EXTRA_DEFECTO;
  const FX = datos.factorExtra ?? FACTOR_EXTRA_DEFECTO;
  const mesesPres = useMemo(() => {
    const s = new Set([...Object.keys(datos.presupuestos), ...datos.turnos.map(t => claveMes(t.fecha))]);
    return [...s].sort().reverse();
  }, [datos]);

  // Cambia un parámetro y lo deja anotado en la bitácora (solo si cambió).
  const cambiarParam = (clave, valor, etiqueta, fmt = (v) => v) => {
    const anterior = datos[clave];
    if (anterior === valor) return;
    up({ [clave]: valor });
    registrar("Editó", "Ajuste", `${etiqueta}: ${fmt(anterior)} → ${fmt(valor)}`);
  };
  // Alta/baja de catálogos con registro en bitácora.
  const addCat = (clave, etiqueta, v) => {
    if (datos[clave].includes(v)) return;
    up({ [clave]: [...new Set([...datos[clave], v])] });
    registrar("Agregó", etiqueta, v);
  };
  const delCat = (clave, etiqueta, v) => {
    up({ [clave]: datos[clave].filter(x => x !== v) });
    registrar("Quitó", etiqueta, v);
  };

  /* Reasignar un cliente dentro de otro: mueve todos los turnos del origen
     al destino, quita el origen del catálogo y lo registra en la bitácora. */
  const [reaOrigen, setReaOrigen] = useState("");
  const [reaDestino, setReaDestino] = useState("");
  const turnosOrigen = useMemo(
    () => (reaOrigen ? datos.turnos.filter(t => t.cliente === reaOrigen).length : 0),
    [datos.turnos, reaOrigen]);
  const reasignarCliente = () => {
    if (!reaOrigen || !reaDestino || reaOrigen === reaDestino) return;
    setDatos(d => ({
      ...d,
      turnos: d.turnos.map(t => t.cliente === reaOrigen ? { ...t, cliente: reaDestino } : t),
      // El destino queda; el origen se elimina del catálogo.
      clientes: [...new Set([...d.clientes.filter(c => c !== reaOrigen), reaDestino])],
    }));
    registrar("Reasignó", "Cliente", `${reaOrigen} → ${reaDestino} en ${turnosOrigen} turno(s)`);
    avisar(`${turnosOrigen} turno(s) de ${reaOrigen} pasaron a ${reaDestino}`);
    setReaOrigen(""); setReaDestino("");
  };

  /* El operario solo puede administrar colaboradores externos. */
  if (!esAdmin) {
    return (
      <div className="marco">
        <div className="placa">
          <div className="placa-cab"><h2>Colaboradores externos</h2></div>
          <div className="placa-cue">
            <ListaEditable titulo="Colaboradores externos" items={datos.colaboradores} placeholder="Nombre y apellidos"
              onAdd={v => addCat("colaboradores", "Colaborador", v)}
              onDel={v => delCat("colaboradores", "Colaborador", v)} />
            <p className="kpi-s" style={{ marginTop: 12 }}>
              Como operario podés dar de alta y quitar colaboradores externos. El resto de los ajustes los administra un usuario admin.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="marco">
      <div className="placa">
        <div className="placa-cab"><h2>Parámetros de costeo</h2></div>
        <div className="placa-cue">
          <div className="fila">
            <label className="campo"><span>Tarifa por hora (₡)</span>
              <input type="number" className="num-in" min="0" step="50" value={datos.tarifa}
                onChange={e => cambiarParam("tarifa", Number(e.target.value) || 0, "Tarifa por hora", crc)} />
            </label>
            <label className="campo"><span>Redondeo del turno</span>
              <select value={datos.bloqueMin} onChange={e => cambiarParam("bloqueMin", Number(e.target.value), "Redondeo del turno", v => `${v} min`)}>
                <option value="1">Al minuto exacto</option>
                <option value="15">Bloques de 15 minutos</option>
                <option value="30">Bloques de 30 minutos</option>
                <option value="60">Hora completa</option>
              </select>
            </label>
          </div>
          <div className="fila">
            <label className="campo"><span>Horas normales por día/persona (umbral extra)</span>
              <input type="number" className="num-in" min="0" step="0.5" value={UM}
                onChange={e => cambiarParam("umbralExtra", Number(e.target.value) || 0, "Umbral horas extra", v => `${v} h`)} />
            </label>
            <label className="campo"><span>Recargo hora extra (×)</span>
              <input type="number" className="num-in" min="1" step="0.1" value={FX}
                onChange={e => cambiarParam("factorExtra", Number(e.target.value) || 1, "Recargo hora extra", v => `×${v}`)} />
            </label>
          </div>
          <p className="kpi-s">
            El umbral se aplica al <strong>total de horas que un colaborador trabaja en el día</strong>, sumando todos sus
            turnos/procesos. Las horas que superen {hh(UM)} h en el día se pagan a tarifa ×{String(FX).replace(".",",")} = ₡{miles(Math.round(datos.tarifa * FX))}/h,
            y se cargan al cliente de los últimos turnos del día (orden cronológico). Ejemplo: 10 h en un proceso + 3 h en otro = 13 h ⇒ {hh(UM)} normales + {hh(13 - UM)} extra.
          </p>
        </div>
      </div>

      <div className="placa">
        <div className="placa-cab"><h2>Catálogos</h2></div>
        <div className="placa-cue" style={{ display: "grid", gap: 22 }}>
          <ListaEditable titulo="Departamentos" items={datos.departamentos} placeholder="Ej. Congelados"
            onAdd={v => addCat("departamentos", "Departamento", v)}
            onDel={v => delCat("departamentos", "Departamento", v)} />
          <ListaEditable titulo="Clientes / cuentas" items={datos.clientes} placeholder="Ej. Auto Mercado"
            onAdd={v => addCat("clientes", "Cliente", v)}
            onDel={v => delCat("clientes", "Cliente", v)} />
          <ListaEditable titulo="Colaboradores externos" items={datos.colaboradores} placeholder="Nombre y apellidos"
            onAdd={v => addCat("colaboradores", "Colaborador", v)}
            onDel={v => delCat("colaboradores", "Colaborador", v)} />
        </div>
      </div>

      <div className="placa">
        <div className="placa-cab"><h2>Reasignar cliente</h2></div>
        <div className="placa-cue">
          <p className="kpi-s" style={{ marginBottom: 14 }}>
            Mueve todos los turnos de un cliente a otro (por ejemplo, pasar todo lo de <strong>OLO</strong> a
            <strong> Zona Franca</strong>). El cliente de origen se quita del catálogo y el cambio queda en la bitácora.
          </p>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-end", flexWrap: "wrap" }}>
            <label className="campo" style={{ margin: 0, minWidth: 180 }}><span>Cliente de origen</span>
              <select value={reaOrigen} onChange={e => setReaOrigen(e.target.value)}>
                <option value="">Seleccionar…</option>
                {datos.clientes.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <span style={{ paddingBottom: 12, color: "var(--tinta-2)" }}>→</span>
            <label className="campo" style={{ margin: 0, minWidth: 180 }}><span>Cliente de destino</span>
              <select value={reaDestino} onChange={e => setReaDestino(e.target.value)}>
                <option value="">Seleccionar…</option>
                {datos.clientes.filter(c => c !== reaOrigen).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <button className="btn btn-senal btn-s" onClick={reasignarCliente}
              disabled={!reaOrigen || !reaDestino || reaOrigen === reaDestino}>
              Reasignar
            </button>
          </div>
          {reaOrigen && (
            <div className="aviso" style={{ marginTop: 12 }}>
              {turnosOrigen > 0
                ? <>Se moverán <strong>{turnosOrigen}</strong> turno(s) de <strong>{reaOrigen}</strong>{reaDestino ? <> a <strong>{reaDestino}</strong></> : ""}. Esta acción no se puede deshacer automáticamente.</>
                : <><strong>{reaOrigen}</strong> no tiene turnos; solo se quitará del catálogo.</>}
            </div>
          )}
        </div>
      </div>

      <div className="placa">
        <div className="placa-cab"><h2>Presupuestos mensuales</h2></div>
        <div className="tabla-env">
          <table>
            <thead><tr><th>Mes</th><th className="n">Presupuesto (₡)</th><th className="n">Ejecutado</th></tr></thead>
            <tbody>
              {mesesPres.map(k => {
                const gasto = costoTurnos(datos.turnos.filter(t => claveMes(t.fecha) === k), datos.tarifa, datos.bloqueMin, UM, FX);
                return (
                  <tr key={k}>
                    <td style={{ fontWeight: 600 }}>{nombreMes(k)}</td>
                    <td className="n"><input type="number" className="num-in" style={{ padding: "6px 8px", textAlign: "right", maxWidth: 160 }}
                      value={datos.presupuestos[k] || ""} placeholder="0"
                      data-prev={datos.presupuestos[k] || 0}
                      onFocus={e => { e.target.dataset.prev = String(datos.presupuestos[k] || 0); }}
                      onChange={e => up({ presupuestos: { ...datos.presupuestos, [k]: Number(e.target.value) || 0 } })}
                      onBlur={e => { const v = Number(e.target.value) || 0; const prev = Number(e.target.dataset.prev) || 0; if (v !== prev) registrar("Editó", "Presupuesto", `${nombreMes(k)}: ${crc(prev)} → ${crc(v)}`); }} /></td>
                    <td className="n" style={{ color: datos.presupuestos[k] && gasto > datos.presupuestos[k] ? "var(--alerta)" : undefined }}>{crc(gasto)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="placa">
        <div className="placa-cab"><h2>Datos</h2></div>
        <div className="placa-cue" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn btn-2 btn-s" onClick={() => {
            const filas = [["id","fecha","departamento","colaborador","cliente","entrada","salida","descanso_min","horas","horas_normales","horas_extra","costo_crc","embarques","nota"]];
            anotarExtra(datos.turnos, UM, datos.bloqueMin).slice().sort((a,b) => a.fecha.localeCompare(b.fecha)).forEach(t => {
              const h = horasTurno(t.entrada, t.salida, t.descansoMin);
              const { normales, extra } = horasTurnoNE(t, UM, datos.bloqueMin);
              filas.push([t.id, t.fecha, t.departamento, t.colaborador, t.cliente, t.entrada, t.salida, t.descansoMin || 0,
                hh(h), hh(normales), hh(extra), costoDeTurno(t, datos.tarifa, datos.bloqueMin, UM, FX), t.embarques.map(e => e.codigo).join("|"), t.nota || ""]);
            });
            descargarCSV("cedis_turnos_completo.csv", filas);
          }}>Exportar todo a CSV</button>
          <button className="btn btn-2 btn-s" onClick={() => {
            // Conservá la bitácora al cargar los datos de ejemplo.
            setDatos(d => ({ ...datosEjemplo(), bitacora: d.bitacora || [] }));
            registrar("Cargó", "Datos", "Datos de ejemplo (9 ciclos de historial)");
            avisar("Datos de ejemplo cargados: 9 ciclos de historial");
          }}>
            Cargar datos de ejemplo
          </button>
          {confirmar ? (
            <>
              <button className="btn btn-peligro btn-s" onClick={() => {
                // Borra todo pero preserva la bitácora y deja constancia del borrado.
                registrar("Eliminó", "Datos", "Borrado masivo de todos los registros");
                setDatos(d => ({ ...BASE, bitacora: [
                  { id: "b" + Date.now(), ts: new Date().toISOString(), usuario: "—", rol: "—",
                    accion: "Eliminó", entidad: "Datos", detalle: "Borrado masivo de todos los registros" },
                  ...(d.bitacora || []),
                ].slice(0, BITACORA_MAX) }));
                setConfirmar(false); avisar("Se borraron todos los registros");
              }}>Sí, borrar todo</button>
              <button className="btn btn-2 btn-s" onClick={() => setConfirmar(false)}>Cancelar</button>
            </>
          ) : (
            <button className="btn btn-peligro btn-s" onClick={() => setConfirmar(true)}>Borrar todos los registros</button>
          )}
        </div>
      </div>

      {/* ── BITÁCORA DE CAMBIOS ── */}
      <BitacoraPanel datos={datos} setDatos={setDatos} registrar={registrar}
        abierta={verBitacora} setAbierta={setVerBitacora} />
    </div>
  );
}

/* Vista de bitácora: registros y modificaciones del sistema. */
function BitacoraPanel({ datos, setDatos, registrar, abierta, setAbierta }) {
  const [confirmar, setConfirmar] = useState(false);
  const [fAccion, setFAccion] = useState("");   // filtro por tipo de acción
  const [busca, setBusca] = useState("");
  const log = datos.bitacora || [];

  const acciones = useMemo(() => [...new Set(log.map(e => e.accion))].sort(), [log]);
  const filtrada = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return log.filter(e =>
      (!fAccion || e.accion === fAccion) &&
      (!q || `${e.usuario} ${e.accion} ${e.entidad} ${e.detalle}`.toLowerCase().includes(q))
    );
  }, [log, fAccion, busca]);

  const exportar = () => {
    const filas = [["Fecha y hora", "Usuario", "Rol", "Acción", "Entidad", "Detalle"]];
    filtrada.forEach(e => filas.push([fmtFechaHora(e.ts), e.usuario, e.rol, e.accion, e.entidad, e.detalle]));
    descargarCSV(`bitacora_${hoyISO()}.csv`, filas);
  };
  const limpiar = () => {
    setDatos(d => ({ ...d, bitacora: [] }));
    setConfirmar(false);
    registrar("Limpió", "Bitácora", "Se vació la bitácora de cambios");
  };

  return (
    <div className="placa">
      <div className="placa-cab" style={{ gap: 10, flexWrap: "wrap" }}>
        <h2>Bitácora de cambios · registros y modificaciones</h2>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span className="kpi-s">{log.length} evento{log.length === 1 ? "" : "s"}</span>
          <button className="btn btn-2 btn-s" onClick={() => setAbierta(a => !a)}>{abierta ? "Ocultar" : "Ver bitácora"}</button>
        </div>
      </div>

      {abierta && (
        <>
          <div className="placa-cue" style={{ display: "flex", gap: 12, alignItems: "flex-end", flexWrap: "wrap", paddingBottom: 0 }}>
            <label className="campo" style={{ margin: 0, minWidth: 160 }}><span>Tipo de acción</span>
              <select value={fAccion} onChange={e => setFAccion(e.target.value)}>
                <option value="">Todas</option>
                {acciones.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </label>
            <label className="campo" style={{ margin: 0, minWidth: 200, flex: "1 1 200px" }}><span>Buscar</span>
              <input placeholder="Usuario, entidad, detalle…" value={busca} onChange={e => setBusca(e.target.value)} />
            </label>
            <button className="btn btn-2 btn-s" onClick={exportar} disabled={!filtrada.length}>Descargar CSV</button>
            {confirmar ? (
              <>
                <button className="btn btn-peligro btn-s" onClick={limpiar}>Sí, limpiar</button>
                <button className="btn btn-2 btn-s" onClick={() => setConfirmar(false)}>Cancelar</button>
              </>
            ) : (
              <button className="btn btn-peligro btn-s" onClick={() => setConfirmar(true)} disabled={!log.length}>Limpiar bitácora</button>
            )}
          </div>

          {!filtrada.length ? (
            <div className="vacio"><p>{log.length ? "Ningún evento coincide con el filtro." : "Todavía no hay eventos registrados. Aparecerán acá los registros y modificaciones."}</p></div>
          ) : (
            <div className="tabla-env">
              <table>
                <thead><tr>
                  <th>Fecha y hora</th><th>Usuario</th><th>Rol</th><th>Acción</th><th>Entidad</th><th>Detalle</th>
                </tr></thead>
                <tbody>
                  {filtrada.slice(0, 300).map(e => (
                    <tr key={e.id}>
                      <td className="n" style={{ whiteSpace: "nowrap" }}>{fmtFechaHora(e.ts)}</td>
                      <td>{e.usuario}</td>
                      <td><span className={"rol-pill" + (e.rol === "admin" ? " admin" : "")}>{e.rol}</span></td>
                      <td style={{ fontWeight: 600 }}>{e.accion}</td>
                      <td>{e.entidad}</td>
                      <td style={{ color: "var(--tinta-2)" }}>{e.detalle}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtrada.length > 300 && <p className="kpi-s" style={{ padding: "10px 14px" }}>Mostrando los 300 más recientes. Descargá el CSV para ver todos ({filtrada.length}).</p>}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   8b. PANTALLA · COSTO POR EMBARQUE
   Suma el costo de todas las horas trabajadas por distintos
   colaboradores registradas bajo un mismo embarque.
   Filtros: cliente, departamento, código de embarque y rango de fechas.
   ════════════════════════════════════════════════════════ */

function Embarques({ datos }) {
  const T = datos.tarifa;
  const bloque = datos.bloqueMin;
  const UM = datos.umbralExtra ?? UMBRAL_EXTRA_DEFECTO;
  const FX = datos.factorExtra ?? FACTOR_EXTRA_DEFECTO;

  // Rango de fechas por defecto: el ciclo recién cerrado (vie→jue).
  const cicloDef = useMemo(() => cicloAuditoria(new Date()), []);
  const [desde, setDesde] = useState(cicloDef.inicio);
  const [hasta, setHasta] = useState(cicloDef.fin);
  const [fCliente, setFCliente] = useState("");
  const [busca, setBusca] = useState("");   // filtra por código de embarque
  // Filtro por departamento (multi-selección). [] = todos.
  const [fDeptos, setFDeptos] = useState([]);
  const toggleDepto = (d) => setFDeptos(p => p.includes(d) ? p.filter(x => x !== d) : [...p, d]);

  // Atajos de rango: último ciclo cerrado, ciclo en curso, mes en curso, todo.
  const rangoCiclo = (off) => { const c = ciclo(new Date(), off); setDesde(c.inicio); setHasta(c.fin); };
  const rangoMes = () => { const h = hoyISO(); setDesde(h.slice(0,8) + "01"); setHasta(h); };
  const rangoTodo = () => {
    if (!datos.turnos.length) return;
    const fechas = datos.turnos.map(t => t.fecha);
    setDesde(fechas.reduce((a,b) => a < b ? a : b));
    setHasta(fechas.reduce((a,b) => a > b ? a : b));
  };

  // Anotar extra diario sobre TODOS los turnos primero (para que el umbral por
  // día/colaborador vea todos sus procesos), y luego filtrar por rango, cliente y departamento.
  const turnosAnot = useMemo(() => anotarExtra(datos.turnos, UM, bloque), [datos.turnos, UM, bloque]);
  const turnosRango = useMemo(() => turnosAnot.filter(t =>
    (!desde || t.fecha >= desde) && (!hasta || t.fecha <= hasta) &&
    turnoTocaCliente(t, fCliente) &&
    (fDeptos.length === 0 || fDeptos.includes(t.departamento))
  ), [turnosAnot, desde, hasta, fCliente, fDeptos]);

  // Costo agregado por embarque (atribuible al cliente), luego filtrado por texto.
  const reporte = useMemo(() => {
    const filas = costoPorEmbarque(turnosRango, T, bloque, UM, FX, fCliente);
    const q = busca.trim().toUpperCase();
    return q ? filas.filter(f => f.codigo.includes(q)) : filas;
  }, [turnosRango, T, bloque, UM, FX, busca, fCliente]);

  const totHoras = reporte.reduce((s, r) => s + r.horas, 0);          // ordinarias + extra
  const totNormales = reporte.reduce((s, r) => s + r.normales, 0);
  const totExtraEmb = reporte.reduce((s, r) => s + r.extra, 0);
  const totCosto = reporte.reduce((s, r) => s + r.costo, 0);
  const maxCosto = Math.max(...reporte.map(r => r.costo), 1);
  // Fila "(sin embarque)": horas del cliente que no están asignadas a un contenedor.
  const filaSin = reporte.find(r => r.sinEmbarque);
  const nEmbReales = reporte.filter(r => !r.sinEmbarque).length;

  const rotuloRango = `${fmtLargo(desde)} → ${fmtLargo(hasta)}`;
  const sufijoDepto = !fDeptos.length ? "" : fDeptos.length <= 2 ? "_" + fDeptos.join("_") : `_${fDeptos.length}_departamentos`;
  const sufijo = (fCliente ? "_" + fCliente : "") + sufijoDepto + `_${desde}_${hasta}`;

  const filasReporte = () => [
    ["Embarque", "Cliente(s)", "Departamento(s)", "Turnos", "Personas", "Horas ordinarias", "Horas extra", "Horas totales", "Costo ₡", "Desde", "Hasta"],
    ...reporte.map(r => [r.codigo, r.clientes.join(" | "), r.departamentos.join(" | "), r.turnos, r.personas,
      r.normales, r.extra, r.horas, r.costo, fmtLargo(r.primera), fmtLargo(r.ultima)]),
    ["TOTAL", "", "", reporte.reduce((s,r)=>s+r.turnos,0), "", Math.round(totNormales*100)/100, Math.round(totExtraEmb*100)/100,
      Math.round(totHoras*100)/100, totCosto, "", ""],
  ];

  // Detalle línea a línea: cada embarque con el turno/colaborador que aportó horas.
  // El costo del turno (con extra) se prorratea entre sus embarques por horas.
  const filasDetalle = () => {
    const out = [["Embarque","Fecha","Cliente","Colaborador","Departamento","Horas embarque","Costo ₡","Entrada","Salida"]];
    const q = busca.trim().toUpperCase();
    turnosRango.slice()
      .sort((a,b) => a.fecha.localeCompare(b.fecha))
      .forEach(t => {
        const at = atribuibleACliente(t, fCliente, T, bloque, UM, FX);
        if (at.horas <= 0 && at.costo <= 0) return;
        const reparto = horasPorEmbarque(t, bloque);
        const horasEmb = reparto.reduce((s, e) => s + e.horas, 0);
        const totHturno = horasTurno(t.entrada, t.salida, t.descansoMin || 0, bloque) || horasEmb || 1;
        reparto.forEach(({ codigo, horas }) => {
          if (q && !codigo.includes(q)) return;
          const frac = totHturno > 0 ? horas / totHturno : 0;
          out.push([codigo, fmtLargo(t.fecha), t.cliente, t.colaborador, t.departamento,
            Math.round(at.horas * frac * 100) / 100, Math.round(at.costo * frac), t.entrada, t.salida]);
        });
        // Parte no asignada a ningún embarque.
        const cubiertas = Math.min(horasEmb, totHturno);
        const fracSin = totHturno > 0 ? Math.max(0, (totHturno - cubiertas) / totHturno) : (reparto.length ? 0 : 1);
        if (fracSin > 0.0001 && (!q || SIN_EMBARQUE.toUpperCase().includes(q))) {
          out.push([SIN_EMBARQUE, fmtLargo(t.fecha), t.cliente, t.colaborador, t.departamento,
            Math.round(at.horas * fracSin * 100) / 100, Math.round(at.costo * fracSin), t.entrada, t.salida]);
        }
      });
    return out;
  };

  const exportarExcel = () => descargarExcel(`costo_embarque${sufijo}`, [
    { nombre: "Por embarque", filas: filasReporte() },
    { nombre: "Detalle", filas: filasDetalle() },
  ]);
  const exportarCSV = () => descargarCSV(`costo_embarque${sufijo}.csv`, filasReporte());

  return (
    <div className="marco">
      {/* ── FILTROS ── */}
      <div className="placa" style={{ marginTop: 14 }}>
        <div className="placa-cab"><h2>Costo por embarque</h2></div>
        <div className="placa-cue">
          <div style={{ display: "flex", gap: 14, alignItems: "flex-end", flexWrap: "wrap" }}>
            <label className="campo" style={{ margin: 0 }}><span>Desde</span>
              <input type="date" className="num-in" value={desde} max={hasta || hoyISO()}
                onChange={e => setDesde(e.target.value)} style={{ width: "auto" }} />
            </label>
            <label className="campo" style={{ margin: 0 }}><span>Hasta</span>
              <input type="date" className="num-in" value={hasta} min={desde} max={hoyISO()}
                onChange={e => setHasta(e.target.value)} style={{ width: "auto" }} />
            </label>
            <label className="campo" style={{ margin: 0, minWidth: 180, flex: "1 1 180px" }}><span>Cliente</span>
              <select value={fCliente} onChange={e => setFCliente(e.target.value)}>
                <option value="">Todos los clientes</option>
                {datos.clientes.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="campo" style={{ margin: 0, minWidth: 180, flex: "1 1 180px" }}><span>Embarque (código)</span>
              <input value={busca} placeholder="Ej. MSCU12345" className="cont-cod"
                onChange={e => setBusca(e.target.value)} />
            </label>
          </div>
          <div className="chips" style={{ marginTop: 12 }}>
            <button className="chip" onClick={() => rangoCiclo(-1)}>Ciclo recién cerrado</button>
            <button className="chip" onClick={() => rangoCiclo(0)}>Ciclo en curso</button>
            <button className="chip" onClick={rangoMes}>Mes en curso</button>
            <button className="chip" onClick={rangoTodo}>Todo el historial</button>
          </div>
          <div className="rot" style={{ marginTop: 14, marginBottom: 8 }}>Filtrar por departamento</div>
          <div className="chips">
            <button className="chip" aria-pressed={fDeptos.length === 0}
              onClick={() => setFDeptos([])}>Todos los departamentos</button>
            {datos.departamentos.map(d => (
              <button key={d} className="chip" aria-pressed={fDeptos.includes(d)}
                onClick={() => toggleDepto(d)}>{d}</button>
            ))}
          </div>
          <p className="kpi-s" style={{ marginTop: 10 }}>
            Suma el costo de todas las horas trabajadas por distintos colaboradores registradas bajo un mismo embarque.
            Cuando un turno no reparte horas entre sus embarques, se dividen en partes iguales. Las horas que no están
            asignadas a ningún contenedor se agrupan en la fila <strong>“{SIN_EMBARQUE}”</strong>, para que el total
            cuadre con el reporte por cliente del Tablero (usando el mismo rango de fechas).
          </p>
        </div>
      </div>

      {/* ── KPIs ── */}
      <div className="rejilla g4" style={{ marginTop: 14 }}>
        <Kpi rot="Embarques en el rango" valor={String(nEmbReales)} sub={rotuloRango} />
        <Kpi rot="Horas ordinarias" valor={hh(totNormales)} sub={`${hh(totExtraEmb)} h extra · ${hh(totHoras)} h en total`} />
        <Kpi rot="Costo total" valor={crc(totCosto)} sub={crcK(totCosto)} />
        <Kpi rot="Sin embarque" valor={filaSin ? hh(filaSin.horas) : "0,00"}
          sub={filaSin ? `${crc(filaSin.costo)} sin asignar a contenedor` : "todo asignado a embarque"}
          color={filaSin ? "var(--aviso-texto)" : "var(--ok)"} />
      </div>

      {/* ── TABLA ── */}
      <div className="placa">
        <div className="placa-cab">
          <h2>Detalle por embarque</h2>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn-2 btn-s" onClick={exportarCSV} disabled={!reporte.length}>Descargar CSV</button>
            <button className="btn btn-senal btn-s" onClick={exportarExcel} disabled={!reporte.length}>Descargar Excel</button>
          </div>
        </div>
        {!reporte.length ? (
          <div className="vacio"><p>No hay embarques registrados en el rango y filtros seleccionados.</p></div>
        ) : (
          <div className="tabla-env">
            <table>
              <thead><tr>
                <th>Embarque</th><th>Cliente(s)</th><th>Departamento(s)</th><th className="n">Turnos</th>
                <th className="n">Personas</th><th className="n">Horas ordinarias</th><th className="n">Horas extra</th><th className="n">Costo</th><th className="n">%</th>
              </tr></thead>
              <tbody>
                {reporte.map(r => (
                  <tr key={r.codigo} style={r.sinEmbarque ? { background: "#FDF6EA" } : undefined}>
                    <td>
                      {r.sinEmbarque
                        ? <span style={{ fontWeight: 600, color: "var(--aviso-texto)" }}>{r.codigo}</span>
                        : <span className="cont-cod" style={{ fontWeight: 600 }}>{r.codigo}</span>}
                      <div className="pista" style={{ marginTop: 5 }}><i style={{ width: `${(r.costo/maxCosto)*100}%`, background: r.sinEmbarque ? "var(--aviso)" : undefined }} /></div>
                    </td>
                    <td style={{ color: "var(--tinta-2)", fontSize: 12.5 }}>{r.clientes.join(", ") || "—"}</td>
                    <td style={{ color: "var(--tinta-2)", fontSize: 12.5 }}>{r.departamentos.join(", ") || "—"}</td>
                    <td className="n">{r.turnos}</td>
                    <td className="n">{r.personas}</td>
                    <td className="n">{hh(r.normales)}</td>
                    <td className="n" style={{ color: r.extra > 0 ? "var(--alerta)" : "var(--tinta-3)" }}>{r.extra > 0 ? hh(r.extra) : "—"}</td>
                    <td className="n" style={{ fontWeight: 600 }}>{crc(r.costo)}</td>
                    <td className="n" style={{ color: "var(--tinta-2)" }}>{pct(r.costo / (totCosto || 1))}</td>
                  </tr>
                ))}
                <tr className="tot">
                  <td>Total</td><td></td><td></td>
                  <td className="n">{reporte.reduce((s,r)=>s+r.turnos,0)}</td>
                  <td className="n"></td>
                  <td className="n">{hh(totNormales)}</td>
                  <td className="n">{hh(totExtraEmb)}</td>
                  <td className="n">{crc(totCosto)}</td>
                  <td className="n">100%</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   8c. PANTALLA · USUARIOS DEL SISTEMA (CRUD, solo admin)
   Lista, edita nombre/estado y cambia el rol. Crear/eliminar
   cuentas de acceso se hace en Supabase → Authentication.
   ════════════════════════════════════════════════════════ */

function Usuarios({ registrar = () => {} }) {
  const [lista, setLista] = useState(null);   // null = cargando
  const [roles, setRoles] = useState([]);
  const [error, setError] = useState("");
  const [busca, setBusca] = useState("");
  const [edit, setEdit] = useState(null);     // { id, nombre, activo, rol }
  const [guardando, setGuardando] = useState(false);
  const api = (typeof window !== "undefined" && window.oloUsuarios) || null;

  const cargar = async () => {
    setError("");
    if (!api) { setError("No se cargó la administración de usuarios (revisá supabase-bridge.js y corré supabse/usuarios.sql)."); setLista([]); return; }
    try {
      const [us, rs] = await Promise.all([api.listar(), api.roles()]);
      setLista(us); setRoles(rs);
    } catch (e) {
      setError((e && e.message) || "No se pudo cargar la lista de usuarios.");
      setLista([]);
    }
  };
  useEffect(() => { cargar(); }, []);

  const abrirEdicion = (u) => setEdit({ id: u.id, nombre: u.nombre || "", activo: !!u.activo, rol: u.rol });
  const guardar = async () => {
    if (!edit || !api) return;
    setGuardando(true); setError("");
    try {
      const orig = lista.find(u => u.id === edit.id) || {};
      await api.actualizar(edit.id, { nombre: edit.nombre.trim(), activo: edit.activo });
      if (edit.rol && edit.rol !== orig.rol) await api.asignarRol(edit.id, edit.rol);
      const cambios = [];
      if ((orig.nombre || "") !== edit.nombre.trim()) cambios.push(`nombre → ${edit.nombre.trim()}`);
      if (!!orig.activo !== edit.activo) cambios.push(edit.activo ? "activado" : "desactivado");
      if (edit.rol !== orig.rol) cambios.push(`rol → ${edit.rol}`);
      registrar("Editó", "Usuario", `${orig.correo || edit.id}: ${cambios.join(", ") || "sin cambios"}`);
      setEdit(null);
      await cargar();
    } catch (e) {
      setError((e && e.message) || "No se pudo guardar. ¿Tenés rol admin?");
    } finally {
      setGuardando(false);
    }
  };

  const filtrada = (lista || []).filter(u => {
    const q = busca.trim().toLowerCase();
    return !q || `${u.nombre} ${u.correo} ${u.rol}`.toLowerCase().includes(q);
  });

  return (
    <div className="marco">
      <div className="placa" style={{ marginTop: 14 }}>
        <div className="placa-cab" style={{ gap: 10, flexWrap: "wrap" }}>
          <h2>Usuarios del sistema</h2>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <input placeholder="Buscar nombre, correo o rol…" value={busca}
              onChange={e => setBusca(e.target.value)} style={{ width: "auto", padding: "7px 10px", fontSize: 14 }} />
            <button className="btn btn-2 btn-s" onClick={cargar}>Actualizar</button>
          </div>
        </div>
        <div className="placa-cue" style={{ paddingBottom: 0 }}>
          <div className="aviso">
            Las cuentas de acceso (correo y contraseña) se crean en <strong>Supabase → Authentication → Users</strong>.
            Acá administrás el <strong>nombre</strong>, el <strong>estado</strong> (activo/inactivo) y el <strong>rol</strong>.
            Un usuario inactivo pierde acceso al sistema.
          </div>
          {error && <div className="aviso rojo" style={{ marginTop: 12 }}>{error}</div>}
        </div>

        {lista === null ? (
          <div className="vacio"><p>Cargando usuarios…</p></div>
        ) : !filtrada.length ? (
          <div className="vacio"><p>{(lista || []).length ? "Ningún usuario coincide con la búsqueda." : "No hay usuarios para mostrar (¿tenés rol admin y corriste supabse/usuarios.sql?)."}</p></div>
        ) : (
          <div className="tabla-env">
            <table>
              <thead><tr>
                <th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th></th>
              </tr></thead>
              <tbody>
                {filtrada.map(u => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600 }}>{u.nombre || <span style={{ color: "var(--tinta-3)" }}>—</span>}</td>
                    <td style={{ color: "var(--tinta-2)" }}>{u.correo}</td>
                    <td><span className={"rol-pill" + (u.rol === "admin" ? " admin" : "")}>{u.rol}</span></td>
                    <td>{u.activo
                      ? <span style={{ color: "var(--ok)" }}>Activo</span>
                      : <span style={{ color: "var(--alerta)" }}>Inactivo</span>}</td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <button className="lig" onClick={() => abrirEdicion(u)}>Editar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {edit && (
        <div className="placa">
          <div className="placa-cab">
            <h2>Editar usuario</h2>
            <button className="lig" onClick={() => setEdit(null)}>Cancelar</button>
          </div>
          <div className="placa-cue">
            <label className="campo"><span>Nombre</span>
              <input value={edit.nombre} onChange={e => setEdit(p => ({ ...p, nombre: e.target.value }))}
                placeholder="Nombre y apellidos" />
            </label>
            <div className="fila">
              <label className="campo"><span>Rol</span>
                <select value={edit.rol} onChange={e => setEdit(p => ({ ...p, rol: e.target.value }))}>
                  {roles.map(r => <option key={r.clave} value={r.clave}>{r.clave}</option>)}
                  {!roles.some(r => r.clave === edit.rol) && <option value={edit.rol}>{edit.rol}</option>}
                </select>
              </label>
              <label className="campo"><span>Estado</span>
                <select value={edit.activo ? "1" : "0"} onChange={e => setEdit(p => ({ ...p, activo: e.target.value === "1" }))}>
                  <option value="1">Activo</option>
                  <option value="0">Inactivo</option>
                </select>
              </label>
            </div>
            <button className="btn btn-senal" onClick={guardar} disabled={guardando} style={{ width: "100%" }}>
              {guardando ? "Guardando…" : "Guardar cambios"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   9. LOGIN (autenticación de Supabase)
   ════════════════════════════════════════════════════════ */

function Login({ onEntrar }) {
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  const entrar = async (e) => {
    e.preventDefault();
    setError("");
    if (!window.oloAuth) { setError("No se cargó la conexión con Supabase."); return; }
    setEnviando(true);
    try {
      await window.oloAuth.entrar(correo.trim(), clave);
      onEntrar();
    } catch (err) {
      const m = (err && err.message) || "";
      setError(/invalid login/i.test(m) ? "Correo o contraseña incorrectos." : (m || "No se pudo iniciar sesión."));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="cedis"><style>{CSS}</style>
      <div className="login-fondo">
        <form className="login-caja" onSubmit={entrar}>
          <div className="login-cab">
            {MARCA.logo && <img src={MARCA.logo} alt="OLO" />}
            <h1>Horas de personal externo</h1>
            <p className="kpi-s" style={{ marginTop: 6 }}>Ingresá con tu cuenta del CEDIS</p>
          </div>
          <div className="login-cue">
            <label className="campo"><span>Correo</span>
              <input type="email" autoComplete="username" value={correo} required
                onChange={e => setCorreo(e.target.value)} placeholder="vos@olo.cr" />
            </label>
            <label className="campo"><span>Contraseña</span>
              <input type="password" autoComplete="current-password" value={clave} required
                onChange={e => setClave(e.target.value)} placeholder="••••••••" />
            </label>
            {error && <div className="aviso rojo login-err">{error}</div>}
            <button className="btn btn-senal" type="submit" disabled={enviando} style={{ width: "100%" }}>
              {enviando ? "Ingresando…" : "Ingresar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   10. APLICACIÓN
   ════════════════════════════════════════════════════════ */

// soloAdmin: solo el rol admin la ve. edita: pantalla que modifica datos (el rol rh, de solo lectura, no la ve).
const PESTANAS = [
  { id: "registro",  rot: "Registrar", edita: true },
  { id: "semana",    rot: "Semana" },
  { id: "embarques", rot: "Embarques" },
  { id: "tablero",   rot: "Tablero" },
  { id: "usuarios",  rot: "Usuarios", soloAdmin: true },
  { id: "ajustes",   rot: "Ajustes", edita: true },
];

export default function App() {
  const [datos, setDatos] = useState(BASE);
  const [cargando, setCargando] = useState(true);
  const [tab, setTab] = useState("registro");
  const [offset, setOffset] = useState(0);           // arranca en el ciclo en curso; se ajusta al cargar datos
  const ajusteOffset = useRef(false);
  const [toast, setToast] = useState(null);
  const primera = useRef(true);

  /* — sesión y rol — */
  const [sesion, setSesion] = useState(undefined);   // undefined = verificando; null = sin sesión
  const [perfil, setPerfil] = useState(null);        // { correo, nombre, rol, es_admin }
  const esAdmin = !!(perfil && perfil.es_admin);
  // Rol "rh": solo lectura. Ve reportes pero no puede crear, editar ni borrar nada.
  const esRH = !!(perfil && perfil.rol === "rh");
  const soloLectura = esRH;

  const cargarPerfil = async () => {
    if (!window.oloAuth) { setSesion(null); return; }
    const s = await window.oloAuth.sesion();
    setSesion(s || null);
    setPerfil(s ? await window.oloAuth.perfil() : null);
  };

  // Verifica sesión al arrancar y escucha cambios (login/logout).
  useEffect(() => {
    cargarPerfil();
    const sub = window.oloAuth ? window.oloAuth.alCambiar(() => cargarPerfil()) : null;
    return () => { try { sub && sub.data && sub.data.subscription.unsubscribe(); } catch {} };
  }, []);

  const salir = async () => {
    if (window.oloAuth) await window.oloAuth.salir();
    setPerfil(null); setSesion(null);
  };

  // Carga los datos solo cuando hay sesión válida.
  useEffect(() => {
    if (!sesion) return;
    let vivo = true;
    (async () => {
      const g = await almacen.leer(K_DATOS);
      if (vivo && g) {
        setDatos({ ...BASE, ...g });
        // Al cargar por primera vez, abrí Semana en el ciclo que contiene el
        // turno MÁS RECIENTE, calculando el offset exacto (sea cual sea el ciclo).
        if (!ajusteOffset.current && Array.isArray(g.turnos) && g.turnos.length) {
          ajusteOffset.current = true;
          const fechaMax = g.turnos.reduce((max, t) => (t.fecha > max ? t.fecha : max), g.turnos[0].fecha);
          // offset = cuántas semanas separan el ciclo del turno del ciclo en curso.
          const inicioCurso = ciclo(new Date(), 0).inicio;
          const inicioTurno = ciclo(aFecha(fechaMax), 0).inicio;
          const dias = Math.round((aFecha(inicioTurno) - aFecha(inicioCurso)) / 86400000);
          const off = Math.round(dias / 7);
          setOffset(Math.min(0, off));   // nunca hacia el futuro
        }
      }
      if (vivo) setCargando(false);
    })();
    return () => { vivo = false; };
  }, [sesion]);

  useEffect(() => {
    if (cargando) return;
    if (primera.current) { primera.current = false; return; }
    if (soloLectura) return;   // rol rh: nunca escribe (ni en la nube ni en el respaldo local)
    (async () => {
      const r = await almacen.escribir(K_DATOS, datos);
      if (r && r.ok === false) {
        avisar("No se pudo guardar en la nube (permisos). Se guardó local. Revisá que tu usuario tenga rol asignado.");
      }
    })();
  }, [datos, cargando]);

  // Si el rol es de solo lectura y cayó en una pantalla que edita, llevalo a Semana.
  useEffect(() => {
    if (!perfil) return;
    const actual = PESTANAS.find(p => p.id === tab);
    if (soloLectura && actual && (actual.edita || actual.soloAdmin)) setTab("semana");
  }, [perfil, tab, soloLectura]);

  const avisar = (m) => { setToast(m); setTimeout(() => setToast(null), 4600); };

  // Mantené el perfil actual accesible dentro de los closures de mutación.
  const perfilRef = useRef(perfil);
  useEffect(() => { perfilRef.current = perfil; }, [perfil]);

  /* — BITÁCORA: agrega una entrada de auditoría al estado — */
  const registrar = (accion, entidad, detalle) => {
    const p = perfilRef.current;
    const entrada = {
      id: "b" + Date.now() + Math.random().toString(36).slice(2, 6),
      ts: new Date().toISOString(),
      usuario: p ? (p.nombre || p.correo || "—") : "—",
      rol: p ? (p.es_admin ? "admin" : "operario") : "—",
      accion, entidad: entidad || "", detalle: detalle || "",
    };
    setDatos(d => ({ ...d, bitacora: [entrada, ...(d.bitacora || [])].slice(0, BITACORA_MAX) }));
  };

  const guardarTurno = (t) => {
    if (soloLectura) return;
    const existe = datos.turnos.some(x => x.id === t.id);
    setDatos(d => ({
      ...d,
      colaboradores: [...new Set([...d.colaboradores, t.colaborador])].sort(),
      clientes: [...new Set([...d.clientes, t.cliente])],
      turnos: d.turnos.some(x => x.id === t.id) ? d.turnos.map(x => x.id === t.id ? t : x) : [...d.turnos, t],
    }));
    const h = horasTurno(t.entrada, t.salida, t.descansoMin, datos.bloqueMin);
    registrar(existe ? "Editó" : "Creó", "Turno",
      `${fmtLargo(t.fecha)} · ${t.colaborador} · ${t.departamento} · ${t.cliente} · ${hh(h)} h`);
  };
  const borrarTurno = (id) => {
    if (soloLectura) return;
    const t = datos.turnos.find(x => x.id === id);
    setDatos(d => ({ ...d, turnos: d.turnos.filter(t => t.id !== id) }));
    avisar("Turno eliminado");
    if (t) registrar("Eliminó", "Turno", `${fmtLargo(t.fecha)} · ${t.colaborador} · ${t.departamento} · ${t.cliente}`);
    else registrar("Eliminó", "Turno", `id ${id}`);
  };
  const setPresupuesto = (mes, monto) => {
    if (soloLectura) return;
    const anterior = datos.presupuestos[mes] || 0;
    setDatos(d => ({ ...d, presupuestos: { ...d.presupuestos, [mes]: monto } }));
    if (anterior !== monto) registrar("Editó", "Presupuesto", `${nombreMes(mes)}: ${crc(anterior)} → ${crc(monto)}`);
  };

  const cicloHoy = ciclo(new Date(), 0);
  const turnosCiclo = datos.turnos.filter(t => enRango(t.fecha, cicloHoy));

  // Verificando sesión
  if (sesion === undefined) return (
    <div className="cedis"><style>{CSS}</style>
      <div className="marco" style={{ paddingTop: 60 }}><div className="vacio"><p>Verificando sesión…</p></div></div>
    </div>
  );

  // Sin sesión → pantalla de login
  if (!sesion) return <Login onEntrar={cargarPerfil} />;

  if (cargando) return (
    <div className="cedis"><style>{CSS}</style>
      <div className="marco" style={{ paddingTop: 60 }}><div className="vacio"><p>Cargando registros…</p></div></div>
    </div>
  );

  const vacio = datos.turnos.length === 0;

  return (
    <div className="cedis">
      <style>{CSS}</style>

      <header className="barra">
        <div className="barra-in">
          {MARCA.logo
            ? <img src={MARCA.logo} alt="OLO" style={{ height: 34, width: "auto", display: "block" }} />
            : <span className="sello">OLO</span>}
          <span className="divisor" aria-hidden="true" />
          <div>
            <div className="rot">Centro de distribución · Costa Rica</div>
            <h1 style={{ marginTop: 4 }}>Horas de personal externo</h1>
          </div>
          <div style={{ marginLeft: "auto", textAlign: "right" }}>
            <div className="rot">Tarifa vigente</div>
            <div className="num" style={{ fontSize: 15, fontWeight: 600, marginTop: 3 }}>₡{miles(datos.tarifa)} / h</div>
          </div>
          <span className="divisor" aria-hidden="true" />
          <div className="usuario-caja">
            <div style={{ textAlign: "right" }}>
              <div className="num" style={{ fontSize: 13, fontWeight: 600 }}>{perfil ? (perfil.nombre || perfil.correo) : ""}</div>
              <span className={"rol-pill" + (esAdmin ? " admin" : "")}>{esAdmin ? "Admin" : esRH ? "RH · solo lectura" : "Operario"}</span>
            </div>
            <button className="btn btn-2 btn-s" onClick={salir} title="Cerrar sesión">Salir</button>
          </div>
        </div>
      </header>

      {(tab === "registro" || tab === "tablero") && (
        <CintaCiclo turnos={turnosCiclo} rango={cicloHoy} tarifa={datos.tarifa}
          umbral={datos.umbralExtra ?? UMBRAL_EXTRA_DEFECTO} factor={datos.factorExtra ?? FACTOR_EXTRA_DEFECTO}
          titulo="Ciclo en curso · viernes a jueves" />
      )}

      {vacio && tab !== "ajustes" && (
        <div className="marco"><div className="placa"><div className="vacio">
          <h2 style={{ marginBottom: 10 }}>Sin registros todavía</h2>
          <p>{soloLectura
            ? "Todavía no hay turnos registrados. Cuando el equipo de operaciones los cargue, vas a verlos acá."
            : <>Registrá el primer turno en esta pestaña{esAdmin ? ", o cargá nueve ciclos de datos de ejemplo para ver cómo se comportan la auditoría semanal y la proyección." : "."}</>}</p>
          {esAdmin && <button className="btn btn-senal btn-s" onClick={() => { setDatos(datosEjemplo()); avisar("Datos de ejemplo cargados"); }}>Cargar datos de ejemplo</button>}
        </div></div></div>
      )}

      {tab === "registro" && !soloLectura && <div className="marco"><Registro datos={datos} guardar={guardarTurno} borrar={borrarTurno} avisar={avisar} /></div>}
      {tab === "semana"    && <Semana datos={datos} offset={offset} setOffset={setOffset} />}
      {tab === "embarques" && <Embarques datos={datos} />}
      {tab === "tablero"   && <Tablero datos={datos} setPresupuesto={setPresupuesto} soloLectura={soloLectura} />}
      {tab === "usuarios"  && esAdmin && <Usuarios registrar={registrar} />}
      {tab === "ajustes"  && !soloLectura && <Ajustes datos={datos} setDatos={setDatos} avisar={avisar} esAdmin={esAdmin} registrar={registrar} />}

      {toast && <div className="toast"><span className="sello">OK</span>{toast}</div>}

      <nav className="nav">
        {PESTANAS.filter(p => (!p.soloAdmin || esAdmin) && !(soloLectura && p.edita)).map(p => (
          <button key={p.id} aria-current={tab === p.id ? "page" : undefined} onClick={() => setTab(p.id)}>{p.rot}</button>
        ))}
      </nav>
    </div>
  );
}
