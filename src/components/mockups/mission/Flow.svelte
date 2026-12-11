<script lang="ts">
  /**
   * Flujo de una tarea, como el lienzo de la app: carriles de agentes a la izquierda y un tablero
   * más ancho que la ventana, con scroll lateral. Las tarjetas aparecen una a una con el scroll de la página
   * y el tablero se desplaza solo hasta la tarjeta activa. Se puede arrastrar con el mouse.
   */
  import AgentIcon from './AgentIcon.svelte';
  import type { AgentId } from './data';
  import { span } from '../../../lib/progress.svelte';

  let { local, onreview }: { local: number; onreview: () => void } = $props();
  const uid = `mf${Math.random().toString(36).slice(2, 8)}`;

  const rows: Array<{ id: AgentId; name: string }> = [
    { id: 'planifica', name: 'Planifica' },
    { id: 'programa', name: 'Programa' },
    { id: 'revisa', name: 'Revisa' },
    { id: 'decides', name: 'Tú decides' },
  ];

  type Card = { k: string; col: number; row: number; at: number; label: string; chip: string; tone: 'ok' | 'bad' | 'warn'; body: string; foot?: string; bad?: boolean };
  const cards: Card[] = [
    { k: 'c0', col: 0, row: 0, at: 0.03, label: 'PLAN', chip: '¡Listo!', tone: 'ok', body: 'Dividí la tarea en 3 criterios: TypeScript, ESLint y tokens de diseño.' },
    { k: 'c1', col: 1, row: 1, at: 0.12, label: 'IMPLEMENTACIÓN', chip: '¡Listo!', tone: 'ok', body: 'Terminé los cambios de código, pero el entorno no me dejó validar nada.', foot: '.gitignore +18' },
    { k: 'c2', col: 2, row: 2, at: 0.28, label: 'REVISIÓN', chip: 'Lo devolvió', tone: 'bad', body: 'La migración a TypeScript, ESLint y los tokens de diseño necesitan ajustes.', foot: 'pide cambios', bad: true },
    { k: 'c3', col: 3, row: 1, at: 0.45, label: 'CORRECCIÓN 1 · 2', chip: '¡Listo!', tone: 'ok', body: 'Probé otra vez con dos variantes de npm install y corregí lo pedido.', foot: '.gitignore +18' },
    { k: 'c4', col: 4, row: 2, at: 0.6, label: 'REVISIÓN · 2ª', chip: 'Con avisos', tone: 'warn', body: 'Los tokens, la fuente y el .gitignore están bien hechos.' },
    { k: 'c5', col: 5, row: 3, at: 0.75, label: 'TU REVISIÓN', chip: '¡Listo!', tone: 'ok', body: 'Aprobado y fusionado en master.' },
  ];
  const edges = [
    { from: 0, to: 1, at: 0.08, label: 'plan', bad: false },
    { from: 1, to: 2, at: 0.2, label: '19 archivos', bad: false },
    { from: 2, to: 3, at: 0.37, label: 'pide 2 cambios', bad: true },
    { from: 3, to: 4, at: 0.53, label: '19 archivos', bad: false },
    { from: 4, to: 5, at: 0.68, label: 'pide tu visto bueno', bad: false },
  ];
  // Qué está pasando, en una frase, para que el flujo se entienda sin conocer la app.
  const steps = [
    { at: 0, t: 'Planifica divide la tarea en criterios' },
    { at: 0.12, t: 'Programa hace los cambios en su copia' },
    { at: 0.28, t: 'Revisa lo devuelve: pide 2 cambios' },
    { at: 0.45, t: 'Programa corrige lo pedido' },
    { at: 0.6, t: 'Revisa aprueba, con avisos menores' },
    { at: 0.75, t: 'Te toca decidir: aprobar o devolver' },
    { at: 0.88, t: 'Fusionado: los cambios ya están en tu proyecto' },
  ];

  let rootW = $state(800);
  let boardH = $state(320);
  const compact = $derived(rootW < 520);
  const CW = $derived(compact ? 176 : 214);
  const STEP = $derived(compact ? 262 : 320);
  const X0 = 28;
  const boardW = $derived(X0 * 2 + STEP * (cards.length - 1) + CW);
  const PAD = $derived(compact ? 64 : 58);
  const rowY = (i: number) => PAD + (i * Math.max(0, boardH - PAD * 2)) / 3;
  const cx = (c: Card) => X0 + c.col * STEP;
  const path = (a: Card, b: Card) => {
    const x1 = cx(a) + CW;
    const y1 = rowY(a.row);
    const x2 = cx(b);
    const y2 = rowY(b.row);
    const k = (x2 - x1) / 2;
    return `M${x1} ${y1} C${x1 + k} ${y1} ${x2 - k} ${y2} ${x2} ${y2}`;
  };

  const t = $derived(local);
  const vis = (at: number) => span(t, at, at + 0.06);
  const busy = $derived<Record<AgentId, boolean>>({
    planifica: t > 0.0 && t < 0.08,
    programa: (t >= 0.08 && t < 0.2) || (t >= 0.4 && t < 0.53),
    prueba: false,
    revisa: (t >= 0.22 && t < 0.37) || (t >= 0.55 && t < 0.68),
    decides: t >= 0.72 && t < 0.88,
  });
  const done = (r: AgentId) =>
    r === 'planifica' ? t >= 0.08 : r === 'programa' ? t >= 0.53 : r === 'revisa' ? t >= 0.68 : t >= 0.88;
  const statusOf = (r: AgentId) =>
    busy[r] ? 'Trabajando…' : done(r) ? (r === 'revisa' ? 'Listo, con avisos' : '¡Listo!') : 'En espera';
  const finished = $derived(t >= 0.88);
  const active = $derived(cards.reduce((a, c, i) => (t >= c.at ? i : a), 0));
  const step = $derived(steps.reduce((a, s, i) => (t >= s.at ? i : a), 0));

  // El tablero sigue a la tarjeta activa, salvo que la persona lo esté moviendo.
  let scroller: HTMLDivElement;
  let took = $state(false);
  let lastActive = -1;
  $effect(() => {
    const i = active;
    const w = rootW;
    if (!scroller) return;
    if (i !== lastActive) {
      lastActive = i;
      took = false;
    }
    if (took) return;
    const c = cards[i];
    const view = scroller.clientWidth;
    const target = Math.max(0, Math.min(boardW - view, cx(c) + CW / 2 - view * (w < 520 ? 0.5 : 0.55)));
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scroller.scrollTo({ left: target, behavior: calm ? 'auto' : 'smooth' });
  });

  // Arrastrar con el mouse para recorrer el tablero.
  let drag = $state<{ x: number; left: number } | null>(null);
  function down(e: PointerEvent) {
    if (e.pointerType !== 'mouse' || (e.target as HTMLElement).closest('button')) return;
    drag = { x: e.clientX, left: scroller.scrollLeft };
    took = true;
    scroller.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (!drag) return;
    scroller.scrollLeft = drag.left - (e.clientX - drag.x);
  }
  function up() {
    drag = null;
  }
</script>

<div class="flow" bind:clientWidth={rootW}>
  <div class="bar">
    <span class="chk" class:on={finished}>✓</span>
    <b class="ttl">Base técnica: TypeScript, ESLint, tokens…</b>
    <span class="st" class:ok={finished}>{finished ? 'Terminada' : 'En curso'}</span>
    <span class="file">▯ prompt_multiagente_la…</span>
    <span class="banner" style={`opacity:${span(t, 0.88, 0.95)}`}>✓ Cambios aplicados a tu proyecto</span>
  </div>

  <div class="capbar">
    {#key step}
      <p class="cap" aria-live="polite"><span class="n">{step + 1}/{steps.length}</span>{steps[step].t}</p>
    {/key}
    <span class="hint" aria-hidden="true">Arrastra para recorrer →</span>
  </div>

  <div class="body">
    <ol class="lanes">
      {#each rows as r, i}
        <li class:busy={busy[r.id]} class:done={done(r.id)} style={`top:${rowY(i)}px`}>
          <span class="ic">
            <AgentIcon id={r.id} size={24} spin={r.id === 'programa' && busy.programa} />
            {#if done(r.id)}<i>✓</i>{/if}
          </span>
          <span class="nm"><b>{r.name}</b><small>{statusOf(r.id)}</small></span>
        </li>
      {/each}
    </ol>

    <div
      class="scroller"
      class:dragging={!!drag}
      bind:this={scroller}
      bind:clientHeight={boardH}
      onpointerdown={down}
      onpointermove={move}
      onpointerup={up}
      onpointercancel={up}
      onwheel={() => (took = true)}
      role="region"
      aria-label="Tablero del flujo; se desplaza de lado"
    >
      <div class="board" style={`width:${boardW}px`}>
        {#each rows as _, i}
          <span class="guide" style={`top:${rowY(i)}px`}></span>
        {/each}

        <svg width={boardW} height={boardH} viewBox={`0 0 ${boardW} ${boardH}`} aria-hidden="true">
          <defs>
            {#each edges as e, i}
              <mask id={`${uid}-m${i}`} maskUnits="userSpaceOnUse" x="0" y="0" width={boardW} height={boardH}>
                <path
                  d={path(cards[e.from], cards[e.to])}
                  pathLength="1"
                  stroke="#fff"
                  stroke-width="8"
                  fill="none"
                  stroke-dasharray="1"
                  stroke-dashoffset={1 - span(t, e.at, e.at + 0.06)}
                />
              </mask>
            {/each}
          </defs>
          {#each edges as e, i}
            <path class="edge" class:bad={e.bad} d={path(cards[e.from], cards[e.to])} mask={`url(#${uid}-m${i})`} />
          {/each}
        </svg>

        {#each edges as e}
          {@const a = cards[e.from]}
          {@const b = cards[e.to]}
          <span
            class="elabel"
            class:bad={e.bad}
            style={`left:${(cx(a) + CW + cx(b)) / 2}px;top:${(rowY(a.row) + rowY(b.row)) / 2}px;max-width:${STEP - CW - 10}px;opacity:${span(t, e.at + 0.03, e.at + 0.06)}`}
            >{e.bad ? '↩ ' : ''}{e.label}</span
          >
        {/each}

        {#each cards as c, i}
          {@const v = vis(c.at)}
          <button
            class="card"
            class:me={c.k === 'c5'}
            class:now={i === active && !finished}
            style={`left:${cx(c)}px;top:${rowY(c.row)}px;width:${CW}px;opacity:${v};transform:translateY(calc(-50% + ${(1 - v) * 14}px))`}
            onclick={() => c.k === 'c5' && onreview()}
            tabindex={c.k === 'c5' ? 0 : -1}
          >
            <span class="hd">
              <span class="lb">{c.label}</span>
              <span class={`chip ${c.tone}`}>{c.chip}</span>
            </span>
            <span class="tx">{c.body}</span>
            {#if c.foot}<span class="ft" class:bad={c.bad}>{c.foot}</span>{/if}
          </button>
        {/each}
      </div>
    </div>

  </div>
</div>

<style>
  .flow {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 40px;
    flex: none;
    padding: 0 14px;
    border-bottom: 1px solid rgb(255 255 255 / 0.05);
    font-size: 11px;
    white-space: nowrap;
    overflow: hidden;
  }
  .chk {
    display: grid;
    place-items: center;
    width: 15px;
    height: 15px;
    flex: none;
    border-radius: 50%;
    border: 1.5px solid #5d5f63;
    color: transparent;
    font-size: 8.5px;
    font-weight: 800;
    transition: all 0.4s;
  }
  .chk.on {
    border-color: #2bd4a0;
    color: #2bd4a0;
  }
  .ttl {
    font-size: 13px;
    font-weight: 650;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }
  .st {
    padding: 2px 7px;
    border-radius: 5px;
    background: rgb(245 166 35 / 0.16);
    color: #f5a623;
    font-weight: 600;
    font-size: 10px;
  }
  .st.ok {
    background: rgb(34 197 94 / 0.14);
    color: #2bd4a0;
  }
  .file {
    padding: 2px 7px;
    border-radius: 5px;
    background: #1f2024;
    color: #b9bab5;
    font-size: 10px;
  }
  .banner {
    flex: 1;
    min-width: 0;
    padding: 5px 10px;
    border-radius: 99px;
    background: rgb(34 197 94 / 0.1);
    border: 1px solid rgb(34 197 94 / 0.35);
    color: #2bd4a0;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .body {
    position: relative;
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: 124px minmax(0, 1fr);
  }
  .lanes {
    position: relative;
    z-index: 2;
    margin: 0;
    padding: 0;
    list-style: none;
    border-right: 1px solid rgb(255 255 255 / 0.06);
    background: #17181b;
    box-shadow: 8px 0 18px -10px rgb(0 0 0 / 0.7);
  }
  .lanes li {
    position: absolute;
    left: 12px;
    right: 6px;
    display: flex;
    align-items: center;
    gap: 8px;
    transform: translateY(-50%);
  }
  .ic {
    position: relative;
    display: grid;
    place-items: center;
    flex: none;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    transition: box-shadow 0.3s;
  }
  .busy .ic {
    box-shadow: 0 0 0 1px rgb(43 212 160 / 0.4), 0 0 18px rgb(43 212 160 / 0.35);
  }
  .ic i {
    position: absolute;
    right: -2px;
    top: -2px;
    display: grid;
    place-items: center;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    background: #22c55e;
    color: #0b1a10;
    font-size: 7px;
    font-style: normal;
    font-weight: 800;
  }
  .nm {
    display: grid;
    min-width: 0;
    line-height: 1.2;
  }
  .nm b {
    font-size: 11.5px;
    font-weight: 650;
  }
  .nm small {
    font-size: 9.5px;
    color: #6f7175;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .busy .nm small,
  .done .nm small {
    color: #2bd4a0;
  }

  /* Tablero con scroll lateral */
  .scroller {
    position: relative;
    min-width: 0;
    overflow-x: auto;
    overflow-y: hidden;
    cursor: grab;
    scrollbar-width: thin;
    scrollbar-color: #3a3c42 transparent;
    background-image: radial-gradient(rgb(255 255 255 / 0.05) 1px, transparent 1px);
    background-size: 18px 18px;
    background-attachment: local;
  }
  .scroller.dragging {
    cursor: grabbing;
    user-select: none;
  }
  .scroller::-webkit-scrollbar {
    height: 6px;
  }
  .scroller::-webkit-scrollbar-thumb {
    border-radius: 6px;
    background: #3a3c42;
  }
  .board {
    position: relative;
    height: 100%;
  }
  .guide {
    position: absolute;
    left: 0;
    right: 0;
    height: 1px;
    background: rgb(255 255 255 / 0.04);
  }
  svg {
    position: absolute;
    inset: 0;
    overflow: visible;
    pointer-events: none;
  }
  .edge {
    fill: none;
    stroke: #6b6d72;
    stroke-width: 1.4;
  }
  .edge.bad {
    stroke: #f2566a;
    stroke-dasharray: 5 4;
  }
  .elabel {
    position: absolute;
    z-index: 1;
    transform: translate(-50%, -50%);
    padding: 2px 7px;
    border-radius: 10px;
    background: #222327;
    border: 1px solid rgb(255 255 255 / 0.08);
    font-size: 9.5px;
    font-weight: 600;
    line-height: 1.3;
    text-align: center;
    color: #d0d0cb;
  }
  .elabel.bad {
    background: #3a1a1f;
    border-color: rgb(242 86 106 / 0.4);
    color: #ff7d8e;
  }
  .card {
    position: absolute;
    z-index: 2;
    display: grid;
    gap: 6px;
    padding: 9px 10px;
    border-radius: 10px;
    background: #1e1f23;
    border: 1px solid rgb(255 255 255 / 0.07);
    box-shadow: 0 12px 30px -12px rgb(0 0 0 / 0.8);
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: default;
    transition:
      border-color 0.4s,
      box-shadow 0.4s;
  }
  .card.now {
    border-color: rgb(43 212 160 / 0.45);
    box-shadow:
      0 0 0 3px rgb(43 212 160 / 0.08),
      0 12px 30px -12px rgb(0 0 0 / 0.8);
  }
  .card.me {
    border-color: rgb(255 255 255 / 0.25);
    cursor: pointer;
  }
  .hd {
    display: flex;
    align-items: center;
    gap: 6px;
    justify-content: space-between;
  }
  .lb {
    font-family: var(--mono);
    font-size: 8.5px;
    letter-spacing: 0.06em;
    color: #8a8c90;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .chip {
    flex: none;
    padding: 1px 6px;
    border-radius: 4px;
    font-size: 9px;
    font-weight: 600;
    white-space: nowrap;
  }
  .chip.ok {
    background: rgb(34 197 94 / 0.14);
    color: #2bd4a0;
  }
  .chip.bad {
    background: rgb(242 86 106 / 0.16);
    color: #ff7d8e;
  }
  .chip.warn {
    background: rgb(245 166 35 / 0.16);
    color: #f5a623;
  }
  .tx {
    font-size: 10.5px;
    line-height: 1.4;
    color: #d9d9d4;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .ft {
    justify-self: start;
    padding: 1px 6px;
    border-radius: 4px;
    background: #2a2b30;
    font-family: var(--mono);
    font-size: 8.5px;
    color: #b9bab5;
  }
  .ft.bad {
    background: #3a1a1f;
    color: #ff7d8e;
  }

  /* Frase del paso actual */
  .capbar {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 30px;
    flex: none;
    padding: 0 12px;
    border-bottom: 1px solid rgb(255 255 255 / 0.05);
    background: #17181b;
  }
  .hint {
    margin-left: auto;
    flex: none;
    font-size: 9.5px;
    color: #6f7175;
  }
  .cap {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    margin: 0;
    font-size: 11px;
    color: #e4e4df;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    animation: cap 0.5s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .cap .n {
    flex: none;
    padding: 1px 6px;
    border-radius: 99px;
    background: rgb(43 212 160 / 0.14);
    color: #2bd4a0;
    font-family: var(--mono);
    font-size: 9px;
  }
  @keyframes cap {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .cap {
      animation: none;
    }
  }
  @container mc (max-width: 760px) {
    .file,
    .banner {
      display: none;
    }
    .body {
      grid-template-columns: 46px minmax(0, 1fr);
    }
    .lanes li {
      left: 8px;
    }
    .nm {
      display: none;
    }
  }
  @container mc (max-width: 560px) {
    .ttl {
      font-size: 12px;
    }
    .hint {
      display: none;
    }
  }
</style>
