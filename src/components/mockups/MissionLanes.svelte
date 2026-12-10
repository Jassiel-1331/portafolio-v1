<script lang="ts">
  import { Tween } from 'svelte/motion';
  import { linear } from 'svelte/easing';
  import BrowserFrame from './BrowserFrame.svelte';
  import ScreenDeck from './ScreenDeck.svelte';
  import Board from './mission/Board.svelte';
  import Run from './mission/Run.svelte';
  import Diff from './mission/Diff.svelte';
  import Decision from './mission/Decision.svelte';
  import { agents, path1, path2, at, type Verdict } from './mission/data';
  import { panelProgress, span, deckState } from '../../lib/progress.svelte';

  const progress = panelProgress('mission');
  const p = $derived(progress.value);
  const deck = deckState(() => p, 4);

  const screens = [
    { name: 'Tablero', crumb: 'Tablero' },
    { name: 'En vivo', crumb: 'T-14 · En vivo' },
    { name: 'Diff', crumb: 'T-14 · Diff' },
    { name: 'Decisión', crumb: 'T-14 · Decisión' },
  ];

  let reduce = $state(false);
  $effect(() => {
    reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  /* Primera vuelta: la lleva el scroll, o una repetición manual. */
  const sim = new Tween(0, { duration: 7000, easing: linear });
  let simOn = $state(false);
  const scrollT = $derived(span(p, 0.25, 0.47));
  const t1 = $derived(simOn ? sim.current : scrollT);

  /* Segunda vuelta: cuando la persona devuelve la tarea. */
  const r2 = new Tween(0, { duration: 6000, easing: linear });
  let r2On = $state(false);
  let verdict = $state<Verdict>(null);
  let returns = $state(0);
  const r2done = $derived(r2On && r2.current >= 0.88);

  const pos = $derived(r2On ? at(path2, r2.current) : at(path1, t1));
  const lane = $derived(Math.round(pos.lane));
  const running = $derived(r2On ? !r2done : t1 > 0.005 && t1 < 0.9);

  const boardLocal = $derived(span(p, 0, 0.22));
  const col14 = $derived(
    verdict === 'aprobada'
      ? 3
      : verdict === 'descartada'
        ? -1
        : r2On
          ? r2.current < 0.66
            ? 1
            : 2
          : t1 >= 0.72
            ? 2
            : t1 > 0.005 || boardLocal >= 0.25
              ? 1
              : 0,
  );
  const ready = $derived(verdict === null ? t1 >= 0.9 : verdict === 'devuelta' && r2done);

  // Si el scroll se mueve, manda el scroll; al volver al inicio todo se reinicia.
  let lastP = -1;
  $effect(() => {
    const v = p;
    if (lastP >= 0 && Math.abs(v - lastP) > 0.001) simOn = false;
    lastP = v;
    if (v < 0.01) reset();
  });

  function replay() {
    if (r2On) {
      r2.set(0, { duration: 0 });
      r2.set(1);
      return;
    }
    simOn = true;
    sim.set(0, { duration: 0 });
    sim.set(1, { duration: reduce ? 0 : 7000 });
  }
  function go(i: number) {
    deck.go(i);
    if (i === 1 && !r2On && !simOn && scrollT < 0.02) replay();
  }
  function reset() {
    verdict = null;
    r2On = false;
    returns = 0;
  }
  function giveBack() {
    verdict = 'devuelta';
    returns += 1;
    r2On = true;
    simOn = false;
    r2.set(0, { duration: 0 });
    r2.set(1, { duration: reduce ? 0 : 6000 });
    deck.go(1);
  }
</script>

<BrowserFrame url="Mission Control — Tienda demo">
  <div class="mc">
    <div class="app">
      <aside class="side">
        <div class="ws">
          <span class="logo" aria-hidden="true"></span>
          <div>
            <b>Mission Control</b>
            <span>Tienda demo</span>
          </div>
        </div>

        <nav aria-label="Secciones de Mission Control">
          {#each screens as s, i}
            <button class:on={deck.index === i} aria-current={deck.index === i ? 'page' : undefined} onclick={() => go(i)}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                {#if i === 0}
                  <rect x="2" y="2.5" width="3.2" height="11" rx="1" /><rect x="6.4" y="2.5" width="3.2" height="7" rx="1" /><rect
                    x="10.8"
                    y="2.5"
                    width="3.2"
                    height="9"
                    rx="1"
                  />
                {:else if i === 1}
                  <path d="M1.5 8h3l2-4.5 3 9 2-4.5h3" />
                {:else if i === 2}
                  <path d="M5 2v6M2 5h6M8.5 12.5h6" />
                {:else}
                  <circle cx="8" cy="8" r="6" /><path d="M5.2 8.2l2 2 3.8-4" />
                {/if}
              </svg>
              <span>{s.name}</span>
              {#if i === 1 && running}<i class="live" aria-label="En curso"></i>{/if}
              {#if i === 3 && ready}<i class="badge" aria-label="Pendiente">1</i>{/if}
            </button>
          {/each}
        </nav>

        <div class="agents">
          <p>Agentes</p>
          <ul>
            {#each agents as a, i}
              <li class:busy={running && lane === i} class:back={running && lane === 1 && i === 1 && (r2On ? r2.current < 0.34 : t1 > 0.47 && t1 < 0.59)}>
                <i></i>{a.name}
              </li>
            {/each}
          </ul>
        </div>

        <p class="mcp"><i></i>Servidor MCP</p>
      </aside>

      <main class="main">
        <div class="top">
          <span class="crumb">Tienda demo <span aria-hidden="true">/</span> <b>{screens[deck.index].crumb}</b></span>
          <span class="demo">Proyecto de ejemplo</span>
        </div>
        <div class="stage">
          <ScreenDeck index={deck.index} count={4} label="Pantallas de Mission Control">
            {#snippet screen(i, active)}
              {#if i === 0}
                <Board local={boardLocal} {col14} agent14={agents[lane].name} {reduce} onopen={() => go(1)} />
              {:else if i === 1}
                <Run
                  t1={r2On ? 1 : t1}
                  round2={r2On}
                  t2={r2.current}
                  {reduce}
                  onreplay={replay}
                  ondecide={() => go(3)}
                />
              {:else if i === 2}
                <Diff local={span(p, 0.5, 0.72)} {active} />
              {:else}
                <Decision
                  local={verdict ? 1 : span(p, 0.75, 0.92)}
                  {verdict}
                  busy={r2On && !r2done}
                  {returns}
                  {reduce}
                  onapprove={() => (verdict = 'aprobada')}
                  onreturn={giveBack}
                  ondiscard={() => (verdict = 'descartada')}
                  onreset={reset}
                  onwatch={() => go(1)}
                  onboard={() => go(0)}
                />
              {/if}
            {/snippet}
          </ScreenDeck>
        </div>
      </main>
    </div>
  </div>
</BrowserFrame>

<style>
  .mc {
    container: mc / inline-size;
  }
  .app {
    display: grid;
    grid-template-columns: 150px minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
    height: clamp(380px, 56vh, 520px);
    background: #0f1114;
    font-size: 12px;
    color: var(--ink);
  }

  /* Barra lateral */
  .side {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 12px 8px 10px;
    background: #0c0e10;
    border-right: 1px solid var(--line);
  }
  .ws {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 2px 6px;
  }
  .logo {
    flex: none;
    width: 22px;
    height: 22px;
    border-radius: 6px;
    background:
      radial-gradient(circle at 30% 30%, #fff 0 2px, transparent 2.5px),
      linear-gradient(135deg, var(--ice), var(--ice-2));
  }
  .ws div {
    display: grid;
    line-height: 1.2;
    min-width: 0;
  }
  .ws b {
    font-size: 11.5px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .ws span {
    font-size: 10px;
    color: var(--mut);
  }
  nav {
    display: grid;
    gap: 2px;
  }
  nav button {
    position: relative;
    display: flex;
    align-items: center;
    gap: 8px;
    height: 28px;
    padding: 0 8px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--mut);
    font-size: 11.5px;
    text-align: left;
    transition:
      background 0.2s,
      color 0.2s;
  }
  nav button:hover {
    color: var(--ink);
    background: rgb(236 235 230 / 0.04);
  }
  nav button.on {
    color: var(--ink);
    background: rgb(236 235 230 / 0.07);
  }
  nav svg {
    flex: none;
    width: 14px;
    height: 14px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  nav svg rect {
    fill: currentColor;
    stroke: none;
    opacity: 0.85;
  }
  .live {
    margin-left: auto;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--ice);
    animation: pulse 1.6s ease-out infinite;
  }
  .badge {
    margin-left: auto;
    display: grid;
    place-items: center;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    border-radius: 999px;
    background: var(--ice);
    color: #06121c;
    font-style: normal;
    font-size: 9.5px;
    font-weight: 600;
  }
  .agents p {
    margin: 0 8px 6px;
    font-size: 10px;
    color: #6b6e73;
  }
  .agents ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 1px;
  }
  .agents li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 3px 8px;
    font-size: 11px;
    color: var(--mut);
    transition: color 0.3s;
  }
  .agents li i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #2f343b;
    transition: background 0.3s;
  }
  .agents li.busy {
    color: var(--ink);
  }
  .agents li.busy i {
    background: var(--ice);
    animation: pulse 1.6s ease-out infinite;
  }
  .agents li.back i {
    background: var(--warm);
  }
  .mcp {
    margin: auto 8px 0;
    display: flex;
    align-items: center;
    gap: 6px;
    font-family: var(--mono);
    font-size: 9.5px;
    color: #6b6e73;
  }
  .mcp i {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #4fbf8a;
  }

  /* Área principal */
  .main {
    display: grid;
    grid-template-rows: 34px minmax(0, 1fr);
    min-width: 0;
    min-height: 0;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 0 16px;
    border-bottom: 1px solid var(--line);
  }
  .crumb {
    font-size: 11px;
    color: var(--mut);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .crumb span {
    margin: 0 3px;
    color: #4a4e55;
  }
  .crumb b {
    font-weight: 400;
    color: var(--ink-2);
  }
  .demo {
    flex: none;
    font-family: var(--mono);
    font-size: 9.5px;
    letter-spacing: 0.04em;
    color: var(--mut);
    padding: 2px 7px;
    border-radius: 4px;
    border: 1px dashed rgb(236 235 230 / 0.16);
  }
  .stage {
    min-height: 0;
  }

  @keyframes pulse {
    0% {
      box-shadow: 0 0 0 0 rgb(143 211 255 / 0.5);
    }
    100% {
      box-shadow: 0 0 0 6px rgb(143 211 255 / 0);
    }
  }

  /* Contenedor angosto: la barra lateral pasa a pestañas arriba. */
  @container mc (max-width: 560px) {
    .app {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto minmax(0, 1fr);
    }
    .side {
      padding: 6px 8px;
      border-right: 0;
      border-bottom: 1px solid var(--line);
    }
    .ws,
    .agents,
    .mcp {
      display: none;
    }
    nav {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
    nav button {
      justify-content: center;
      gap: 6px;
      height: 32px;
      padding: 0 4px;
      font-size: 11.5px;
    }
    .live,
    .badge {
      position: absolute;
      top: 4px;
      right: 4px;
      margin: 0;
    }
    .badge {
      min-width: 14px;
      height: 14px;
      font-size: 9px;
    }
    .top {
      padding: 0 14px;
    }
  }
  @media (max-width: 640px) {
    .app {
      height: 560px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .live,
    .agents li.busy i {
      animation: none;
    }
  }
</style>
