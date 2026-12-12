<script lang="ts">
  /**
   * FinCore, el sistema de contabilidad y análisis financiero de Einer, desplegado en Azure.
   * Recrea sus pantallas con el caso real que resuelve (Industrias Plásticas Altamira, S.A.);
   * en cada pantalla se puede ver, y se asoma sola un momento, un recorte de una captura real.
   */
  import BrowserFrame from './BrowserFrame.svelte';
  import ScreenDeck from './ScreenDeck.svelte';
  import Mark from './fincore/Mark.svelte';
  import Caso from './fincore/Caso.svelte';
  import Captura from './fincore/Captura.svelte';
  import Analisis from './fincore/Analisis.svelte';
  import Razones from './fincore/Razones.svelte';
  import Flujo from './fincore/Flujo.svelte';
  import { empresa, ruta } from './fincore/data';
  import { panelProgress, deckState } from '../../lib/progress.svelte';
  import realCaso from '../../assets/real/fincore-caso.webp';
  import realCuadre from '../../assets/real/fincore-cuadre.webp';
  import realGraficos from '../../assets/real/fincore-graficos.webp';
  import realRazones from '../../assets/real/fincore-razones.webp';
  import realFlujo from '../../assets/real/fincore-flujo.webp';

  const N = 5;
  const progress = panelProgress('fincore');
  const p = $derived(progress.value);
  const deck = deckState(() => p, N);
  const localOf = (i: number) => (i === deck.index ? deck.local : Math.min(1, Math.max(0, p * N - i)));
  const ls = $derived(Array.from({ length: N }, (_, i) => localOf(i)));

  const paths = ['caso', 'procesos/captura', 'caso/horizontal-vertical', 'caso/razones', 'caso/flujo-efectivo'];
  const crumbs = ['Menú del caso', 'Captura de datos', 'Horizontal y vertical', 'Razones financieras', 'Flujo de efectivo'];
  const tabs = ['Menú del caso', 'Captura', 'Horiz. y vert.', 'Razones', 'Flujo'];
  const capturas = [
    { img: realCaso, alt: 'Captura real de FinCore: ruta del caso con sus 7 pasos y los indicadores de 2025' },
    { img: realCuadre, alt: 'Captura real de FinCore: franja de cuadre de la captura 2025 con la marca CUADRA' },
    { img: realGraficos, alt: 'Captura real de FinCore: gráficos del análisis vertical 2024 frente a 2025' },
    { img: realRazones, alt: 'Captura real de FinCore: tabla de razones de liquidez con semáforo y conclusión' },
    { img: realFlujo, alt: 'Captura real de FinCore: tarjetas del estado de flujo de efectivo 2025' },
  ];
  const extra = ['Consultas', 'Procesos', 'Parámetros', 'Seguridad'];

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
  const peek = $derived(!reduce && deck.local > 0.84 && deck.local < 0.98);
  const real = $derived(realManual ?? peek);
  const go = (i: number) => deck.go(i);

  // En angosto las pestañas se desplazan: mantener visible la activa sin mover la página.
  let tabsEl: HTMLElement | undefined = $state();
  $effect(() => {
    const i = deck.index;
    const nav = tabsEl;
    const b = nav?.children[i] as HTMLElement | undefined;
    if (!nav || !b || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollTo({ left: b.offsetLeft - nav.offsetLeft - 8, behavior: reduce ? 'auto' : 'smooth' });
  });
</script>

<BrowserFrame url={`fincore.azurewebsites.net/${paths[deck.index]}`}>
  <div class="shell">
    <div class="fc">
      <header class="top">
        <p class="brand">
          <Mark size={22} />
          <span class="bt"><b>FinCore</b><small>{empresa}</small></span>
        </p>
        <span class="search" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="11" height="11"><circle cx="7" cy="7" r="4.6" /><path d="m10.5 10.5 3.5 3.5" /></svg>
          Buscar cuenta o reporte<kbd>Ctrl K</kbd>
        </span>
        <span class="per"><i aria-hidden="true">‹</i>Noviembre 2026<em>Cerrado</em><i aria-hidden="true">›</i></span>
        <span class="me">
          <span class="av" aria-hidden="true">EM</span>
          <span class="who"><b>Einer Mosquera</b><small>Administrador</small></span>
        </span>
      </header>

      <div class="body">
        <aside class="side" aria-label="Menú de FinCore">
          <span class="item off"><svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M2 13V8m4 5V4m4 9V7m4 6V2" /></svg>Tablero financiero</span>
          <p class="grp">Caso Altamira</p>
          <button class="item" aria-current={deck.index === 0 ? 'page' : undefined} onclick={() => go(0)}>Menú del caso</button>
          {#each ruta as r}
            {#if r.screen === null}
              <span class="item step off"><span class="n">{r.n}</span><span class="tx">{r.largo}</span></span>
            {:else}
              <button class="item step" aria-current={deck.index === r.screen ? 'page' : undefined} onclick={() => go(r.screen)}>
                <span class="n">{r.n}</span><span class="tx">{r.largo}</span>
              </button>
            {/if}
          {/each}
          <span class="sep" aria-hidden="true"></span>
          {#each extra as e}
            <span class="item off more">{e}<i aria-hidden="true">›</i></span>
          {/each}
        </aside>

        <div class="main">
          <div class="bar">
            <p class="crumb"><span>Inicio</span><i aria-hidden="true">›</i><span>Caso Altamira</span><i aria-hidden="true">›</i><b>{crumbs[deck.index]}</b></p>
            <nav class="tabs" aria-label="Pantallas de FinCore" bind:this={tabsEl}>
              {#each tabs as t, i}
                <button aria-current={deck.index === i ? 'page' : undefined} onclick={() => go(i)}>{t}</button>
              {/each}
            </nav>
            <button class="real-btn" class:on={real} aria-pressed={real} onclick={() => (realManual = !real)}>
              <span class="dot" aria-hidden="true"></span><span class="lg">{real ? 'Ver recreación' : 'Ver captura real'}</span><span class="sh">{real ? 'Recreación' : 'Real'}</span>
            </button>
          </div>

          <div class="stage">
            <ScreenDeck index={deck.index} count={N} label="Pantallas de FinCore">
              {#snippet screen(i)}
                {#if i === 0}
                  <Caso local={ls[0]} ongo={go} />
                {:else if i === 1}
                  <Captura local={ls[1]} />
                {:else if i === 2}
                  <Analisis local={ls[2]} />
                {:else if i === 3}
                  <Razones local={ls[3]} />
                {:else}
                  <Flujo local={ls[4]} />
                {/if}
              {/snippet}
            </ScreenDeck>

            <div class="real" class:show={real} aria-hidden={!real}>
              <figure>
                <img src={capturas[deck.index].img.src} alt={capturas[deck.index].alt} />
              </figure>
              <span class="tag">Captura real de FinCore · {crumbs[deck.index]}</span>
            </div>
          </div>

          <footer class="foot">
            <span>Período: <b>Noviembre 2026 · Cerrado</b></span>
            <span>Moneda: <b>USD</b></span>
            <span>Usuario: <b>einer (Administrador)</b></span>
            <span class="sec">Sesión protegida · cookie HttpOnly</span>
          </footer>
        </div>
      </div>
    </div>
  </div>
</BrowserFrame>

<style>
  .shell {
    container: fincore / inline-size;
  }
  .fc {
    --f-bg: #f2f5fa;
    --f-ink: #0f1b33;
    --f-ink-2: #4a5873;
    --f-mut: #8a97ad;
    --f-line: #e4eaf3;
    --f-blue: #1f5bd6;
    --f-green: #2e7d32;
    display: flex;
    flex-direction: column;
    height: clamp(400px, 58vh, 540px);
    background: var(--f-bg);
    color: var(--f-ink);
    font-family: var(--sans);
    color-scheme: light;
    overflow: hidden;
  }

  /* Cabecera azul sólida, como la app. */
  .top {
    flex: none;
    display: flex;
    align-items: center;
    gap: 12px;
    height: 42px;
    padding: 0 12px;
    background: var(--f-blue);
    color: white;
    white-space: nowrap;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
    margin: 0;
  }
  .bt {
    display: flex;
    flex-direction: column;
    min-width: 0;
    line-height: 1.15;
  }
  .bt b {
    font-size: 13px;
    font-weight: 700;
  }
  .bt small {
    max-width: 150px;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 8.5px;
    color: #d6e2fb;
  }
  .search {
    display: flex;
    align-items: center;
    gap: 6px;
    flex: 1 1 auto;
    min-width: 0;
    max-width: 230px;
    padding: 5px 8px;
    border-radius: 7px;
    background: rgb(255 255 255 / 0.14);
    color: #d6e2fb;
    font-size: 10px;
    overflow: hidden;
  }
  .search svg {
    flex: none;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
  }
  kbd {
    margin-left: auto;
    padding: 1px 4px;
    border-radius: 3px;
    background: rgb(255 255 255 / 0.16);
    font: 500 8px var(--mono);
  }
  .per {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-left: auto;
    padding: 4px 8px;
    border-radius: 99px;
    background: rgb(255 255 255 / 0.14);
    font-size: 10px;
    font-weight: 600;
  }
  .per i {
    font-style: normal;
    color: #d6e2fb;
  }
  .per em {
    padding: 1px 6px;
    border-radius: 99px;
    background: white;
    color: var(--f-blue);
    font-style: normal;
    font-size: 8.5px;
    font-weight: 700;
  }
  .me {
    display: flex;
    align-items: center;
    gap: 7px;
  }
  .av {
    display: grid;
    place-items: center;
    width: 25px;
    height: 25px;
    border-radius: 50%;
    background: white;
    color: var(--f-blue);
    font-size: 9.5px;
    font-weight: 700;
  }
  .who {
    display: flex;
    flex-direction: column;
    line-height: 1.15;
  }
  .who b {
    font-size: 10.5px;
    font-weight: 600;
  }
  .who small {
    font-size: 8.5px;
    color: #d6e2fb;
  }

  .body {
    flex: 1;
    min-height: 0;
    display: flex;
  }

  /* Barra lateral blanca. */
  .side {
    flex: none;
    display: flex;
    flex-direction: column;
    gap: 1px;
    width: 172px;
    padding: 9px 8px;
    background: white;
    border-right: 1px solid var(--f-line);
    overflow-y: auto;
    scrollbar-width: none;
  }
  .grp {
    margin: 7px 6px 2px;
    font-size: 8.5px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--f-mut);
  }
  .item {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    padding: 4px 7px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--f-ink-2);
    font: 500 10.5px var(--sans);
    text-align: left;
    white-space: nowrap;
    cursor: pointer;
    transition:
      background 0.25s,
      color 0.25s;
  }
  .item svg {
    flex: none;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
  }
  .item.off {
    cursor: default;
  }
  .step.off {
    color: var(--f-mut);
  }
  .item .n {
    flex: none;
    display: grid;
    place-items: center;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    background: #eef2f8;
    font-size: 8px;
    font-weight: 700;
  }
  .item .tx {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  button.item:hover {
    background: #f3f6fb;
  }
  .item[aria-current='page'] {
    background: #e8f0fd;
    color: var(--f-blue);
    font-weight: 600;
  }
  .item[aria-current='page'] .n {
    background: var(--f-blue);
    color: white;
  }
  .sep {
    margin: 5px 6px;
    border-top: 1px solid var(--f-line);
  }
  .more i {
    margin-left: auto;
    font-style: normal;
    color: var(--f-mut);
  }

  .main {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
  }
  .bar {
    flex: none;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 14px 0;
    min-width: 0;
  }
  .crumb {
    display: flex;
    align-items: center;
    gap: 4px;
    margin: 0;
    font-size: 9.5px;
    color: var(--f-mut);
    white-space: nowrap;
  }
  .crumb i {
    font-style: normal;
  }
  .crumb b {
    color: var(--f-ink);
    font-weight: 600;
  }
  .tabs {
    display: flex;
    gap: 3px;
    min-width: 0;
    margin-left: auto;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .tabs button {
    flex: none;
    padding: 3px 8px;
    border: 0;
    border-radius: 99px;
    background: white;
    box-shadow: 0 0 0 1px #dfe6f1;
    color: var(--f-ink-2);
    font: 500 9.5px var(--sans);
    cursor: pointer;
  }
  .tabs button[aria-current='page'] {
    background: var(--f-blue);
    box-shadow: none;
    color: white;
    font-weight: 600;
  }
  .real-btn {
    flex: none;
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 3px 9px;
    border: 1px solid #cfdcf3;
    border-radius: 99px;
    background: white;
    color: var(--f-blue);
    font: 600 9.5px var(--sans);
    cursor: pointer;
    white-space: nowrap;
  }
  .real-btn.on {
    background: #e7f4e8;
    border-color: #b9dcbb;
    color: var(--f-green);
  }
  .real-btn .sh {
    display: none;
  }
  .real-btn .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
  }

  .stage {
    position: relative;
    flex: 1;
    min-height: 0;
  }
  .stage :global(.screen:not(.active)) {
    filter: none;
    opacity: 0.4;
  }

  /* Recorte de una captura real, sobre la recreación. */
  .real {
    position: absolute;
    inset: 0;
    z-index: 3;
    display: grid;
    place-items: center;
    padding: 14px 14px 40px;
    background: var(--f-bg);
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
  figure {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    min-height: 0;
    margin: 0;
  }
  .real img {
    display: block;
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    border-radius: 8px;
    background: white;
    box-shadow:
      0 0 0 1px #dfe6f1,
      0 10px 30px -12px rgb(15 27 51 / 0.35);
  }
  .tag {
    position: absolute;
    left: 14px;
    bottom: 12px;
    max-width: calc(100% - 28px);
    padding: 4px 10px;
    border-radius: 99px;
    background: var(--f-blue);
    color: white;
    font-size: 10px;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .foot {
    flex: none;
    display: flex;
    align-items: center;
    gap: 14px;
    height: 24px;
    padding: 0 14px;
    border-top: 1px solid var(--f-line);
    background: white;
    font-size: 8.5px;
    color: var(--f-mut);
    white-space: nowrap;
    overflow: hidden;
  }
  .foot b {
    color: var(--f-ink-2);
    font-weight: 600;
  }
  .sec {
    margin-left: auto;
    color: var(--f-green);
  }
  button:focus-visible {
    outline: 2px solid var(--f-blue);
    outline-offset: 1px;
  }

  @container fincore (max-width: 900px) {
    .who {
      display: none;
    }
    .crumb span,
    .crumb i {
      display: none;
    }
  }
  @container fincore (max-width: 820px) {
    .side {
      width: 150px;
    }
    .search {
      max-width: 150px;
    }
    .foot span:nth-child(3) {
      display: none;
    }
  }
  /* Angosto: sin barra lateral; las pestañas mandan. */
  @container fincore (max-width: 700px) {
    .fc {
      height: 600px;
    }
    .side,
    .search,
    .bt small,
    .foot,
    .crumb {
      display: none;
    }
    .top {
      gap: 8px;
      padding: 0 10px;
    }
    .bar {
      padding: 7px 10px 0;
      gap: 6px;
    }
    .tabs {
      margin-left: 0;
      flex: 1;
    }
    .real {
      padding: 10px 10px 40px;
    }
  }
  @container fincore (max-width: 420px) {
    .per {
      font-size: 9px;
      gap: 4px;
    }
    .real-btn .lg {
      display: none;
    }
    .real-btn .sh {
      display: inline;
    }
  }
  /* Muy angosto: el recorte se ve a escala legible y se desplaza de lado. */
  @container fincore (max-width: 480px) {
    figure {
      place-items: center start;
      overflow-x: auto;
    }
    .real img {
      max-width: none;
      max-height: none;
      width: 680px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .real,
    .item {
      transition: none;
    }
  }
</style>
