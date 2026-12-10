<script lang="ts">
  import { fly, fade } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import Icon from './Icon.svelte';
  import { mapNodes, mapEdges, recent, byId, type NodeId, type MapNode } from './data';
  import { span } from '../../../lib/progress.svelte';

  interface Props {
    t: number;
  }
  let { t }: Props = $props();

  let w = $state(600);
  let h = $state(320);
  let hover = $state<NodeId | null>(null);
  let selected = $state<NodeId | null>(null);

  const compact = $derived(w < 480);
  const NW = $derived(compact ? 80 : w < 640 ? 100 : 118);

  const fmt = new Intl.NumberFormat('es-PA');
  const fmt1 = new Intl.NumberFormat('es-PA', { maximumFractionDigits: 1 });

  const pos = (n: MapNode) => ({ x: ((compact ? n.mx : n.x) / 100) * w, y: ((compact ? n.my : n.y) / 100) * h });
  const nodeById = Object.fromEntries(mapNodes.map((n) => [n.id, n])) as Record<NodeId, MapNode>;

  const NH = $derived(compact ? 44 : 50);
  // Curvas con tangentes horizontales o verticales, según hacia dónde va la arista.
  const geo = $derived(
    mapEdges.map((e) => {
      const a = pos(nodeById[e.from]);
      const b = pos(nodeById[e.to]);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      if (Math.abs(dy) * 1.2 > Math.abs(dx)) {
        const s = Math.sign(dy);
        const y1 = a.y + (s * NH) / 2 - s * 2;
        const y2 = b.y - (s * NH) / 2 + s * 2;
        const my = (y1 + y2) / 2;
        return `M${a.x},${y1} C${a.x},${my} ${b.x},${my} ${b.x},${y2}`;
      }
      const s = Math.sign(dx);
      const x1 = a.x + (s * NW) / 2 - s * 2;
      const x2 = b.x - (s * NW) / 2 + s * 2;
      const mx = (x1 + x2) / 2;
      return `M${x1},${a.y} C${mx},${a.y} ${mx},${b.y} ${x2},${b.y}`;
    }),
  );

  const order: NodeId[] = ['web', 'api', 'cache', 'db', 'worker'];
  const nodeShown = (id: NodeId) => t >= 0.04 + order.indexOf(id) * 0.06;
  const draw = (i: number) => span(t, 0.24 + i * 0.065, 0.4 + i * 0.065);
  const live = $derived(t >= 0.62);
  const k = $derived(span(t, 0.62, 0.95));

  const focus = $derived(selected ?? hover);
  const touches = (i: number) => focus !== null && (mapEdges[i].from === focus || mapEdges[i].to === focus);
  const linked = (id: NodeId) =>
    focus === null || focus === id || mapEdges.some((e) => (e.from === focus && e.to === id) || (e.to === focus && e.from === id));

  const totalRpm = mapEdges.reduce((s, e) => s + e.rpm, 0);

  const pick = (id: NodeId) => (selected = selected === id ? null : id);
  const onkey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') selected = null;
  };

  const sel = $derived(selected ? nodeById[selected] : null);
  const ins = $derived(selected ? mapEdges.filter((e) => e.to === selected) : []);
  const outs = $derived(selected ? mapEdges.filter((e) => e.from === selected) : []);
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="ms" onkeydown={onkey}>
  <div class="mhead">
    <h3>Runtime Map</h3>
    <span class="pill" class:on={live}><span></span>{live ? 'En vivo' : 'Esperando tráfico'}</span>
    <span class="meta">eBPF · Beyla · sin instrumentar la app</span>
  </div>

  <div class="canvas" bind:clientWidth={w} bind:clientHeight={h}>
    <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      {#each mapEdges as e, i}
        {@const d = draw(i)}
        <g class="edge" class:dim={focus !== null && !touches(i)}>
          <path d={geo[i]} class="base" class:async={e.async} class:hot={touches(i)} pathLength="1" style={e.async ? `opacity:${d}` : `stroke-dashoffset:${1 - d}`} />
          {#if live && !e.async}
            <path d={geo[i]} class="flow" />
            <circle r="2.6" class="pkt">
              <animateMotion dur={`${1.4 + i * 0.25}s`} repeatCount="indefinite" path={geo[i]} />
            </circle>
          {/if}
        </g>
      {/each}
    </svg>

    {#each mapNodes as n}
      {@const s = byId[n.id]}
      {@const at = pos(n)}
      {@const shown = nodeShown(n.id)}
      <button
        class="node"
        class:shown
        class:live
        class:sel={selected === n.id}
        class:dim={!linked(n.id)}
        style={`left:${at.x}px;top:${at.y}px;width:${NW}px`}
        onpointerenter={() => (hover = n.id)}
        onpointerleave={() => (hover = null)}
        onfocus={() => (hover = n.id)}
        onblur={() => (hover = null)}
        onclick={() => pick(n.id)}
        tabindex={shown ? 0 : -1}
        aria-label={`${s.tech}: ver detalle`}
        aria-expanded={selected === n.id}
      >
        <span class="kind">{n.id}<i class="dot"></i></span>
        <span class="tech">{s.tech}</span>
        {#if hover === n.id && live && selected === null && !compact}
          <span class="tip" class:left={n.x > 70} class:up={n.y > 70} transition:fade={{ duration: 120 }}>
            <span><b>{fmt.format(n.rpm)}</b> llamadas/min · p95 <b>{fmt1.format(n.p95)} ms</b></span>
            {#each mapEdges.filter((e) => e.from === n.id) as e}
              <span class="row">→ {e.to} <em>{e.proto}</em> {fmt.format(e.rpm)}/min</span>
            {/each}
          </span>
        {/if}
      </button>
    {/each}

    {#if live && selected === null}
      <span class="hint" transition:fade>{compact ? 'Toca un nodo' : 'Pasa el cursor o haz clic en un nodo'}</span>
    {/if}

    {#if sel && selected}
      {@const s = byId[selected]}
      <aside class="drawer" transition:fly={{ x: compact ? 0 : 40, y: compact ? 30 : 0, duration: 320, easing: cubicOut }} aria-label={`Detalle de ${s.tech}`}>
        <div class="dh">
          <span class="kind">{s.id}</span>
          <b>{s.tech}</b>
          <button class="x" onclick={() => (selected = null)} aria-label="Cerrar detalle"><Icon name="close" size={14} /></button>
        </div>
        <p class="role">{s.role} · contenedor aislado</p>
        <div class="stats">
          <div><b>{fmt.format(sel.rpm)}</b><span>llamadas/min</span></div>
          <div><b>{fmt1.format(sel.p95)}<small>ms</small></b><span>p95</span></div>
          <div><b>512<small>MB</small></b><span>memoria</span></div>
          <div><b>1<small>CPU</small></b><span>límite</span></div>
        </div>
        <div class="conns">
          {#each ins as e}<span>← {e.from} <em>{e.proto}</em></span>{/each}
          {#each outs as e}<span>→ {e.to} <em>{e.proto}</em></span>{/each}
        </div>
        <span class="sub">Últimas peticiones observadas · ejemplo</span>
        <ul>
          {#each recent[selected] as r, i (selected + i)}
            <li in:fly={{ y: 6, delay: 60 * i, duration: 260 }}>
              <span class="m">{r.m}</span>
              <span class="pth">{r.path}</span>
              {#if r.code}<span class="code">{r.code}</span>{/if}
              <span class="t">{fmt1.format(r.ms)} ms</span>
            </li>
          {/each}
        </ul>
      </aside>
    {/if}
  </div>

  <div class="kpis">
    <div><b>{Math.round(k * 5)}</b><span>contenedores</span></div>
    <div><b>{fmt.format(Math.round(k * totalRpm))}</b><span>llamadas/min</span></div>
    <div><b>{Math.round(k * 38)}<small> ms</small></b><span>p95 web → api</span></div>
    <div><b>{fmt1.format(0)}<small> %</small></b><span>errores</span></div>
    <span class="note">datos de ejemplo</span>
  </div>
</div>

<style>
  .ms {
    height: 100%;
    display: flex;
    flex-direction: column;
    container-type: size;
  }
  .mhead {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px clamp(14px, 2.4vw, 24px) 0;
  }
  h3 {
    margin: 0;
    white-space: nowrap;
    font-size: 17px;
    font-weight: 500;
    letter-spacing: -0.01em;
  }
  .pill {
    flex: none;
    white-space: nowrap;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 20px;
    padding: 0 8px;
    border-radius: 99px;
    background: rgb(236 235 230 / 0.05);
    font-family: var(--mono);
    font-size: 10px;
    color: var(--mut);
    transition:
      color 0.3s,
      background 0.3s;
  }
  .pill span {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #3a3f46;
  }
  .pill.on {
    color: #7ee0a8;
    background: rgb(126 224 168 / 0.08);
  }
  .pill.on span {
    background: #7ee0a8;
    box-shadow: 0 0 8px #7ee0a8;
    animation: beat 1.6s ease-in-out infinite;
  }
  @keyframes beat {
    50% {
      opacity: 0.4;
    }
  }
  .meta {
    margin-left: auto;
    font-family: var(--mono);
    font-size: 10px;
    color: var(--mut);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .canvas {
    position: relative;
    flex: 1;
    min-height: 0;
    margin: 8px 0 0;
    background-image: radial-gradient(rgb(236 235 230 / 0.07) 1px, transparent 1px);
    background-size: 20px 20px;
    background-position: center;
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
    transition:
      opacity 0.3s,
      stroke 0.3s,
      stroke-width 0.3s;
  }
  .base {
    stroke: rgb(143 211 255 / 0.45);
    stroke-width: 1.4;
    stroke-dasharray: 1 1;
  }
  .base.async {
    stroke-dasharray: 0.02 0.02;
    stroke: rgb(143 211 255 / 0.4);
  }
  .base.hot {
    stroke: var(--ice);
    stroke-width: 2;
  }
  .flow {
    stroke: var(--ice);
    stroke-width: 1.4;
    stroke-dasharray: 3 14;
    stroke-linecap: round;
    opacity: 0.8;
    animation: flow 1s linear infinite;
  }
  .pkt {
    fill: #fff;
    filter: drop-shadow(0 0 4px var(--ice));
    transition: opacity 0.3s;
  }
  .edge {
    transition: opacity 0.3s;
  }
  .edge.dim {
    opacity: 0.15;
  }
  @keyframes flow {
    to {
      stroke-dashoffset: -17;
    }
  }

  .node {
    position: absolute;
    display: grid;
    gap: 2px;
    padding: 8px 10px 9px;
    border: 0;
    border-radius: 8px;
    background: #1a1d22;
    box-shadow:
      inset 0 0 0 1px rgb(236 235 230 / 0.1),
      0 8px 20px -8px rgb(0 0 0 / 0.7);
    color: var(--ink);
    text-align: left;
    translate: -50% -50%;
    scale: 0.85;
    opacity: 0;
    cursor: pointer;
    transition:
      opacity 0.4s,
      scale 0.5s var(--ease-out),
      box-shadow 0.25s;
  }
  .node.shown {
    opacity: 1;
    scale: 1;
  }
  .node.shown.dim {
    opacity: 0.35;
  }
  .node:hover,
  .node.sel {
    z-index: 3;
    box-shadow:
      inset 0 0 0 1px rgb(143 211 255 / 0.6),
      0 0 0 4px rgb(143 211 255 / 0.08),
      0 10px 24px -8px rgb(0 0 0 / 0.8);
  }
  .node:focus-visible {
    outline: 2px solid var(--ice);
    outline-offset: 2px;
    z-index: 3;
  }
  .kind {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-family: var(--mono);
    font-size: 10px;
    color: var(--mut);
  }
  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #3a3f46;
    transition: background 0.4s;
  }
  .node.live .dot {
    background: #7ee0a8;
    box-shadow: 0 0 8px rgb(126 224 168 / 0.8);
  }
  .tech {
    font-size: 13px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .tip {
    position: absolute;
    left: 0;
    top: calc(100% + 8px);
    width: max-content;
    max-width: 220px;
    display: grid;
    gap: 3px;
    padding: 9px 11px;
    border-radius: 7px;
    background: #0b0c0e;
    box-shadow:
      0 0 0 1px rgb(236 235 230 / 0.08),
      0 14px 30px rgb(0 0 0 / 0.6);
    font-family: var(--mono);
    font-size: 10.5px;
    line-height: 1.45;
    color: var(--mut);
    pointer-events: none;
  }
  .tip.left {
    left: auto;
    right: 0;
  }
  .tip.up {
    top: auto;
    bottom: calc(100% + 8px);
  }
  .tip b {
    font-weight: 400;
    color: var(--ink);
    font-variant-numeric: tabular-nums;
  }
  .tip .row {
    color: var(--ink-2);
  }
  em {
    font-style: normal;
    color: var(--ice);
  }
  .hint {
    position: absolute;
    left: clamp(14px, 2.4vw, 24px);
    bottom: 8px;
    font-family: var(--mono);
    font-size: 10px;
    color: rgb(154 156 159 / 0.7);
  }

  .drawer {
    position: absolute;
    top: 0;
    right: 10px;
    bottom: 8px;
    z-index: 5;
    width: clamp(236px, 34%, 280px);
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 14px;
    overflow-y: auto;
    scrollbar-width: none;
    border-radius: 10px;
    background: rgb(17 19 23 / 0.96);
    backdrop-filter: blur(8px);
    box-shadow:
      0 0 0 1px rgb(236 235 230 / 0.09),
      0 20px 40px rgb(0 0 0 / 0.55);
  }
  .dh {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .dh .kind {
    padding: 2px 6px;
    border-radius: 4px;
    background: rgb(143 211 255 / 0.1);
    color: var(--ice);
  }
  .dh b {
    font-weight: 500;
    font-size: 14px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .x {
    margin-left: auto;
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border: 0;
    border-radius: 5px;
    background: none;
    color: var(--mut);
    cursor: pointer;
  }
  .x:hover {
    background: rgb(236 235 230 / 0.06);
    color: var(--ink);
  }
  .x:focus-visible {
    outline: 2px solid var(--ice);
  }
  .role {
    margin: -4px 0 0;
    font-size: 11.5px;
    color: var(--mut);
  }
  .stats {
    display: grid;
    grid-template-columns: repeat(4, auto);
    justify-content: space-between;
    gap: 8px;
  }
  .stats b {
    font-size: 15px;
  }
  .stats b,
  .kpis b {
    display: block;
    font-weight: 400;
    font-size: 19px;
    letter-spacing: -0.01em;
    font-variant-numeric: tabular-nums;
  }
  .stats small,
  .kpis small {
    font-size: 10px;
    color: var(--mut);
    margin-left: 2px;
  }
  .stats span,
  .kpis span {
    font-family: var(--mono);
    font-size: 9.5px;
    color: var(--mut);
  }
  .conns {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .conns span {
    padding: 2px 7px;
    border-radius: 4px;
    background: rgb(236 235 230 / 0.05);
    font-family: var(--mono);
    font-size: 10px;
    color: var(--ink-2);
  }
  .sub {
    font-family: var(--mono);
    font-size: 9.5px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--mut);
  }
  ul {
    list-style: none;
    margin: -4px 0 0;
    padding: 0;
    display: grid;
    gap: 1px;
  }
  li {
    display: grid;
    grid-template-columns: 40px minmax(0, 1fr) auto auto;
    gap: 6px;
    align-items: center;
    height: 22px;
    font-family: var(--mono);
    font-size: 10px;
    color: var(--ink-2);
  }
  .m {
    color: var(--ice);
  }
  .pth {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .code {
    color: #7ee0a8;
  }
  .t {
    color: var(--mut);
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  .note {
    font-family: var(--mono);
    font-size: 9.5px;
    color: rgb(154 156 159 / 0.6);
  }
  .drawer .note {
    margin-top: auto;
  }

  .kpis {
    display: flex;
    align-items: flex-end;
    gap: clamp(14px, 3vw, 30px);
    padding: 10px clamp(14px, 2.4vw, 24px) 14px;
    border-top: 1px solid var(--line);
  }
  .kpis .note {
    margin-left: auto;
  }

  @media (prefers-reduced-motion: reduce) {
    .pkt,
    .flow {
      display: none;
    }
  }

  @container (max-width: 600px) {
    .meta {
      display: none;
    }
  }
  @container (max-width: 480px) {
    .node {
      padding: 7px 8px;
    }
    .tech {
      font-size: 11.5px;
    }
    .drawer {
      left: 8px;
      right: 8px;
      width: auto;
      top: 4px;
      background: #121418;
    }
    .kpis {
      display: grid;
      grid-template-columns: repeat(4, auto);
      justify-content: space-between;
      gap: 8px;
    }
    .kpis b {
      font-size: 15px;
    }
    .kpis .note {
      display: none;
    }
  }
</style>
