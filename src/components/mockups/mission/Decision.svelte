<script lang="ts">
  import { fly, fade } from 'svelte/transition';
  import { span } from '../../../lib/progress.svelte';
  import { files, totals, type Verdict } from './data';

  interface Props {
    local: number;
    verdict: Verdict;
    /** La segunda vuelta sigue en marcha. */
    busy: boolean;
    returns: number;
    reduce: boolean;
    onapprove: () => void;
    onreturn: () => void;
    ondiscard: () => void;
    onreset: () => void;
    onwatch: () => void;
    onboard: () => void;
  }
  let { local, verdict, busy, returns, reduce, onapprove, onreturn, ondiscard, onreset, onwatch, onboard }: Props =
    $props();

  const pending = $derived(verdict === null || (verdict === 'devuelta' && !busy));
  const tests = $derived(Math.round(24 * span(local, 0.05, 0.45)));
  const draw = $derived(span(local, 0.1, 0.6));
  const d = (ms: number) => (reduce ? 0 : ms);

  const pill = $derived(
    pending
      ? { t: 'Esperando tu decisión', c: 'wait' }
      : verdict === 'aprobada'
        ? { t: 'Fusionada en main', c: 'ok' }
        : verdict === 'descartada'
          ? { t: 'Descartada', c: 'off' }
          : { t: 'Devuelta · en curso', c: 'warn' },
  );
</script>

<div class="dec" class:approved={verdict === 'aprobada'} class:discarded={verdict === 'descartada'}>
  <header class="head">
    <div class="ttl">
      <span class="id">T-14 · Decisión</span>
      <h4>Agregar filtro por categoría</h4>
    </div>
    <span class={`pill ${pill.c}`}><i></i>{pill.t}</span>
  </header>

  <dl class="stats">
    <div>
      <dt>Pruebas</dt>
      <dd><b>{tests}/24</b><span class="bar"><i style={`--w:${tests / 24}`}></i></span></dd>
    </div>
    <div>
      <dt>Observaciones</dt>
      <dd><b>{local > 0.3 ? 2 : 0}/2</b> resueltas</dd>
    </div>
    <div>
      <dt>Cambios</dt>
      <dd><b><span class="plus">+{totals.add}</span> <span class="minus">−{totals.del}</span></b> {files.length} archivos</dd>
    </div>
    <div>
      <dt>Devoluciones</dt>
      <dd><b>{1 + returns}</b> {returns ? `1 de pruebas · ${returns} tuya${returns > 1 ? 's' : ''}` : 'de pruebas'}</dd>
    </div>
  </dl>

  <div class="graph">
    <div class="wt">
      <code class:gone={verdict === 'descartada' || verdict === 'aprobada'}>.worktrees/tarea-14</code>
      <span>
        {verdict === 'aprobada'
          ? 'fusionado y eliminado'
          : verdict === 'descartada'
            ? 'eliminado, main sin cambios'
            : 'worktree aislado · main intacto'}
      </span>
    </div>
    <div class="gw">
    <svg viewBox="0 0 360 104" role="img" aria-label="Gráfica de ramas">
      <text x="10" y="20" class="lbl">main</text>
      <path d="M10 32 H266" class="main" />
      <path d="M266 32 H350" class="main ext" pathLength="1" />
      <circle cx="34" cy="32" r="4" class="c main-c" />
      <circle cx="70" cy="32" r="4" class="c main-c" />

      <path
        d="M70 32 C92 32 92 78 114 78 H222"
        class="branch"
        pathLength="1"
        style={`stroke-dashoffset:${1 - draw}`}
      />
      {#each [130, 170, 210] as x, i}
        <circle cx={x} cy="78" r="4" class="c br-c" style={`opacity:${draw > (x - 70) / 160 ? 1 : 0}`} />
        <text x={x} y="98" class="lbl sm" text-anchor="middle" style={`opacity:${draw > (x - 70) / 160 ? 1 : 0}`}
          >{['filtro', 'corrige', 'revisión'][i]}</text
        >
      {/each}
      <text x="116" y="66" class="lbl br" style={`opacity:${draw}`}>tarea/14-filtro-categoria</text>

      <path d="M222 78 C244 78 244 32 266 32" class="hint" />
      <path d="M222 78 C244 78 244 32 266 32" class="merge" pathLength="1" />
      <g class="node">
        <circle cx="266" cy="32" r="7" class="ring" />
        <circle cx="266" cy="32" r="3" class="dot" />
      </g>
      <text x="274" y="20" class="lbl merge-l">7c1e4a2 · merge</text>
      <g class="x" aria-hidden="true">
        <path d="M228 72 l12 12 M240 72 l-12 12" />
      </g>
    </svg>
    </div>

    {#if verdict === 'descartada'}
      <ol class="term" aria-label="Limpieza del worktree">
        {#each ['git worktree remove .worktrees/tarea-14', 'git branch -D tarea/14-filtro-categoria', 'main sin cambios · nada que revertir'] as line, i}
          <li in:fly={{ y: 6, duration: d(260), delay: d(140 * i) }}>{i < 2 ? '$ ' : '✓ '}{line}</li>
        {/each}
      </ol>
    {/if}
  </div>

  <div class="actions">
    {#if pending}
      <div class="btns" in:fade={{ duration: d(200) }}>
        <button class="primary" class:nudge={local > 0.7} onclick={onapprove}>Aprobar y fusionar</button>
        <button onclick={onreturn}>Devolver</button>
        <button class="danger" onclick={ondiscard}>Descartar</button>
      </div>
      <span class="kbd">Nada llega a main sin tu aprobación.</span>
    {:else}
      <p class="msg" in:fly={{ y: 6, duration: d(260) }}>
        {#if verdict === 'aprobada'}
          Fusionada en main. T-14 pasa a <b>Listo</b>.
        {:else if verdict === 'descartada'}
          Descartada. Su worktree se eliminó.
        {:else}
          El programador aplica tu comentario.
        {/if}
      </p>
      <div class="btns">
        {#if verdict === 'devuelta'}
          <button onclick={onwatch}>Ver en vivo</button>
        {:else}
          <button onclick={onboard}>Ver tablero</button>
        {/if}
        <button class="ghost" onclick={onreset}>↺ Reintentar</button>
      </div>
    {/if}
  </div>
</div>

<style>
  .dec {
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: 14px 16px 12px;
    gap: 10px;
  }
  .head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
  }
  .ttl {
    min-width: 0;
  }
  .id {
    font-family: var(--mono);
    font-size: 10.5px;
    color: var(--mut);
  }
  h4 {
    margin: 1px 0 0;
    font-size: 15px;
    font-weight: 500;
    letter-spacing: -0.01em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .pill {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 9px;
    border-radius: 999px;
    font-size: 10.5px;
    white-space: nowrap;
    background: rgb(143 211 255 / 0.08);
    color: var(--ice);
    transition:
      background 0.3s,
      color 0.3s;
  }
  .pill i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
  }
  .pill.wait i {
    animation: blink 1.4s ease-in-out infinite;
  }
  .pill.ok {
    background: rgb(127 220 174 / 0.1);
    color: #9fe3c4;
  }
  .pill.warn {
    background: rgb(255 122 69 / 0.1);
    color: var(--warm);
  }
  .pill.off {
    background: rgb(236 235 230 / 0.06);
    color: var(--mut);
  }

  .stats {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
    margin: 0;
  }
  .stats > div {
    padding: 8px 10px;
    border-radius: 8px;
    background: #14171b;
  }
  dt {
    font-size: 10px;
    color: var(--mut);
  }
  dd {
    margin: 2px 0 0;
    font-size: 10.5px;
    color: var(--mut);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  dd b {
    display: block;
    font-size: 16px;
    font-weight: 500;
    color: var(--ink);
    letter-spacing: -0.01em;
  }
  .bar {
    display: block;
    height: 3px;
    margin-top: 5px;
    border-radius: 2px;
    background: #23272d;
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    width: 100%;
    background: #4fbf8a;
    transform-origin: left;
    transform: scaleX(var(--w));
  }
  .plus {
    color: #7fdcae;
  }
  .minus {
    color: #ff8f73;
  }

  .graph {
    position: relative;
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    border-radius: 8px;
    background: #0c0e11;
    padding: 8px 12px;
    overflow: hidden;
  }
  .wt {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 10.5px;
    color: var(--mut);
  }
  .wt code {
    font-family: var(--mono);
    font-size: 10px;
    color: var(--ice);
    background: rgb(143 211 255 / 0.08);
    padding: 2px 7px;
    border-radius: 5px;
    transition:
      color 0.3s,
      background 0.3s;
  }
  .wt code.gone {
    color: var(--mut);
    background: rgb(236 235 230 / 0.05);
    text-decoration: line-through;
  }
  .gw {
    position: relative;
    flex: 1;
    min-height: 0;
  }
  svg {
    position: absolute;
    inset: 0;
    margin: auto;
    width: 100%;
    max-width: 440px;
    height: 100%;
    overflow: visible;
  }
  svg path {
    fill: none;
    stroke-width: 2;
    stroke-linecap: round;
  }
  .lbl {
    font-family: var(--mono);
    font-size: 9px;
    fill: var(--mut);
  }
  .lbl.sm {
    font-size: 8px;
  }
  .lbl.br {
    fill: var(--ice);
    transition: fill 0.4s;
  }
  .main {
    stroke: #6b7078;
  }
  .ext,
  .merge {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    transition: stroke-dashoffset 0.7s var(--ease-out);
  }
  .ext {
    transition-delay: 0.55s;
  }
  .ext,
  .merge,
  .branch {
    stroke-linecap: butt;
  }
  .ext,
  .merge {
    opacity: 0;
  }
  .approved .ext,
  .approved .merge {
    opacity: 1;
  }
  .branch {
    stroke: var(--ice);
    stroke-dasharray: 1;
    transition:
      stroke 0.4s,
      opacity 0.4s;
  }
  .hint {
    stroke: rgb(143 211 255 / 0.35);
    stroke-dasharray: 3 4;
    stroke-width: 1.5;
    transition: opacity 0.3s;
  }
  .merge {
    stroke: var(--ice);
  }
  .c {
    stroke-width: 2;
    transition:
      opacity 0.3s,
      fill 0.4s,
      stroke 0.4s;
  }
  .main-c {
    fill: #0c0e11;
    stroke: #6b7078;
  }
  .br-c {
    fill: #0c0e11;
    stroke: var(--ice);
  }
  .node {
    transform-box: fill-box;
    transform-origin: center;
    transform: scale(0);
    transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 0.45s;
  }
  .ring {
    fill: #0c0e11;
    stroke: var(--ice);
    stroke-width: 2;
  }
  .dot {
    fill: var(--ice);
  }
  .merge-l {
    fill: var(--ice);
    opacity: 0;
    transition: opacity 0.4s 0.7s;
  }
  .x path {
    stroke: var(--warm);
    stroke-width: 2;
    opacity: 0;
    transition: opacity 0.3s;
  }
  .approved .merge,
  .approved .ext {
    stroke-dashoffset: 0;
  }
  .approved .ext {
    stroke: var(--ice);
  }
  .approved .node {
    transform: scale(1);
  }
  .approved .merge-l {
    opacity: 1;
  }
  .approved .hint {
    opacity: 0;
  }
  .discarded .branch,
  .discarded .br-c {
    stroke: #3a3e45;
  }
  .discarded .lbl.br {
    fill: #4a4e55;
  }
  .discarded .hint {
    opacity: 0;
  }
  .discarded .x path {
    opacity: 1;
  }
  .term {
    position: absolute;
    right: 12px;
    bottom: 10px;
    margin: 0;
    padding: 8px 10px;
    list-style: none;
    border-radius: 7px;
    background: #15181d;
    font-family: var(--mono);
    font-size: 10px;
    line-height: 1.7;
    color: var(--ink-2);
    box-shadow: 0 12px 30px -10px rgb(0 0 0 / 0.8);
  }
  .term li:last-child {
    color: #9fe3c4;
  }

  .actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    min-height: 32px;
  }
  .btns {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }
  .actions button {
    height: 30px;
    padding: 0 12px;
    border: 0;
    border-radius: 7px;
    background: rgb(236 235 230 / 0.07);
    color: var(--ink);
    font-size: 11.5px;
    transition:
      background 0.2s,
      color 0.2s,
      box-shadow 0.2s;
  }
  .actions button:hover {
    background: rgb(236 235 230 / 0.13);
  }
  .actions button.primary {
    background: var(--ink);
    color: var(--bg);
    font-weight: 500;
  }
  .actions button.primary:hover {
    background: #fff;
  }
  .actions button.nudge {
    animation: nudge 2.2s ease-out infinite;
  }
  .actions button.danger:hover {
    background: rgb(255 122 69 / 0.15);
    color: var(--warm);
  }
  .actions button.ghost {
    background: transparent;
    color: var(--mut);
  }
  .actions button.ghost:hover {
    color: var(--ink);
    background: rgb(236 235 230 / 0.06);
  }
  .kbd {
    font-size: 10.5px;
    color: var(--mut);
  }
  .msg {
    margin: 0;
    font-size: 12px;
    color: var(--ink-2);
  }
  .msg b {
    font-weight: 500;
    color: var(--ink);
  }
  @keyframes blink {
    50% {
      opacity: 0.3;
    }
  }
  @keyframes nudge {
    0% {
      box-shadow: 0 0 0 0 rgb(236 235 230 / 0.35);
    }
    70%,
    100% {
      box-shadow: 0 0 0 8px rgb(236 235 230 / 0);
    }
  }

  @container mc (max-width: 560px) {
    .dec {
      padding: 12px 14px 10px;
    }
    .stats {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .stats > div {
      padding: 6px 9px;
    }
    dd b {
      font-size: 14px;
    }
    .kbd {
      display: none;
    }
    .term {
      position: static;
      flex: none;
      margin-top: 4px;
      font-size: 9.5px;
      box-shadow: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pill.wait i,
    .actions button.nudge {
      animation: none;
    }
    .ext,
    .merge,
    .node,
    .merge-l {
      transition: none;
    }
  }
</style>
