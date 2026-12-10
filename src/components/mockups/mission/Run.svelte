<script lang="ts">
  import { fly } from 'svelte/transition';
  import { agents, log1, log2, path1, path2, at, type AgentId, type LogLine } from './data';

  interface Props {
    /** Avance de la primera vuelta, 0..1. */
    t1: number;
    /** Segunda vuelta (cuando la persona devuelve la tarea). */
    round2: boolean;
    t2: number;
    reduce: boolean;
    onreplay: () => void;
    ondecide: () => void;
  }
  let { t1, round2, t2, reduce, onreplay, ondecide }: Props = $props();

  const pos = $derived(round2 ? at(path2, t2) : at(path1, t1));
  const lane = $derived(Math.round(pos.lane));
  const back = $derived(round2 ? t2 > 0.04 && t2 < 0.36 : t1 > 0.47 && t1 < 0.59);
  const atYou = $derived(round2 ? t2 >= 0.88 : t1 >= 0.9);
  const started = $derived(round2 || t1 > 0.005);

  /** Estela del recorrido hecho, en coordenadas 0..100 × carriles. */
  function trail(path: Array<[number, number, number]>, t: number) {
    const pts: string[] = [];
    for (const [pt, l, x] of path) {
      if (pt > t) break;
      pts.push(`${x * 100},${l + 0.5}`);
    }
    const now = at(path, t);
    pts.push(`${now.x * 100},${now.lane + 0.5}`);
    return pts.join(' ');
  }
  const trail1 = $derived(trail(path1, round2 ? 1 : t1));
  const trail2 = $derived(round2 ? trail(path2, t2) : '');

  // Líneas visibles: solo cambia la cuenta, no se recrean las listas.
  const n1 = $derived(round2 ? log1.length : log1.filter((l) => l.t <= t1).length);
  const n2 = $derived(round2 ? log2.filter((l) => l.t <= t2).length : 0);

  let hover = $state<number | null>(null);
  let pick = $state<AgentId | null>(null);

  const shown = $derived.by(() => {
    const a: Array<LogLine & { key: string; time: string }> = [];
    const fmt = (s: number) =>
      `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    for (let i = 0; i < n1; i++) a.push({ ...log1[i], key: `a${i}`, time: fmt(log1[i].t * 690) });
    for (let i = 0; i < n2; i++) a.push({ ...log2[i], key: `b${i}`, time: fmt(690 + 40 + log2[i].t * 300) });
    return pick ? a.filter((l) => l.agent === pick) : a;
  });

  /** Estado de cada carril según su última línea de log. */
  const status = $derived(
    agents.map((ag, i) => {
      const all = [...log1.slice(0, n1), ...log2.slice(0, n2)].filter((l) => l.agent === ag.id);
      const last = all[all.length - 1];
      if (i === lane && started && !atYou) return { text: back && i === 1 ? 'corrige' : 'trabajando', kind: back ? 'warn' : 'busy' };
      if (i === 4) return atYou ? { text: 'tu turno', kind: 'you' } : { text: 'espera', kind: 'idle' };
      if (!last) return { text: 'en cola', kind: 'idle' };
      const bad = last.kind === 'err' || (last.kind === 'warn' && ag.id === 'test');
      return { text: bad ? 'falló' : last.kind === 'warn' ? 'observó' : 'listo', kind: bad ? 'err' : 'ok' };
    }),
  );

  const info = $derived(hover !== null ? agents[hover] : null);
</script>

<div class="run">
  <header class="head">
    <div class="ttl">
      <span class="id">T-14</span>
      <h4>Agregar filtro por categoría</h4>
    </div>
    <div class="right">
      <code>.worktrees/tarea-14</code>
      <button class="ghost" onclick={onreplay} aria-label="Repetir el recorrido de la tarea">↻ Repetir</button>
    </div>
  </header>

  <div class="lanes" style={`--n:${agents.length}`}>
    <svg class="trail" viewBox={`0 0 100 ${agents.length}`} preserveAspectRatio="none" aria-hidden="true">
      <polyline points={trail1} class:dim={round2} />
      {#if round2}<polyline class="warm" points={trail2} />{/if}
    </svg>
    {#each agents as ag, i}
      <button
        class="lane"
        class:active={i === lane && started}
        class:you={i === 4}
        class:picked={pick === ag.id}
        aria-pressed={pick === ag.id}
        aria-label={`${ag.name}: ${ag.does} Clic para filtrar el log.`}
        onpointerenter={() => (hover = i)}
        onpointerleave={() => (hover = null)}
        onfocus={() => (hover = i)}
        onblur={() => (hover = null)}
        onclick={() => (pick = pick === ag.id ? null : ag.id)}
      >
        <span class="mono">{ag.mono}</span>
        <span class="name">{ag.name}</span>
        <span class={`state ${status[i].kind}`}>{status[i].text}</span>
      </button>
    {/each}
    <span
      class="chip"
      class:back
      class:done={atYou}
      class:idle={!started}
      style={`--lane:${pos.lane};--x:${pos.x}`}
      aria-hidden="true"
    >
      T-14
    </span>
  </div>

  <div class="console">
    <div class="ch">
      {#if info}
        <p><b>{info.name}.</b> {info.does}</p>
      {:else}
        <p>
          Log {pick ? `· ${agents.find((a) => a.id === pick)?.name}` : 'de agentes'}
          <span class="hint">{pick ? 'clic en el carril para ver todo' : 'clic en un carril para filtrar'}</span>
        </p>
      {/if}
    </div>
    <div class="scroll">
      <ol>
        {#if !started}
          <li class="wait">En cola. El planificador toma la tarea en cuanto avanzas.</li>
        {/if}
        {#each shown as l (l.key)}
          {#if l.key === 'b0' && !pick}
            <li class="sep" in:fly={{ y: reduce ? 0 : 6, duration: reduce ? 0 : 260 }}>Segunda vuelta</li>
          {/if}
          <li class={l.kind} in:fly={{ y: reduce ? 0 : 6, duration: reduce ? 0 : 260 }}>
            <time>{l.time}</time>
            <span class="who">{agents.find((a) => a.id === l.agent)?.mono}</span>
            <span class="txt">{l.kind === 'cmd' ? '$ ' : ''}{l.text}</span>
          </li>
        {/each}
      </ol>
    </div>
    {#if atYou}
      <button class="cta" onclick={ondecide} in:fly={{ y: reduce ? 0 : 8, duration: reduce ? 0 : 300 }}>
        Revisar y decidir <span aria-hidden="true">→</span>
      </button>
    {/if}
  </div>
</div>

<style>
  .run {
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: 14px 16px 12px;
    gap: 10px;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  .ttl {
    display: flex;
    align-items: baseline;
    gap: 8px;
    min-width: 0;
  }
  .id {
    font-family: var(--mono);
    font-size: 10.5px;
    color: var(--mut);
  }
  h4 {
    margin: 0;
    font-size: 15px;
    font-weight: 500;
    letter-spacing: -0.01em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .right {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: none;
  }
  code {
    font-family: var(--mono);
    font-size: 10px;
    color: var(--ice);
    background: rgb(143 211 255 / 0.08);
    padding: 3px 7px;
    border-radius: 5px;
  }
  .ghost {
    height: 24px;
    padding: 0 9px;
    border-radius: 6px;
    border: 0;
    background: rgb(236 235 230 / 0.06);
    color: var(--ink-2);
    font-size: 11px;
    transition: background 0.2s;
  }
  .ghost:hover {
    background: rgb(236 235 230 / 0.12);
  }

  .lanes {
    --h: 30px;
    --g: 4px;
    position: relative;
    display: grid;
    gap: var(--g);
    flex: none;
  }
  .trail {
    position: absolute;
    left: 112px;
    right: 64px;
    top: 0;
    width: calc(100% - 176px);
    height: 100%;
    overflow: visible;
    pointer-events: none;
    z-index: 1;
  }
  .trail polyline {
    fill: none;
    stroke: rgb(143 211 255 / 0.5);
    stroke-width: 1.5;
    stroke-dasharray: 3 3;
    vector-effect: non-scaling-stroke;
    stroke-linejoin: round;
  }
  .trail polyline.dim {
    stroke: rgb(143 211 255 / 0.1);
  }
  .trail polyline.warm {
    stroke: rgb(255 122 69 / 0.6);
  }
  .lane {
    position: relative;
    display: flex;
    align-items: center;
    gap: 8px;
    height: var(--h);
    padding: 0 10px 0 6px;
    border: 0;
    border-radius: 7px;
    background: #14171b;
    color: var(--mut);
    font-size: 11.5px;
    text-align: left;
    transition:
      background 0.25s,
      color 0.25s;
  }
  .lane:hover,
  .lane.active,
  .lane.picked {
    background: #1a1e24;
    color: var(--ink);
  }
  .lane.picked {
    box-shadow: inset 2px 0 0 var(--ice);
  }
  .lane.you {
    background: #172030;
    color: var(--ink);
  }
  .mono {
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    border-radius: 5px;
    background: rgb(236 235 230 / 0.06);
    font-family: var(--mono);
    font-size: 9.5px;
    color: var(--ink-2);
    flex: none;
  }
  .lane.active .mono {
    background: var(--ice);
    color: #06121c;
  }
  .name {
    width: 76px;
    flex: none;
  }
  .state {
    margin-left: auto;
    font-family: var(--mono);
    font-size: 9.5px;
    color: var(--mut);
    white-space: nowrap;
  }
  .state.busy {
    color: var(--ice);
  }
  .state.warn,
  .state.err {
    color: var(--warm);
  }
  .state.ok {
    color: var(--ink-2);
  }
  .state.you {
    color: var(--ice);
  }
  .chip {
    position: absolute;
    z-index: 2;
    left: calc(112px + (100% - 176px) * var(--x));
    top: calc(var(--lane) * (var(--h) + var(--g)) + var(--h) / 2);
    translate: -50% -50%;
    padding: 3px 9px;
    border-radius: 999px;
    background: var(--ice);
    color: #06121c;
    font-family: var(--mono);
    font-size: 10px;
    font-weight: 600;
    box-shadow: 0 0 0 4px rgb(143 211 255 / 0.12);
    pointer-events: none;
    transition:
      background 0.35s,
      box-shadow 0.35s,
      opacity 0.3s;
  }
  .chip.back {
    background: var(--warm);
    box-shadow: 0 0 0 4px rgb(255 122 69 / 0.18);
  }
  .chip.done {
    background: var(--ink);
    box-shadow: 0 0 0 4px rgb(236 235 230 / 0.12);
  }
  .chip.idle {
    opacity: 0.55;
  }

  .console {
    position: relative;
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    border-radius: 8px;
    background: #0c0e11;
    overflow: hidden;
  }
  .ch {
    flex: none;
    padding: 7px 12px;
    border-bottom: 1px solid var(--line);
    font-size: 11px;
    color: var(--ink-2);
    min-height: 30px;
  }
  .ch p {
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .ch b {
    font-weight: 500;
    color: var(--ink);
  }
  .hint {
    color: var(--mut);
    margin-left: 6px;
  }
  .scroll {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    display: flex;
    flex-direction: column-reverse;
    scrollbar-width: thin;
    scrollbar-color: #2a2e34 transparent;
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 6px 0 8px;
    font-family: var(--mono);
    font-size: 10.5px;
    line-height: 1.75;
  }
  li {
    display: grid;
    grid-template-columns: 38px 22px 1fr;
    gap: 6px;
    padding: 0 12px;
    color: var(--ink-2);
  }
  time {
    color: #5d6066;
    font-variant-numeric: tabular-nums;
  }
  .who {
    color: var(--mut);
  }
  .txt {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  li.ok .txt {
    color: #9fe3c4;
  }
  li.warn .txt {
    color: #ffb08a;
  }
  li.err .txt {
    color: var(--warm);
  }
  li.cmd .txt {
    color: var(--ice);
  }
  li.sep,
  li.wait {
    display: block;
    color: var(--mut);
  }
  li.sep {
    margin: 4px 12px;
    padding: 0;
    border-top: 1px dashed rgb(255 122 69 / 0.35);
    color: var(--warm);
    font-size: 9.5px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .cta {
    position: absolute;
    right: 10px;
    bottom: 10px;
    height: 30px;
    padding: 0 12px;
    border: 0;
    border-radius: 7px;
    background: var(--ink);
    color: var(--bg);
    font-size: 11.5px;
    font-weight: 500;
    box-shadow: 0 10px 30px -8px rgb(0 0 0 / 0.8);
  }
  .cta:hover {
    background: #fff;
  }

  @container mc (max-width: 560px) {
    .run {
      padding: 12px 14px 10px;
    }
    .right code {
      display: none;
    }
    .lanes {
      --h: 32px;
    }
    .name {
      width: 70px;
      font-size: 11px;
    }
    .trail {
      left: 112px;
      width: calc(100% - 124px);
    }
    .chip {
      left: calc(112px + (100% - 124px) * var(--x));
    }
    .state {
      display: none;
    }
  }
</style>
