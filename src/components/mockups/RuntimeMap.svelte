<script lang="ts">
  /**
   * Runescope como mini app: importar un repo, construirlo aislado, ver su Runtime Map
   * y someterlo a pruebas de carga. Las pantallas avanzan con el scroll y también con clics.
   * Todas las cifras son datos de ejemplo.
   */
  import BrowserFrame from './BrowserFrame.svelte';
  import ScreenDeck from './ScreenDeck.svelte';
  import Icon from './runescope/Icon.svelte';
  import ImportScreen from './runescope/ImportScreen.svelte';
  import BuildScreen from './runescope/BuildScreen.svelte';
  import MapScreen from './runescope/MapScreen.svelte';
  import LoadScreen from './runescope/LoadScreen.svelte';
  import { LAB } from './runescope/data';
  import { panelProgress, deckState } from '../../lib/progress.svelte';

  const progress = panelProgress('runescope');
  const p = $derived(progress.value);
  const N = 4;
  const deck = deckState(() => p, N);

  const screens = [
    { id: 'importar', label: 'Importar', short: 'Importar', icon: 'import' },
    { id: 'construir', label: 'Construir', short: 'Construir', icon: 'build' },
    { id: 'mapa', label: 'Runtime Map', short: 'Mapa', icon: 'map' },
    { id: 'carga', label: 'Pruebas de carga', short: 'Carga', icon: 'load' },
  ] as const;

  /** Avance local de la pantalla i: las anteriores quedan completas y las siguientes, por empezar. */
  const lf = (i: number) => (i === deck.index ? deck.local : i < deck.index ? 1 : 0);

  const built = $derived(p >= 0.49 || deck.index >= 2 || (deck.index === 1 && deck.local >= 0.95));
  const started = $derived(built || p >= 0.125 || deck.index >= 1 || deck.local >= 0.5);
  const status = $derived(built ? 'live' : started ? 'build' : 'idle');
  const statusLabel = $derived(status === 'live' ? 'En marcha' : status === 'build' ? 'Construyendo' : 'Sin construir');
</script>

<BrowserFrame url={`runescope.app/acme/${LAB}/${screens[deck.index].id}`}>
  <div class="app">
    <header class="top">
      <span class="logo" aria-hidden="true">
        <svg viewBox="0 0 20 20" width="18" height="18"><path d="M10 1.5 18 6v8l-8 4.5L2 14V6l8-4.5Z" /><path d="M10 6v8M6.5 8 10 10l3.5-2" /></svg>
      </span>
      <nav class="crumbs" aria-label="Ruta">
        <span class="c-org">acme</span>
        <span class="sep">/</span>
        <span class="c-lab">{LAB}</span>
        <span class="sep">/</span>
        {#key deck.index}
          <span class="c-here">{screens[deck.index].label}</span>
        {/key}
      </nav>
      <span class="status {status}" aria-live="polite"><i></i>{statusLabel}</span>
    </header>

    <div class="body">
      <nav class="side" aria-label="Secciones del Lab">
        <div class="lab">
          <span class="lab-k">Lab</span>
          <b>{LAB}</b>
          <span class="branch">main · 5 servicios</span>
        </div>
        <div class="items">
          {#each screens as s, i}
            <button aria-label={s.label} class:on={deck.index === i} aria-current={deck.index === i ? 'page' : undefined} onclick={() => deck.go(i)}>
              <Icon name={s.icon} size={15} />
              <span class="lbl">{s.label}</span><span class="lbl-s" aria-hidden="true">{s.short}</span>
              {#if i < 2 && (i === 0 ? started : built)}<span class="done"><Icon name="check" size={12} /></span>{/if}
            </button>
          {/each}
        </div>
        <div class="foot">
          <span class:on={built}><i></i>{built ? '5 contenedores' : 'Sin contenedores'}</span>
          <span>red propia</span>
        </div>
      </nav>

      <div class="stage">
        <ScreenDeck index={deck.index} count={N} label="Pantallas de Runescope">
          {#snippet screen(i)}
            {#if i === 0}
              <ImportScreen t={lf(0)} onImport={() => deck.go(1)} />
            {:else if i === 1}
              <BuildScreen t={lf(1)} />
            {:else if i === 2}
              <MapScreen t={lf(2)} />
            {:else}
              <LoadScreen t={lf(3)} />
            {/if}
          {/snippet}
        </ScreenDeck>
      </div>
    </div>
  </div>
</BrowserFrame>

<style>
  .app {
    display: flex;
    flex-direction: column;
    height: clamp(380px, 56vh, 520px);
    background: #0f1114;
    color: var(--ink);
    font-family: var(--sans);
  }

  .top {
    display: flex;
    align-items: center;
    gap: 12px;
    height: 40px;
    flex: none;
    padding: 0 14px;
    border-bottom: 1px solid var(--line);
  }
  .logo {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: linear-gradient(140deg, rgb(143 211 255 / 0.22), rgb(62 123 255 / 0.12));
  }
  .logo svg {
    fill: none;
    stroke: var(--ice);
    stroke-width: 1.4;
    stroke-linejoin: round;
  }
  .crumbs {
    display: flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
    font-size: 12.5px;
    white-space: nowrap;
  }
  .c-org {
    color: var(--mut);
  }
  .c-lab {
    color: var(--ink-2);
  }
  .sep {
    color: rgb(154 156 159 / 0.4);
  }
  .c-here {
    color: var(--ink);
    overflow: hidden;
    text-overflow: ellipsis;
    animation: crumb 0.45s var(--ease-out);
  }
  @keyframes crumb {
    from {
      opacity: 0;
      transform: translateX(6px);
    }
  }
  .status {
    margin-left: auto;
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    height: 22px;
    padding: 0 9px;
    border-radius: 99px;
    font-family: var(--mono);
    font-size: 10.5px;
    color: var(--mut);
    background: rgb(236 235 230 / 0.05);
    transition:
      color 0.4s,
      background 0.4s;
  }
  .status i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
  }
  .status.build {
    color: var(--warm);
    background: rgb(255 122 69 / 0.1);
  }
  .status.build i {
    animation: pulse 1.1s ease-in-out infinite;
  }
  .status.live {
    color: #7ee0a8;
    background: rgb(126 224 168 / 0.08);
  }
  .status.live i {
    box-shadow: 0 0 8px #7ee0a8;
  }
  @keyframes pulse {
    50% {
      opacity: 0.25;
    }
  }

  .body {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: 166px minmax(0, 1fr);
  }
  .side {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 14px 10px 12px;
    background: #0c0e10;
    border-right: 1px solid var(--line);
    min-width: 0;
  }
  .lab {
    display: grid;
    gap: 1px;
    padding: 2px 8px 0;
  }
  .lab-k {
    font-family: var(--mono);
    font-size: 9.5px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--mut);
  }
  .lab b {
    font-weight: 500;
    font-size: 13.5px;
  }
  .branch {
    font-family: var(--mono);
    font-size: 10px;
    color: var(--mut);
  }
  .items {
    display: grid;
    gap: 2px;
  }
  .items button {
    position: relative;
    display: flex;
    align-items: center;
    gap: 9px;
    height: 32px;
    padding: 0 8px;
    border: 0;
    border-radius: 7px;
    background: none;
    color: var(--mut);
    font: 13px var(--sans);
    text-align: left;
    cursor: pointer;
    transition:
      background 0.25s,
      color 0.25s;
  }
  .items button:hover {
    color: var(--ink);
    background: rgb(236 235 230 / 0.03);
  }
  .items button.on {
    color: var(--ink);
    background: rgb(143 211 255 / 0.08);
  }
  .items button.on::before {
    content: '';
    position: absolute;
    left: -10px;
    top: 8px;
    bottom: 8px;
    width: 2px;
    border-radius: 2px;
    background: var(--ice);
  }
  .items button.on :global(svg) {
    color: var(--ice);
  }
  .items button:focus-visible {
    outline: 2px solid var(--ice);
    outline-offset: -2px;
  }
  .lbl {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .lbl-s {
    display: none;
  }
  .done {
    margin-left: auto;
    display: flex;
    color: #7ee0a8;
    animation: pop 0.4s var(--ease-out);
  }
  @keyframes pop {
    from {
      opacity: 0;
      scale: 0.5;
    }
  }
  .foot {
    margin-top: auto;
    display: grid;
    gap: 4px;
    padding: 10px 8px 0;
    border-top: 1px solid var(--line);
    font-family: var(--mono);
    font-size: 10px;
    color: var(--mut);
  }
  .foot span {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .foot i {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #3a3f46;
    transition: background 0.4s;
  }
  .foot .on {
    color: var(--ink-2);
  }
  .foot .on i {
    background: #7ee0a8;
  }
  .foot span:last-child {
    padding-left: 11px;
  }

  .stage {
    min-width: 0;
    min-height: 0;
  }

  @media (max-width: 900px) and (min-width: 641px) {
    .body {
      grid-template-columns: 52px minmax(0, 1fr);
    }
    .lab,
    .lbl,
    .done,
    .foot {
      display: none;
    }
    .items button {
      justify-content: center;
      padding: 0;
    }
  }

  @media (max-width: 640px) {
    .app {
      height: auto;
    }
    .top {
      padding: 0 10px;
      gap: 8px;
    }
    .c-org,
    .c-org + .sep {
      display: none;
    }
    .crumbs {
      font-size: 11.5px;
    }
    .status {
      font-size: 10px;
      padding: 0 7px;
    }
    .body {
      display: flex;
      flex-direction: column;
    }
    .side {
      padding: 6px;
      border-right: 0;
      border-bottom: 1px solid var(--line);
    }
    .lab,
    .foot,
    .done {
      display: none;
    }
    .items {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
    .items button {
      flex-direction: column;
      justify-content: center;
      gap: 3px;
      height: 46px;
      padding: 0 2px;
      font-size: 10.5px;
    }
    .items button.on::before {
      left: 30%;
      right: 30%;
      top: auto;
      bottom: -6px;
      width: auto;
      height: 2px;
    }
    .lbl {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    .lbl-s {
      display: block;
    }
    .stage {
      height: 540px;
    }
  }
</style>
