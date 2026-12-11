<script lang="ts">
  /** Pruebas de carga: el formulario de k6 se lanza, la curva se dibuja y aparece la lectura. */
  import Icon from './Icon.svelte';
  import { LOAD, seg } from './data';

  interface Props {
    t: number;
  }
  let { t }: Props = $props();

  const perfiles = ['Constante', 'Rampa', 'Pico', 'En vivo'];
  let perfil = $state('Rampa');
  let pressed = $state(false);
  const launched = $derived(pressed || t >= 0.18);
  const run = $derived(pressed ? 1 : seg(t, 0.2, 0.8));
  const done = $derived(run >= 0.98);
  const pts = $derived(LOAD.slice(0, Math.max(1, Math.round(run * (LOAD.length - 1)) + 1)));
  const now = $derived(pts[pts.length - 1]);

  // Escalas del gráfico (viewBox 300 x 100).
  const W = 300;
  const H = 100;
  const x = (i: number) => (i / (LOAD.length - 1)) * W;
  const yR = (v: number) => H - 8 - (v / 220) * (H - 16);
  const yP = (v: number) => H - 8 - (Math.min(v, 1600) / 1600) * (H - 16);
  const line = (f: (v: (typeof LOAD)[number]) => number) => pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${f(p).toFixed(1)}`).join(' ');
</script>

<div class="load">
  <section class="card form">
    <p class="c-h"><b>Nueva prueba de carga</b><span class="k6">k6 · dentro de la red del Lab</span></p>
    <div class="grid">
      <label><span>Destino</span><span class="in">Frontend · entrada del Lab</span></label>
      <label><span>Método</span><span class="in">GET</span></label>
      <label class="wide"><span>Ruta</span><span class="in mono">/api/productos</span></label>
      <div class="wide pf">
        <span>Perfil</span>
        <span class="seg">
          {#each perfiles as p}
            <button class:on={perfil === p} onclick={() => (perfil = p)}>{#if perfil === p}<Icon name="check" size={10} />{/if}{p}</button>
          {/each}
        </span>
      </div>
      <label><span>Usuarios</span><span class="in mono">200</span></label>
      <label><span>Duración (s)</span><span class="in mono">60</span></label>
      <label><span>Espera (ms)</span><span class="in mono">1000</span></label>
    </div>
    <button class="go" class:busy={launched && !done} onclick={() => (pressed = true)}>
      {#if launched && !done}<i class="spin"></i>Ejecutando…{:else if done}<Icon name="check" size={12} />Prueba terminada{:else}<Icon name="play" size={11} />Lanzar prueba{/if}
    </button>
  </section>

  <section class="card read">
    <p class="c-h">
      <b>Lectura de la prueba</b>
      <code>GET Frontend:8080/api/productos · {perfil} · {launched ? now.u : 0} usuarios</code>
    </p>
    <div class="chart">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-label="Peticiones por segundo y latencia p95 durante la prueba">
        {#each [0.25, 0.5, 0.75] as g}<line x1="0" x2={W} y1={H * g} y2={H * g} class="grid-l" />{/each}
        <line x1="0" x2={W} y1={yP(800)} y2={yP(800)} class="goal" />
        {#if launched}
          <path d={line((p) => yR(p.rps))} class="rps" />
          <path d={line((p) => yP(p.p95))} class="p95" />
        {/if}
      </svg>
      <span class="lg"><i class="a"></i>peticiones/s <b class="num">{launched ? now.rps : 0}</b></span>
      <span class="lg"><i class="b"></i>p95 <b class="num">{launched ? now.p95 : 0} ms</b></span>
      <span class="lg goal-l">objetivo p95 &lt; 800 ms</span>
    </div>
    {#if done}
      <div class="verdict">
        <span class="deg"><Icon name="warn" size={11} />Se degrada</span>
        <b>Aguanta unos 170 usuarios a la vez (184 peticiones por segundo) cumpliendo el objetivo.</b>
        <small>Con unos 200 usuarios deja de cumplirlo: 1 de cada 20 respuestas tarda 1,8 s o más. Datos de ejemplo.</small>
      </div>
    {/if}
  </section>
</div>

<style>
  .load {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    gap: 10px;
    height: 100%;
    padding: 12px;
    font-size: 11.5px;
  }
  .card {
    display: flex;
    flex-direction: column;
    min-height: 0;
    border-radius: 10px;
    background: #0f171e;
    box-shadow: inset 0 0 0 1px rgb(120 170 160 / 0.12);
    overflow: hidden;
  }
  .c-h {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 4px 10px;
    margin: 0;
    padding: 9px 12px;
    border-bottom: 1px solid rgb(120 170 160 / 0.1);
  }
  .c-h b {
    font-weight: 600;
    font-size: 12.5px;
  }
  .k6,
  .c-h code {
    color: #7d8b94;
    font-size: 10px;
    font-family: var(--mono);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    padding: 10px 12px;
  }
  .wide {
    grid-column: span 3;
  }
  .grid label:nth-child(1) {
    grid-column: span 2;
  }
  label,
  .pf {
    display: grid;
    gap: 4px;
    color: #9fb0b8;
    font-size: 10.5px;
  }
  .in {
    padding: 6px 8px;
    border-radius: 6px;
    background: #0b1218;
    box-shadow: inset 0 0 0 1px rgb(120 170 160 / 0.14);
    color: #e6edf0;
    font-size: 11px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .mono {
    font-family: var(--mono);
  }
  .seg {
    display: flex;
    gap: 2px;
    padding: 2px;
    border-radius: 7px;
    background: #0b1218;
    box-shadow: inset 0 0 0 1px rgb(120 170 160 / 0.14);
  }
  .seg button {
    flex: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 4px 6px;
    border: 0;
    border-radius: 5px;
    background: transparent;
    color: #9fb0b8;
    font: inherit;
    font-size: 10.5px;
    cursor: pointer;
  }
  .seg button.on {
    background: #12302a;
    color: #75f2c0;
  }
  .go {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    align-self: flex-start;
    margin: auto 12px 12px;
    padding: 7px 14px;
    border: 0;
    border-radius: 7px;
    background: #4fdea7;
    color: #06140f;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
    transition:
      background 0.3s,
      color 0.3s;
  }
  .go.busy {
    background: #12302a;
    color: #75f2c0;
  }
  .spin {
    width: 11px;
    height: 11px;
    border-radius: 50%;
    border: 1.5px solid rgb(117 242 192 / 0.25);
    border-top-color: #75f2c0;
    animation: spin 0.9s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  .chart {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    padding: 10px 12px;
  }
  svg {
    width: 100%;
    height: 110px;
    overflow: visible;
  }
  .grid-l {
    stroke: rgb(120 170 160 / 0.1);
  }
  .goal {
    stroke: #f5b454;
    stroke-dasharray: 3 3;
    opacity: 0.7;
  }
  .rps,
  .p95 {
    fill: none;
    stroke-width: 1.8;
    vector-effect: non-scaling-stroke;
    stroke-linejoin: round;
  }
  .rps {
    stroke: #4fdea7;
  }
  .p95 {
    stroke: #8fd3ff;
  }
  .lg {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: #9fb0b8;
    font-size: 10.5px;
  }
  .lg i {
    width: 10px;
    height: 2px;
  }
  .lg .a {
    background: #4fdea7;
  }
  .lg .b {
    background: #8fd3ff;
  }
  .lg b {
    color: #e6edf0;
    font-weight: 500;
  }
  .goal-l {
    color: #f5b454;
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  .verdict {
    display: grid;
    gap: 4px;
    margin: 0 12px 12px;
    padding: 10px 12px;
    border-radius: 8px;
    background: #111c22;
    box-shadow: inset 0 0 0 1px rgb(245 180 84 / 0.25);
    animation: in 0.5s var(--ease-out);
  }
  .deg {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    justify-self: start;
    padding: 2px 7px;
    border-radius: 5px;
    background: rgb(245 180 84 / 0.12);
    color: #f5b454;
    font-size: 10px;
  }
  .verdict b {
    font-size: 12px;
    font-weight: 600;
  }
  .verdict small {
    color: #9fb0b8;
    font-size: 10.5px;
  }
  @keyframes in {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
  }
  @container rs (max-width: 720px) {
    .load {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto minmax(0, 1fr);
    }
    .grid label:nth-child(n + 5) {
      display: none;
    }
    .pf {
      display: none;
    }
    .go {
      margin-top: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .spin,
    .verdict {
      animation: none;
    }
  }
</style>
