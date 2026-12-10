<script lang="ts">
  import { crossfade, fade } from 'svelte/transition';
  import { flip } from 'svelte/animate';
  import { cubicOut } from 'svelte/easing';
  import { columns, tasks, colAt } from './data';

  interface Props {
    /** Avance del tablero, 0..1. */
    local: number;
    /** Columna de T-14 (-1 si se descartó). */
    col14: number;
    /** Agente que trabaja T-14 ahora. */
    agent14: string;
    reduce: boolean;
    onopen: () => void;
  }
  let { local, col14, agent14, reduce, onopen }: Props = $props();

  const dur = $derived(reduce ? 0 : 520);
  const [send, receive] = crossfade({
    duration: () => dur,
    easing: cubicOut,
    fallback: (node) => fade(node, { duration: dur * 0.5 }),
  });

  const placed = $derived(
    tasks
      .map((t) => ({ ...t, col: t.id === 14 ? col14 : colAt(t, local) }))
      .filter((t) => t.col >= 0),
  );
  const byCol = $derived(columns.map((_, c) => placed.filter((t) => t.col === c)));
  const activeTrees = $derived(placed.filter((t) => t.col === 1 || t.col === 2).length);

  let open = $state<number | null>(null);

  const who = (id: number, col: number) =>
    id === 14 && (col === 1 || col === 2)
      ? agent14
      : ['Planificador · en cola', 'Programador', 'Revisor', 'Aprobada por una persona'][col];
  const tree = (id: number, col: number) =>
    col === 0 ? 'se crea al empezar' : col === 3 ? 'fusionado y eliminado' : `.worktrees/tarea-${id}`;
</script>

<div class="board">
  <header class="head">
    <div>
      <h4>Tablero</h4>
      <p>Sprint 7 · {placed.length} tareas</p>
    </div>
    <span class="trees" title="Cada tarea en curso tiene su propio git worktree">
      <i></i>{activeTrees} worktrees activos
    </span>
  </header>

  <div class="cols">
    {#each columns as name, c}
      <section class="col" aria-label={name}>
        <h5><span class={`st st${c}`}></span>{name}<b>{byCol[c].length}</b></h5>
        <div class="list">
          {#each byCol[c] as t (t.id)}
            <div
              class="card-wrap"
              in:receive={{ key: t.id }}
              out:send={{ key: t.id }}
              animate:flip={{ duration: dur, easing: cubicOut }}
            >
              <button
                class="card"
                class:hot={t.id === 14}
                class:open={open === t.id}
                aria-expanded={t.id === 14 ? undefined : open === t.id}
                onclick={() => (t.id === 14 ? onopen() : (open = open === t.id ? null : t.id))}
              >
                <span class="id">T-{t.id}</span>
                <span class="title">{t.title}</span>
                <span class="meta">
                  <span class="tag">{t.tag}</span>
                  {#if t.id === 14 && (t.col === 1 || t.col === 2)}<span class="live" aria-label="En vivo"></span>{/if}
                </span>
                <span class="more">
                  <span>
                    <em>Agente</em>{who(t.id, t.col)}
                    <em>Worktree</em><code>{tree(t.id, t.col)}</code>
                    {#if t.id === 14}<em class="go">Abrir en vivo →</em>{/if}
                  </span>
                </span>
              </button>
            </div>
          {/each}
        </div>
      </section>
    {/each}
  </div>
</div>

<style>
  .board {
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: 14px 16px 12px;
  }
  .head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;
  }
  h4 {
    margin: 0;
    font-size: 15px;
    font-weight: 500;
    letter-spacing: -0.01em;
  }
  .head p {
    margin: 2px 0 0;
    font-size: 11px;
    color: var(--mut);
  }
  .trees {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: var(--mono);
    font-size: 10.5px;
    color: var(--ink-2);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .trees i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--ice);
    box-shadow: 0 0 0 3px rgb(143 211 255 / 0.15);
  }
  .cols {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
  }
  .col {
    display: flex;
    flex-direction: column;
    min-height: 0;
    border-radius: 8px;
    background: #13161a;
    padding: 8px 6px 6px;
  }
  h5 {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0 4px 8px;
    font-size: 11px;
    font-weight: 500;
    color: var(--ink-2);
    white-space: nowrap;
  }
  h5 b {
    margin-left: auto;
    font-weight: 400;
    color: var(--mut);
    font-variant-numeric: tabular-nums;
  }
  .st {
    flex: none;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    border: 1.5px solid var(--mut);
  }
  .st1 {
    border-color: var(--ice);
    background: conic-gradient(var(--ice) 0 50%, transparent 0);
  }
  .st2 {
    border-color: #c9b2ff;
    background: conic-gradient(#c9b2ff 0 75%, transparent 0);
  }
  .st3 {
    border-color: var(--ice-2);
    background: var(--ice-2);
  }
  .list {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: none;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .card {
    display: flex;
    flex-direction: column;
    gap: 4px;
    width: 100%;
    padding: 8px 9px;
    border: 1px solid transparent;
    border-radius: 7px;
    background: #1a1e23;
    color: var(--ink);
    text-align: left;
    transition:
      background 0.2s,
      border-color 0.2s,
      transform 0.2s var(--ease-out);
  }
  .card:hover,
  .card.open,
  .card:focus-visible {
    background: #1f242a;
    border-color: rgb(236 235 230 / 0.1);
  }
  .card.hot {
    border-color: rgb(143 211 255 / 0.35);
    background: linear-gradient(180deg, rgb(143 211 255 / 0.08), transparent 70%), #1a1e23;
  }
  .id {
    font-family: var(--mono);
    font-size: 10px;
    color: var(--mut);
  }
  .title {
    font-size: 11.5px;
    line-height: 1.3;
  }
  .meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .tag {
    font-size: 10px;
    color: var(--mut);
    padding: 1px 6px;
    border-radius: 4px;
    background: rgb(236 235 230 / 0.05);
  }
  .live {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--ice);
    animation: pulse 1.6s ease-out infinite;
  }
  .more {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 0.3s var(--ease-out);
  }
  .more > span {
    overflow: hidden;
    display: grid;
    font-size: 10.5px;
    line-height: 1.35;
    color: var(--ink-2);
  }
  .more em {
    font-style: normal;
    font-size: 9.5px;
    color: var(--mut);
    margin-top: 6px;
  }
  .more em.go {
    color: var(--ice);
    font-size: 10.5px;
  }
  .more code {
    font-family: var(--mono);
    font-size: 10px;
    color: var(--ice);
    overflow-wrap: anywhere;
  }
  .card:hover .more,
  .card.open .more,
  .card:focus-visible .more {
    grid-template-rows: 1fr;
  }
  @keyframes pulse {
    0% {
      box-shadow: 0 0 0 0 rgb(143 211 255 / 0.5);
    }
    100% {
      box-shadow: 0 0 0 7px rgb(143 211 255 / 0);
    }
  }

  @container mc (max-width: 560px) {
    .board {
      padding: 12px 0 10px;
    }
    .head {
      padding: 0 14px;
    }
    .cols {
      display: flex;
      overflow-x: auto;
      scroll-snap-type: x mandatory;
      scroll-padding: 0 14px;
      padding: 0 14px;
      scrollbar-width: none;
    }
    .col {
      flex: 0 0 68%;
      scroll-snap-align: start;
    }
    .title {
      font-size: 12.5px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .live {
      animation: none;
    }
  }
</style>
