<script lang="ts">
  import Icon from './Icon.svelte';
  import { services, buildLog, buildSpans, limits, type NodeId } from './data';
  import { span } from '../../../lib/progress.svelte';

  interface Props {
    t: number;
  }
  let { t }: Props = $props();

  let filter = $state<NodeId | null>(null);

  const shownCount = $derived(buildLog.filter((l) => t >= l.at).length);
  const lines = $derived(
    buildLog
      .slice(0, shownCount)
      .map((l, i) => ({ ...l, i }))
      .filter((l) => filter === null || l.svc === filter),
  );

  // El registro sigue a la última línea, como una terminal.
  let logEl: HTMLDivElement;
  $effect(() => {
    lines.length;
    logEl?.scrollTo({ top: logEl.scrollHeight });
  });
  const pct = (id: NodeId) => span(t, ...buildSpans[id]);
  // Tiempo de ejemplo del build: hasta 1 min 48 s.
  const secs = $derived(Math.round(span(t, 0.02, 0.95) * 108));
  const clock = $derived(`${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`);
  const finished = $derived(t >= 0.95);

  const toggle = (id: NodeId) => (filter = filter === id ? null : id);
</script>

<div class="bs">
<div class="build">
  <div class="main">
    <div class="head">
      <h3>Construcción</h3>
      <span class="time" class:done={finished}>
        {#if finished}<Icon name="check" size={12} />{:else}<span class="pulse"></span>{/if}
        {clock}
      </span>
    </div>

    <div class="svcs" role="group" aria-label="Filtrar el registro por servicio">
      {#each services as s}
        {@const v = pct(s.id)}
        <button class="svc" class:sel={filter === s.id} class:dim={filter !== null && filter !== s.id} onclick={() => toggle(s.id)} aria-pressed={filter === s.id}>
          <span class="name">{s.id}</span>
          <span class="bar"><span class:ok={v >= 1} style={`transform:scaleX(${v})`}></span></span>
          <span class="how">{v >= 1 ? 'lista' : s.build === 'railpack' ? 'Railpack' : 'imagen'}</span>
        </button>
      {/each}
    </div>

    <div class="term" aria-label="Registro de construcción" role="log">
      <div class="term-h">
        <span>registro{filter ? ` · ${filter}` : ''}</span>
        {#if filter}<button class="clear" onclick={() => (filter = null)}>ver todo</button>{/if}
      </div>
      <div class="lines" bind:this={logEl}>
        {#each lines as l (l.i)}
          <p class={l.tone ?? ''}>
            <span class="ts">{String(Math.round(l.at * 108)).padStart(3, '0')}s</span>
            <span class="src">{l.svc ?? 'lab'}</span>
            <span class="msg">{l.text}</span>
          </p>
        {/each}
        {#if lines.length === 0}<p class="dim"><span class="msg">esperando…</span></p>{/if}
      </div>
    </div>
  </div>

  <aside class="lims" aria-label="Límites por contenedor">
    <span class="lbl">Límites por contenedor</span>
    {#each limits as l, i}
      <div class="lim" style={`--d:${i * 60}ms`}>
        <b>{l.v}<small>{l.u}</small></b>
        <span>{l.k}</span>
      </div>
    {/each}
    <div class="flags">
      <span><Icon name="net" size={13} /> Red propia del Lab</span>
      <span><Icon name="lock" size={13} /> no-new-privileges</span>
    </div>
    <span class="note">tiempos de ejemplo</span>
  </aside>
</div>
</div>

<style>
  .bs {
    height: 100%;
    container-type: size;
  }
  .build {
    height: 100%;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 178px;
    grid-template-rows: 100%;
  }
  .main {
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 18px clamp(14px, 2.4vw, 24px);
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  h3 {
    margin: 0;
    font-size: 17px;
    font-weight: 500;
    letter-spacing: -0.01em;
  }
  .time {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: var(--mono);
    font-size: 11px;
    color: var(--warm);
    font-variant-numeric: tabular-nums;
  }
  .time.done {
    color: #7ee0a8;
  }
  .pulse {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
    animation: pulse 1.2s ease-in-out infinite;
  }
  @keyframes pulse {
    50% {
      opacity: 0.25;
    }
  }

  .svcs {
    display: grid;
    gap: 1px;
  }
  .svc {
    display: grid;
    grid-template-columns: 52px 1fr 62px;
    align-items: center;
    gap: 10px;
    height: 24px;
    padding: 0 6px;
    border: 0;
    border-radius: 5px;
    background: none;
    color: var(--ink-2);
    font: 11px var(--mono);
    text-align: left;
    cursor: pointer;
    transition:
      background 0.2s,
      opacity 0.2s;
  }
  .svc:hover,
  .svc.sel {
    background: rgb(236 235 230 / 0.05);
  }
  .svc.dim {
    opacity: 0.4;
  }
  .bar {
    height: 4px;
    border-radius: 99px;
    background: rgb(236 235 230 / 0.07);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    background: var(--warm);
    transform-origin: 0 50%;
    transition:
      transform 0.25s linear,
      background 0.4s;
  }
  .bar span.ok {
    background: #7ee0a8;
  }
  .how {
    color: var(--mut);
    text-align: right;
  }

  .term {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    border-radius: 8px;
    background: #0b0c0e;
    box-shadow: inset 0 0 0 1px rgb(236 235 230 / 0.06);
  }
  .term-h {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 26px;
    padding: 0 10px;
    font-family: var(--mono);
    font-size: 10px;
    color: var(--mut);
    border-bottom: 1px solid rgb(236 235 230 / 0.05);
  }
  .clear {
    border: 0;
    background: none;
    color: var(--ice);
    font: inherit;
    cursor: pointer;
  }
  .lines {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 6px 10px 8px;
    scrollbar-width: none;
  }
  .lines p {
    display: grid;
    grid-template-columns: 36px 52px minmax(0, 1fr);
    gap: 8px;
    margin: 0;
    font-family: var(--mono);
    font-size: 11px;
    line-height: 1.75;
    color: var(--ink-2);
    animation: line-in 0.35s var(--ease-out);
  }
  @keyframes line-in {
    from {
      opacity: 0;
      transform: translateY(4px);
    }
  }
  .ts {
    color: rgb(154 156 159 / 0.5);
    font-variant-numeric: tabular-nums;
  }
  .src {
    color: var(--ice);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .msg {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .lines p.warn .msg {
    color: #f3b37f;
  }
  .lines p.ok .msg {
    color: #7ee0a8;
  }
  .lines p.dim .msg {
    color: var(--mut);
  }

  .lims {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 20px 18px;
    background: #121418;
    border-left: 1px solid var(--line);
  }
  .lbl,
  .note {
    font-family: var(--mono);
    font-size: 10px;
    color: var(--mut);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .note {
    margin-top: auto;
    text-transform: none;
    letter-spacing: 0;
    color: rgb(154 156 159 / 0.6);
  }
  .lim b {
    display: flex;
    align-items: baseline;
    gap: 5px;
    font-size: 26px;
    font-weight: 400;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }
  .lim small {
    font-size: 11px;
    color: var(--mut);
    letter-spacing: 0;
  }
  .lim span {
    font-size: 11.5px;
    color: var(--mut);
  }
  .flags {
    display: grid;
    gap: 7px;
    padding-top: 12px;
    border-top: 1px solid var(--line);
  }
  .flags span {
    display: flex;
    align-items: center;
    gap: 7px;
    font-family: var(--mono);
    font-size: 10.5px;
    color: var(--ink-2);
  }
  .flags :global(svg) {
    color: var(--ice);
  }
  button:focus-visible {
    outline: 2px solid var(--ice);
    outline-offset: 1px;
  }

  @container (max-height: 420px) {
    .lim b {
      font-size: 21px;
    }
    .lims {
      gap: 10px;
      padding: 16px;
    }
  }
  @container (max-width: 560px) {
    .build {
      grid-template-columns: 1fr;
      grid-template-rows: minmax(0, 1fr) auto;
    }
    .main {
      padding: 14px 14px 10px;
    }
    .lims {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: 8px 18px;
      padding: 12px 14px;
      border-left: 0;
      border-top: 1px solid var(--line);
    }
    .lbl {
      width: 100%;
    }
    .lim b {
      font-size: 19px;
    }
    .flags {
      width: 100%;
      display: flex;
      flex-wrap: wrap;
      gap: 6px 14px;
      padding-top: 8px;
    }
    .note {
      display: none;
    }
  }
</style>
