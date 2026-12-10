<script lang="ts">
  /**
   * Pantalla 3: mini tablero inspirado en la página «Indicadores y escenarios» del Power BI.
   * Las series son un índice de ejemplo (0–100), no cifras oficiales. La regresión sí se calcula
   * sobre esa serie, igual que el proyecto: año como variable explicativa y tres años proyectados.
   */
  import { Tween } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';
  import { span } from '../../../lib/progress.svelte';

  let { t }: { t: number } = $props();

  const Y0 = 2014;
  const N = 11; // 2014–2024
  const H = 3; // años proyectados
  const indicadores = [
    { id: 'inflacion', nombre: 'Inflación', fuente: 'Banco Mundial · FP.CPI.TOTL.ZG', serie: [52, 47, 44, 46, 45, 41, 30, 44, 62, 55, 49] },
    { id: 'desempleo', nombre: 'Desempleo', fuente: 'Banco Mundial · SL.UEM.TOTL.ZS', serie: [38, 40, 44, 46, 48, 52, 86, 72, 60, 56, 54] },
    { id: 'pib', nombre: 'PIB', fuente: 'Banco Mundial · NY.GDP.MKTP.KD.ZG', serie: [70, 68, 64, 62, 58, 54, 14, 74, 66, 60, 57] },
    { id: 'ipc', nombre: 'IPC', fuente: 'INEC · base 2013=100', serie: [40, 42, 43, 45, 47, 48, 46, 50, 57, 61, 63] },
  ];
  // Régimen por año (K-Means en el proyecto). Aquí sale de la serie de desempleo de ejemplo.
  const regimen = indicadores[1].serie.map((v) => (v < 45 ? 0 : v < 60 ? 1 : 2));
  const regimenes = ['Bajo', 'Moderado', 'Alto'];

  let sel = $state(0);
  const ind = $derived(indicadores[sel]);
  const vals = Tween.of(() => indicadores[sel].serie, { duration: 650, easing: cubicOut });

  // Mínimos cuadrados con el año como única variable.
  const ajuste = $derived.by(() => {
    const ys = vals.current;
    const mx = (N - 1) / 2;
    const my = ys.reduce((s, v) => s + v, 0) / N;
    let sxy = 0;
    let sxx = 0;
    ys.forEach((y, x) => {
      sxy += (x - mx) * (y - my);
      sxx += (x - mx) ** 2;
    });
    const m = sxy / sxx;
    const b = my - m * mx;
    const f = (x: number) => b + m * x;
    const ssr = ys.reduce((s, y, x) => s + (y - f(x)) ** 2, 0);
    const sst = ys.reduce((s, y) => s + (y - my) ** 2, 0);
    return { f, r2: 1 - ssr / sst };
  });

  // Geometría del gráfico de línea (viewBox 0..100 en ambos ejes).
  const LO = 0;
  const HI = 90;
  const xAt = (i: number) => (i / (N + H - 1)) * 100;
  const yAt = (v: number) => 100 - ((v - LO) / (HI - LO)) * 100;
  // El SVG usa píxeles reales para que el trazo con pathLength se dibuje bien.
  let pw = $state(100);
  let ph = $state(100);
  const px = (i: number) => ((xAt(i) * pw) / 100).toFixed(1);
  const py = (v: number) => ((yAt(v) * ph) / 100).toFixed(1);
  const linea = $derived(vals.current.map((v, i) => `${i ? 'L' : 'M'}${px(i)} ${py(v)}`).join(' '));
  const proy = $derived(
    [N - 1, ...Array.from({ length: H }, (_, k) => N + k)]
      .map((i, k) => `${k ? 'L' : 'M'}${px(i)} ${py(ajuste.f(i))}`)
      .join(' '),
  );
  const fit = $derived(`M0 ${py(ajuste.f(0))} L${px(N - 1)} ${py(ajuste.f(N - 1))}`);

  const dibujo = $derived(span(t, 0.05, 0.5));
  const extra = $derived(span(t, 0.45, 0.65));
  const crece = $derived(span(t, 0.25, 0.7));
  const cuenta = $derived(span(t, 0.1, 0.55));

  const ultimo = $derived(vals.current[N - 1]);
  const delta = $derived(vals.current[N - 1] - vals.current[N - 2]);
  const p2027 = $derived(ajuste.f(N + H - 1));

  const nf1 = new Intl.NumberFormat('es-PA', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const nf2 = new Intl.NumberFormat('es-PA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const signo = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '') + nf1.format(Math.abs(v));

  // Hover del gráfico de línea.
  let hover = $state<number | null>(null);
  let plot = $state<HTMLDivElement>();
  function mover(e: PointerEvent) {
    if (!plot) return;
    const r = plot.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left) / r.width) * (N + H - 1));
    hover = Math.max(0, Math.min(N + H - 1, i));
  }
  const punto = $derived(
    hover === null
      ? null
      : hover < N
        ? { i: hover, v: vals.current[hover], tipo: 'Real', aj: ajuste.f(hover) }
        : { i: hover, v: ajuste.f(hover), tipo: 'Proyectado', aj: null },
  );

  // Variación anual (barras divergentes).
  const variaciones = $derived(vals.current.slice(1).map((v, i) => v - vals.current[i]));
  const vmax = $derived(Math.max(8, ...variaciones.map(Math.abs)));
  let barra = $state<number | null>(null);
  let celda = $state<number | null>(null);
</script>

<div class="scr">
  <header class="head">
    <div class="ttl">
      <h4>Indicadores y escenarios</h4>
      <p class="sub">{ind.fuente}</p>
    </div>
    <div class="seg" role="group" aria-label="Indicador">
      {#each indicadores as it, i}
        <button class:on={sel === i} aria-pressed={sel === i} onclick={() => (sel = i)}>{it.nombre}</button>
      {/each}
    </div>
  </header>

  <div class="kpis">
    <div class="kpi">
      <span class="kl">Valor 2024</span>
      <span class="kv num">{nf1.format(ultimo * cuenta)}</span>
    </div>
    <div class="kpi">
      <span class="kl">Variación anual</span>
      <span class="kv num" class:up={delta > 0} class:down={delta < 0}>{signo(delta * cuenta)}</span>
    </div>
    <div class="kpi">
      <span class="kl">Proyección 2027</span>
      <span class="kv num">{nf1.format(p2027 * cuenta)}<small>R² {nf2.format(Math.max(0, ajuste.r2))}</small></span>
    </div>
  </div>

  <div class="viz">
    <section class="card line">
      <div class="ch">
        <p class="ct">{ind.nombre} · índice de ejemplo</p>
        <p class="lg">
          <span class="sw real"></span>Real <span class="sw aj"></span>Ajustado <span class="sw pr"></span>Proyectado
        </p>
      </div>
      <div
        class="plot"
        bind:this={plot}
        bind:clientWidth={pw}
        bind:clientHeight={ph}
        onpointermove={mover}
        onpointerleave={() => (hover = null)}
        role="img"
        aria-label={`Serie de ejemplo de ${ind.nombre} de 2014 a 2024 con proyección a 2027`}
      >
        <div class="grid" aria-hidden="true">
          {#each [75, 50, 25] as g}
            <span style={`top:${yAt(g)}%`}><i>{g}</i></span>
          {/each}
        </div>
        <span class="fut" style={`left:${xAt(N - 1)}%`} aria-hidden="true"></span>
        <svg viewBox={`0 0 ${pw} ${ph}`} aria-hidden="true">
          <path class="fit" d={fit} style={`opacity:${extra * 0.9}`} />
          <path class="pr" d={proy} style={`opacity:${extra}`} />
          <path class="real" d={linea} pathLength="1" style={`stroke-dashoffset:${1 - dibujo}`} />
          {#if punto}
            <line x1={px(punto.i)} x2={px(punto.i)} y1="0" y2={ph} />
          {/if}
        </svg>
        {#if punto}
          <span class="pt" class:proj={punto.tipo === 'Proyectado'} style={`left:${xAt(punto.i)}%;top:${yAt(punto.v)}%`}></span>
          <div class="tip" class:left={punto.i > 8} style={`left:${xAt(punto.i)}%`}>
            <b>{Y0 + punto.i}</b>
            <span>{punto.tipo} <em class="num">{nf1.format(punto.v)}</em></span>
            {#if punto.aj !== null}<span>Ajustado <em class="num">{nf1.format(punto.aj)}</em></span>{/if}
          </div>
        {/if}
      </div>
      <div class="xs" aria-hidden="true">
        <span>2014</span><span>2019</span><span>2024</span><span>2027</span>
      </div>
    </section>

    <div class="side">
      <section class="card">
        <div class="ch">
          <p class="ct">Variación anual</p>
          <p class="lg num">
            {#if barra !== null}{Y0 + barra + 1} · {signo(variaciones[barra])}{:else}2015–2024{/if}
          </p>
        </div>
        <div class="bars" role="img" aria-label="Variación anual de la serie de ejemplo">
          {#each variaciones as v, i}
            <button
              class="b"
              class:neg={v < 0}
              class:on={barra === i}
              onpointerenter={() => (barra = i)}
              onpointerleave={() => (barra = null)}
              onfocus={() => (barra = i)}
              onblur={() => (barra = null)}
              aria-label={`${Y0 + i + 1}: ${signo(v)}`}
            >
              <i style={`height:${(Math.abs(v) / vmax) * 50 * crece}%`}></i>
            </button>
          {/each}
        </div>
      </section>

      <section class="card">
        <div class="ch">
          <p class="ct">Régimen · K-Means</p>
          <p class="lg num">
            {#if celda !== null}{Y0 + celda} · {regimenes[regimen[celda]]}{:else}desempleo{/if}
          </p>
        </div>
        <div class="cells">
          {#each regimen as r, i}
            <button
              class="c"
              data-r={r}
              style={`--d:${span(t, 0.35 + i * 0.03, 0.45 + i * 0.03)}`}
              onpointerenter={() => (celda = i)}
              onpointerleave={() => (celda = null)}
              onfocus={() => (celda = i)}
              onblur={() => (celda = null)}
              aria-label={`${Y0 + i}: ${regimenes[r]} desempleo`}
            ></button>
          {/each}
        </div>
        <p class="lg cl">
          {#each regimenes as nm, r}<span class="li"><span class="sq" data-r={r}></span>{nm}</span>{/each}
        </p>
      </section>
    </div>
  </div>
</div>

<style>
  .scr {
    container-type: inline-size;
    height: 100%;
    display: grid;
    grid-template-rows: auto auto minmax(0, 1fr);
    gap: 12px;
    padding: 14px 18px 16px;
    box-sizing: border-box;
  }
  h4 {
    margin: 0;
    font-size: 15px;
    font-weight: 500;
    letter-spacing: -0.01em;
  }
  .sub {
    margin: 2px 0 0;
    font-family: var(--mono);
    font-size: 10.5px;
    color: var(--mut);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  button {
    font: inherit;
    color: inherit;
    border: 0;
    background: none;
    cursor: pointer;
  }
  button:focus-visible {
    outline: 2px solid var(--ice);
    outline-offset: 2px;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .ttl {
    min-width: 0;
  }
  .seg {
    display: flex;
    padding: 3px;
    border-radius: 9px;
    background: #15181c;
    flex: none;
  }
  .seg button {
    padding: 5px 10px;
    border-radius: 6px;
    font-size: 12px;
    color: var(--mut);
    transition:
      background 0.25s,
      color 0.25s;
  }
  .seg button:hover {
    color: var(--ink);
  }
  .seg button.on {
    background: #232830;
    color: var(--ink);
  }

  .kpis {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }
  .kpi {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 9px 12px;
    border-radius: 10px;
    background: #15181c;
    min-width: 0;
  }
  .kl {
    font-size: 11px;
    color: var(--mut);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .kv {
    display: flex;
    align-items: baseline;
    gap: 8px;
    font-size: 22px;
    letter-spacing: -0.02em;
    line-height: 1.1;
  }
  .kv small {
    font-family: var(--mono);
    font-size: 10.5px;
    letter-spacing: 0;
    color: var(--mut);
  }
  .kv.up {
    color: var(--ice);
  }
  .kv.down {
    color: var(--warm);
  }

  .viz {
    display: grid;
    grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
    gap: 8px;
    min-height: 0;
  }
  .card {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px 12px;
    border-radius: 10px;
    background: #121418;
    min-height: 0;
    min-width: 0;
  }
  .ch {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
  }
  .ct {
    margin: 0;
    font-size: 12px;
    color: var(--ink-2);
    white-space: nowrap;
  }
  .lg {
    margin: 0;
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    color: var(--mut);
    white-space: nowrap;
  }
  .sw {
    display: inline-block;
    width: 12px;
    height: 0;
    border-top: 2px solid var(--ice);
    margin-left: 4px;
  }
  .sw.aj {
    border-top: 1px dashed var(--mut);
  }
  .sw.pr {
    border-top: 2px dashed var(--ice);
    opacity: 0.6;
  }

  .plot {
    position: relative;
    flex: 1;
    min-height: 0;
    margin: 6px 4px 0 22px;
    cursor: crosshair;
  }
  .grid span {
    position: absolute;
    left: 0;
    right: 0;
    border-top: 1px solid rgb(236 235 230 / 0.06);
  }
  .grid i {
    position: absolute;
    right: calc(100% + 6px);
    top: -7px;
    font-style: normal;
    font-family: var(--mono);
    font-size: 9.5px;
    color: var(--mut);
  }
  .fut {
    position: absolute;
    top: 0;
    bottom: 0;
    right: 0;
    background: repeating-linear-gradient(135deg, rgb(255 255 255 / 0.025) 0 6px, transparent 6px 12px);
    border-left: 1px dashed rgb(236 235 230 / 0.12);
  }
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
  }
  path {
    fill: none;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  path.real {
    stroke: var(--ice);
    stroke-width: 2;
    stroke-dasharray: 1;
  }
  path.fit {
    stroke: var(--mut);
    stroke-width: 1;
    stroke-dasharray: 3 4;
  }
  path.pr {
    stroke: var(--ice);
    stroke-width: 2;
    stroke-dasharray: 5 5;
    opacity: 0.6;
  }
  svg line {
    stroke: rgb(236 235 230 / 0.25);
  }
  .pt {
    position: absolute;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #0f1114;
    border: 2px solid var(--ice);
    transform: translate(-50%, -50%);
    pointer-events: none;
  }
  .tip {
    position: absolute;
    top: 4px;
    margin-left: 10px;
    display: flex;
    flex-direction: column;
    gap: 1px;
    padding: 6px 9px;
    border-radius: 7px;
    background: #20242b;
    box-shadow: 0 8px 20px -8px rgb(0 0 0 / 0.6);
    font-size: 11px;
    color: var(--mut);
    white-space: nowrap;
    pointer-events: none;
  }
  .tip.left {
    transform: translateX(calc(-100% - 20px));
  }
  .tip b {
    color: var(--ink);
    font-weight: 500;
  }
  .tip em {
    font-style: normal;
    color: var(--ink);
    margin-left: 4px;
  }
  .xs {
    position: relative;
    height: 12px;
    margin: 0 4px 0 22px;
    font-family: var(--mono);
    font-size: 9.5px;
    color: var(--mut);
  }
  .xs span {
    position: absolute;
    transform: translateX(-50%);
  }
  .xs span:nth-child(1) {
    left: 0;
    transform: none;
  }
  .xs span:nth-child(2) {
    left: calc(5 / 13 * 100%);
  }
  .xs span:nth-child(3) {
    left: calc(10 / 13 * 100%);
  }
  .xs span:nth-child(4) {
    right: 0;
    transform: none;
  }

  .side {
    display: grid;
    grid-template-rows: minmax(0, 1.4fr) auto;
    gap: 8px;
    min-height: 0;
  }
  .bars {
    position: relative;
    flex: 1;
    min-height: 60px;
    display: grid;
    grid-template-columns: repeat(10, 1fr);
    gap: 3px;
  }
  .bars::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    top: 50%;
    border-top: 1px solid rgb(236 235 230 / 0.12);
    pointer-events: none;
  }
  .b {
    position: relative;
    height: 100%;
    padding: 0;
    border-radius: 3px;
  }
  .b:hover,
  .b.on {
    background: rgb(255 255 255 / 0.04);
  }
  .b i {
    position: absolute;
    left: 18%;
    right: 18%;
    bottom: 50%;
    border-radius: 3px 3px 0 0;
    background: var(--ice);
    transition: height 0.6s var(--ease-out);
  }
  .b.neg i {
    bottom: auto;
    top: 50%;
    border-radius: 0 0 3px 3px;
    background: var(--warm);
  }
  .cells {
    display: grid;
    grid-template-columns: repeat(11, 1fr);
    gap: 3px;
  }
  .c {
    aspect-ratio: 1;
    max-height: 26px;
    padding: 0;
    border-radius: 4px;
    opacity: var(--d);
    transform: scale(calc(0.6 + var(--d) * 0.4));
    transition: outline-color 0.2s;
  }
  .c:hover {
    outline: 1px solid var(--ink);
    outline-offset: 1px;
  }
  [data-r='0'] {
    background: #24425e;
  }
  [data-r='1'] {
    background: #3e7bff;
  }
  [data-r='2'] {
    background: #8fd3ff;
  }
  .cl {
    gap: 4px 10px;
  }
  .li {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .sq {
    width: 8px;
    height: 8px;
    border-radius: 2px;
  }

  @container (max-width: 700px) {
    .line .ch {
      flex-direction: column;
      align-items: flex-start;
      gap: 3px;
    }
    .kv {
      font-size: 19px;
    }
    .seg button {
      padding: 5px 8px;
    }
  }

  @media (max-width: 640px) {
    .scr {
      padding: 12px;
      gap: 9px;
    }
    .head {
      flex-direction: column;
      align-items: stretch;
      gap: 8px;
    }
    .seg button {
      flex: 1;
      padding: 5px 4px;
    }
    .kpi {
      padding: 7px 9px;
    }
    .kl {
      font-size: 10px;
    }
    .kv {
      font-size: 17px;
      flex-direction: column;
      align-items: flex-start;
      gap: 0;
    }
    .viz {
      grid-template-columns: 1fr;
      grid-template-rows: minmax(0, 1.3fr) minmax(0, 1fr);
    }
    .side {
      grid-template-columns: 1fr 1fr;
      grid-template-rows: 1fr;
    }
    .ch {
      flex-direction: column;
      gap: 0;
    }
    .lg.cl {
      flex-wrap: wrap;
    }
    .card .lg {
      font-size: 10px;
    }
    .cells {
      grid-template-columns: repeat(6, 1fr);
    }
  }
</style>
