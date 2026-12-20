<script lang="ts">
  /**
   * Mission Control, la app de escritorio de Einer (Go + Wails + Svelte 5).
   * Recreación animada de sus pantallas reales; en cada una se puede ver (y aparece sola un momento)
   * un recorte de una captura real de la app.
   */
  import DesktopFrame from './DesktopFrame.svelte';
  import ScreenDeck from './ScreenDeck.svelte';
  import Home from './mission/Home.svelte';
  import Project from './mission/Project.svelte';
  import Flow from './mission/Flow.svelte';
  import Review from './mission/Review.svelte';
  import { panelProgress, deckState } from '../../lib/progress.svelte';
  import realProyectos from '../../assets/real/mission-proyectos.webp';
  import realEquipo from '../../assets/real/mission-equipo.webp';
  import realFlujo from '../../assets/real/mission-flujo.webp';
  import realCambios from '../../assets/real/mission-cambios.webp';
  import realResultado from '../../assets/real/mission-resultado.webp';

  const N = 4;
  const progress = panelProgress('mission');
  const p = $derived(progress.value);
  const deck = deckState(() => p, N);
  const localOf = (i: number) => (i === deck.index ? deck.local : Math.min(1, Math.max(0, p * N - i)));

  let reduce = $state(false);
  $effect(() => {
    reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Captura real: el botón la fija; si no, se asoma sola al final de cada pantalla.
  let realManual = $state<boolean | null>(null);
  let lastIndex = 0;
  $effect(() => {
    const i = deck.index;
    if (i !== lastIndex) {
      lastIndex = i;
      realManual = null;
    }
  });
  const peek = $derived(!reduce && deck.local > 0.8 && deck.local < 0.97);
  const real = $derived(realManual ?? peek);

  const go = (i: number) => deck.go(i);
  const crumbs = ['Inicio', 'Pomodoro (demo)', 'Base técnica', 'Tu revisión'];
  // Pasos del recorrido, visibles en la barra de título para saber dónde estás.
  const pasos = ['Tus proyectos', 'El equipo', 'El flujo', 'Tu revisión'];
</script>

{#snippet toggle()}
  <nav class="steps" aria-label="Recorrido de la demo">
    {#each pasos as paso, i}
      <button class:on={deck.index === i} class:past={deck.index > i} aria-current={deck.index === i ? 'step' : undefined} onclick={() => go(i)}>
        <span class="sn">{i + 1}</span><span class="sl">{paso}</span>
      </button>
    {/each}
  </nav>
  <button class="real-btn" class:on={real} aria-pressed={real} onclick={() => (realManual = !real)}>
    <span class="dot" aria-hidden="true"></span>{real ? 'Ver recreación' : 'Ver captura real'}
  </button>
{/snippet}

<DesktopFrame title="Mission Control" extra={toggle}>
  <div class="mc">
    <div class="app">
      <aside class="side">
        <div class="brand"><span class="av" aria-hidden="true"></span><b>Mission Control</b></div>
        <button class="nav" class:on={deck.index === 0} onclick={() => go(0)}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 7.5L8 3l5.5 4.5V13h-11z" /></svg>Inicio<i class="badge">1</i>
        </button>
        <p class="lbl">PROYECTOS</p>
        <ul>
          <li>
            <span class="pt grey"></span>PAGINA DE CINE
          </li>
          {#if deck.index >= 2}
            <li class="sub">
              <button class="on" onclick={() => go(2)}><span class="ok">✓</span>Base técnica: TypeScrip…</button>
            </li>
            <li class="sub"><span class="ok">✓</span>Inicializar proyecto React…</li>
            <li class="sub add">+ Nueva tarea</li>
          {/if}
          <li><span class="pt grey"></span>Cartelera de cine</li>
          <li>
            <button class:on={deck.index === 1} onclick={() => go(1)}><span class="pt spin"></span>Pomodoro (demo)</button>
          </li>
          {#if deck.index === 1}
            <li class="sub"><span class="pt spin sm"></span>Resumen del día</li>
            <li class="sub"><span class="ok">✓</span>Descanso largo y aviso s…</li>
            <li class="sub"><span class="ok">✓</span>Construir la primera versi…</li>
          {/if}
          <li class="add">+ Nuevo proyecto</li>
        </ul>
        <div class="foot">
          <span class="sw" aria-hidden="true"><i></i></span><b>Modo sencillo</b>
        </div>
      </aside>

      <main class="main">
        <ScreenDeck index={deck.index} count={N} label="Pantallas de Mission Control">
          {#snippet screen(i)}
            {#if i === 0}
              <Home local={localOf(0)} onopen={() => go(1)} />
            {:else if i === 1}
              <Project local={localOf(1)} onopen={() => go(2)} />
            {:else if i === 2}
              <Flow local={localOf(2)} onreview={() => go(3)} />
            {:else}
              <Review local={localOf(3)} onboard={() => go(0)} />
            {/if}
          {/snippet}
        </ScreenDeck>

        <div class="real" class:show={real} aria-hidden={!real}>
          {#if deck.index === 0}
            <img src={realProyectos.src} alt="Captura real: pantalla Tus proyectos de Mission Control" class="fit" />
          {:else if deck.index === 1}
            <img src={realEquipo.src} alt="Captura real: el equipo de agentes en Mission Control" class="fit" />
          {:else if deck.index === 2}
            <img src={realFlujo.src} alt="Captura real: flujo de una tarea con revisión y corrección" class="cover" />
          {:else}
            <div class="duo">
              <img src={realResultado.src} alt="Captura real: tarea aprobada y fusionada" />
              <img src={realCambios.src} alt="Captura real: panel de cambios de la tarea" />
            </div>
          {/if}
          <span class="tag">Captura real de la app · {crumbs[deck.index]}</span>
        </div>
      </main>
    </div>
  </div>
</DesktopFrame>

<style>
  .mc {
    container: mc / inline-size;
  }
  .app {
    display: grid;
    grid-template-columns: 172px minmax(0, 1fr);
    height: clamp(380px, 56vh, 520px);
    background: #141518;
    color: #f1f1ee;
    font-family: var(--sans);
  }
  .side {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-height: 0;
    padding: 12px 8px 10px;
    background: #18191c;
    border-right: 1px solid rgb(255 255 255 / 0.05);
    font-size: 11.5px;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 2px 6px 12px;
    font-size: 13px;
  }
  .av {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #d9d9d6, #6d6e70);
  }
  button {
    font: inherit;
    color: inherit;
  }
  .nav,
  li button {
    display: flex;
    align-items: center;
    gap: 7px;
    width: 100%;
    padding: 6px 8px;
    border: 1px solid transparent;
    border-radius: 7px;
    background: none;
    text-align: left;
    cursor: pointer;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .nav.on,
  li button.on {
    background: #222327;
    border-color: rgb(255 255 255 / 0.07);
    font-weight: 650;
  }
  .nav svg {
    width: 13px;
    height: 13px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.4;
  }
  .badge {
    margin-left: auto;
    display: grid;
    place-items: center;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    background: #f5a623;
    color: #1d1405;
    font-size: 9px;
    font-style: normal;
    font-weight: 700;
  }
  .lbl {
    margin: 12px 8px 4px;
    font-family: var(--mono);
    font-size: 9px;
    letter-spacing: 0.12em;
    color: #8a8c90;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 1px;
  }
  li {
    display: flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
    padding: 5px 8px;
    color: #d7d7d2;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  li:has(button) {
    padding: 0;
  }
  li.sub {
    margin-left: 12px;
    padding-left: 10px;
    border-left: 1px solid rgb(255 255 255 / 0.08);
    font-size: 10.5px;
    animation: drop 0.35s ease-out;
  }
  li.sub button {
    padding: 4px 6px;
  }
  .add {
    color: #8a8c90;
  }
  .pt {
    flex: none;
    width: 7px;
    height: 7px;
    border-radius: 50%;
  }
  .pt.grey {
    background: #55575b;
  }
  .pt.spin {
    width: 10px;
    height: 10px;
    border: 1.6px solid #f5a623;
    border-right-color: transparent;
    animation: rot 1s linear infinite;
  }
  .pt.spin.sm {
    width: 8px;
    height: 8px;
  }
  .ok {
    flex: none;
    display: grid;
    place-items: center;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    border: 1.3px solid #2bd4a0;
    color: #2bd4a0;
    font-size: 6.5px;
    font-weight: 800;
  }
  .foot {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: auto;
    padding: 10px 6px 0;
    border-top: 1px solid rgb(255 255 255 / 0.06);
  }
  .sw {
    position: relative;
    width: 26px;
    height: 14px;
    border-radius: 99px;
    background: #22c55e;
  }
  .sw i {
    position: absolute;
    right: 2px;
    top: 2px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #fff;
  }
  .main {
    position: relative;
    min-width: 0;
    min-height: 0;
  }
  .main :global(.screen:not(.active)) {
    filter: none;
    opacity: 0.15;
  }
  .real {
    position: absolute;
    inset: 0;
    z-index: 3;
    display: grid;
    place-items: center;
    background: #0e0f11;
    opacity: 0;
    visibility: hidden;
    transition:
      opacity 0.45s,
      visibility 0.45s;
  }
  .real.show {
    opacity: 1;
    visibility: visible;
  }
  .real img {
    display: block;
  }
  .fit {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
  .cover {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 0 0;
  }
  .duo {
    display: grid;
    grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
    gap: 10px;
    align-items: start;
    width: 100%;
    height: 100%;
    padding: 14px;
    overflow: hidden;
  }
  .duo img {
    width: 100%;
    border-radius: 6px;
  }
  .tag {
    position: absolute;
    max-width: calc(100% - 24px);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    left: 12px;
    bottom: 12px;
    padding: 4px 10px;
    border-radius: 99px;
    background: rgb(20 21 24 / 0.9);
    border: 1px solid rgb(43 212 160 / 0.45);
    color: #2bd4a0;
    font-size: 10.5px;
    font-weight: 600;
  }
  .steps {
    display: flex;
    align-items: center;
    gap: 2px;
    margin-right: 10px;
    padding: 2px;
    border-radius: 99px;
    background: #141518;
    border: 1px solid rgb(255 255 255 / 0.06);
  }
  .steps button {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 2px 8px 2px 3px;
    border: 0;
    border-radius: 99px;
    background: none;
    color: #8a8c90;
    font-size: 10.5px;
    cursor: pointer;
    white-space: nowrap;
    transition:
      background 0.4s,
      color 0.4s;
  }
  .steps button.on {
    background: #26272c;
    color: #f1f1ee;
  }
  .sn {
    display: grid;
    place-items: center;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    background: #26272c;
    font-family: var(--mono);
    font-size: 8.5px;
    transition: background 0.4s, color 0.4s;
  }
  .past .sn {
    background: rgb(43 212 160 / 0.18);
    color: #2bd4a0;
  }
  .on .sn {
    background: #f25f73;
    color: #fff;
  }
  /* Transición entre pantallas más pausada y sin restos de la anterior. */
  .main :global(.track) {
    transition-duration: 1.1s;
  }
  .real-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-right: 6px;
    padding: 3px 9px;
    border: 1px solid rgb(255 255 255 / 0.12);
    border-radius: 99px;
    background: #222327;
    color: #d7d7d2;
    font-size: 10.5px;
    cursor: pointer;
    white-space: nowrap;
  }
  .real-btn.on {
    border-color: rgb(43 212 160 / 0.5);
    color: #2bd4a0;
  }
  .real-btn .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #2bd4a0;
  }
  button:focus-visible {
    outline: 2px solid #f25f73;
    outline-offset: 2px;
  }
  @keyframes rot {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes drop {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pt.spin,
    li.sub {
      animation: none;
    }
  }
  @container win (max-width: 900px) {
    .steps button:not(.on) .sl {
      display: none;
    }
    .steps button:not(.on) {
      padding: 2px 3px;
    }
  }
  @container win (max-width: 560px) {
    .steps {
      margin-right: 4px;
    }
    .steps .sl {
      display: none;
    }
    .steps button {
      padding: 2px 3px;
    }
  }
  @container mc (max-width: 760px) {
    .app {
      grid-template-columns: minmax(0, 1fr);
    }
    .side {
      display: none;
    }
  }
  @container mc (max-width: 560px) {
    .app {
      height: 460px;
    }

    .steps {
    display: flex;
    align-items: center;
    gap: 2px;
    margin-right: 10px;
    padding: 2px;
    border-radius: 99px;
    background: #141518;
    border: 1px solid rgb(255 255 255 / 0.06);
  }
  .steps button {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 2px 8px 2px 3px;
    border: 0;
    border-radius: 99px;
    background: none;
    color: #8a8c90;
    font-size: 10.5px;
    cursor: pointer;
    white-space: nowrap;
    transition:
      background 0.4s,
      color 0.4s;
  }
  .steps button.on {
    background: #26272c;
    color: #f1f1ee;
  }
  .sn {
    display: grid;
    place-items: center;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    background: #26272c;
    font-family: var(--mono);
    font-size: 8.5px;
    transition: background 0.4s, color 0.4s;
  }
  .past .sn {
    background: rgb(43 212 160 / 0.18);
    color: #2bd4a0;
  }
  .on .sn {
    background: #f25f73;
    color: #fff;
  }
  /* Transición entre pantallas más pausada y sin restos de la anterior. */
  .main :global(.track) {
    transition-duration: 1.1s;
  }
  .real-btn {
      font-size: 9.5px;
      padding: 2px 7px;
    }
  }
</style>
