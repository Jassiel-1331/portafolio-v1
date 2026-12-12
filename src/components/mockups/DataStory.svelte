<script lang="ts">
  /**
   * Panamá Económico (PEIP): mini consola del flujo de datos.
   * Cuatro pantallas internas que se deslizan con el scroll o con la navegación lateral:
   * extracción → modelo estrella → tablero → asistente RAG.
   * Nombres de tablas, scrapers y modelos tomados del repositorio del proyecto; las series son de ejemplo.
   */
  import BrowserFrame from './BrowserFrame.svelte';
  import ScreenDeck from './ScreenDeck.svelte';
  import { panelProgress, deckState } from '../../lib/progress.svelte';
  import Extraccion from './datos/Extraccion.svelte';
  import Modelo from './datos/Modelo.svelte';
  import Tablero from './datos/Tablero.svelte';
  import Asistente from './datos/Asistente.svelte';

  const progress = panelProgress('datos');
  const p = $derived(progress.value);
  const deck = deckState(() => p, 4);

  const pantallas = [
    { label: 'Extracción', hint: 'scrapers/', ruta: 'ingesta' },
    { label: 'Modelo', hint: 'dos estrellas', ruta: 'modelo' },
    { label: 'Tablero', hint: 'Power BI', ruta: 'tablero' },
    { label: 'Asistente', hint: 'RAG local', ruta: 'asistente' },
  ];

  /** Avance de cada pantalla: completa si ya se pasó, local si es la actual, 0 si viene después. */
  const stage = (i: number) => (deck.index > i ? 1 : deck.index === i ? deck.local : 0);
</script>

<BrowserFrame url={`localhost:8000/peip/${pantallas[deck.index].ruta}`}>
  <div class="app">
    <aside class="side">
      <div class="brand">
        <span class="logo" aria-hidden="true">
          <svg viewBox="0 0 16 16"><path d="M2 13 6 8l3 3 5-7" /></svg>
        </span>
        <span class="bt"><b>PEIP</b><small>Panamá Económico</small></span>
      </div>

      <nav aria-label="Secciones de la plataforma">
        {#each pantallas as s, i}
          <button
            class:on={deck.index === i}
            aria-current={deck.index === i ? 'page' : undefined}
            onclick={() => deck.go(i)}
          >
            <span class="ic" aria-hidden="true">
              <svg viewBox="0 0 16 16">
                {#if i === 0}
                  <path d="M8 2.5v7M4.8 6.6 8 9.8l3.2-3.2M3 13h10" />
                {:else if i === 1}
                  <circle cx="8" cy="8" r="2" /><circle cx="3" cy="3.5" r="1.3" /><circle cx="13" cy="3.5" r="1.3" /><circle cx="8" cy="13.5" r="1.3" /><path d="M6.6 6.6 4 4.5M9.4 6.6 12 4.5M8 10v2.2" />
                {:else if i === 2}
                  <path d="M3.5 13V9M8 13V3.5M12.5 13V6.5" />
                {:else}
                  <path d="M2.8 3.5h10.4v7.2H7.2L4.4 13v-2.3H2.8z" />
                {/if}
              </svg>
            </span>
            <span class="l">{s.label}<small>{s.hint}</small></span>
            <span class="bar" aria-hidden="true"><i style={`transform:scaleX(${stage(i)})`}></i></span>
          </button>
        {/each}
      </nav>

      <div class="foot">
        <span class="live" aria-hidden="true"></span>
        <span>Pipeline local<br /><small>run_all.py</small></span>
      </div>
    </aside>

    <div class="main">
      <header class="top">
        <p class="crumb">
          <span>PEIP</span><span class="sep" aria-hidden="true">/</span><b>{pantallas[deck.index].label}</b>
        </p>
        <span class="tag">datos de ejemplo</span>
        <div class="arrows">
          <button aria-label="Pantalla anterior" disabled={deck.index === 0} onclick={() => deck.go(deck.index - 1)}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
          </button>
          <button aria-label="Pantalla siguiente" disabled={deck.index === 3} onclick={() => deck.go(deck.index + 1)}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
          </button>
        </div>
      </header>

      <div class="stage">
        <ScreenDeck index={deck.index} count={4} label="Pantallas de Panamá Económico">
          {#snippet screen(i, active)}
            {#if i === 0}
              <Extraccion t={stage(0)} />
            {:else if i === 1}
              <Modelo t={stage(1)} />
            {:else if i === 2}
              <Tablero t={stage(2)} />
            {:else}
              <Asistente t={stage(3)} {active} />
            {/if}
          {/snippet}
        </ScreenDeck>
      </div>
    </div>
  </div>
</BrowserFrame>

<style>
  .app {
    container: app / inline-size;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    height: clamp(380px, 56vh, 520px);
    background: #0f1114;
    font-family: var(--sans);
    color: var(--ink);
    font-size: 13px;
  }
  button {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    cursor: pointer;
  }
  button:focus-visible {
    outline: 2px solid var(--ice);
    outline-offset: 2px;
  }

  /* Barra lateral */
  .side {
    width: 172px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 16px 10px 14px;
    background: #0c0e11;
    border-right: 1px solid var(--line);
    min-width: 0;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 6px;
  }
  .logo {
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    border-radius: 7px;
    background: linear-gradient(140deg, #1d3a5c, #12203a);
    flex: none;
  }
  .logo svg {
    width: 15px;
    height: 15px;
    fill: none;
    stroke: var(--ice);
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .bt {
    display: flex;
    flex-direction: column;
    line-height: 1.15;
    min-width: 0;
  }
  .bt b {
    font-weight: 600;
    letter-spacing: 0.02em;
  }
  .bt small {
    color: var(--mut);
    font-size: 11px;
    white-space: nowrap;
  }
  nav {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  nav button {
    position: relative;
    display: grid;
    grid-template-columns: 22px 1fr;
    align-items: center;
    gap: 6px;
    padding: 8px 8px 10px;
    border-radius: 8px;
    text-align: left;
    color: var(--mut);
    transition:
      background 0.3s,
      color 0.3s;
  }
  nav button:hover {
    background: rgb(255 255 255 / 0.03);
    color: var(--ink-2);
  }
  nav button.on {
    background: #181b20;
    color: var(--ink);
  }
  .ic {
    display: grid;
    place-items: center;
  }
  .ic svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  nav button.on .ic {
    color: var(--ice);
  }
  .l {
    display: flex;
    flex-direction: column;
    line-height: 1.2;
    font-size: 13px;
    min-width: 0;
  }
  .l small {
    font-family: var(--mono);
    font-size: 10px;
    color: var(--mut);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .bar {
    position: absolute;
    left: 36px;
    right: 10px;
    bottom: 4px;
    height: 2px;
    border-radius: 2px;
    background: rgb(255 255 255 / 0.05);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    background: var(--ice);
    transform-origin: left;
    transition: transform 0.4s var(--ease-out);
  }
  .foot {
    margin-top: auto;
    display: flex;
    gap: 9px;
    align-items: flex-start;
    padding: 0 8px;
    font-size: 11.5px;
    color: var(--ink-2);
    line-height: 1.35;
  }
  .foot small {
    font-family: var(--mono);
    font-size: 10px;
    color: var(--mut);
  }
  .live {
    width: 7px;
    height: 7px;
    margin-top: 4px;
    border-radius: 50%;
    background: #5fd39a;
    box-shadow: 0 0 0 3px rgb(95 211 154 / 0.15);
    flex: none;
  }

  /* Contenido */
  .main {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    min-width: 0;
    min-height: 0;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 12px;
    height: 42px;
    padding: 0 14px 0 18px;
    border-bottom: 1px solid var(--line);
  }
  .crumb {
    margin: 0;
    display: flex;
    gap: 8px;
    align-items: baseline;
    color: var(--mut);
    font-size: 12.5px;
    min-width: 0;
    white-space: nowrap;
  }
  .crumb b {
    color: var(--ink);
    font-weight: 500;
  }
  .sep {
    opacity: 0.5;
  }
  .tag {
    margin-left: auto;
    font-family: var(--mono);
    font-size: 10px;
    letter-spacing: 0.03em;
    padding: 3px 8px;
    border-radius: 99px;
    color: var(--warm);
    background: rgb(255 122 69 / 0.1);
    white-space: nowrap;
  }
  .arrows {
    display: flex;
    gap: 2px;
  }
  .arrows button {
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    border-radius: 6px;
    color: var(--ink-2);
  }
  .arrows button:hover:not(:disabled) {
    background: rgb(255 255 255 / 0.05);
  }
  .arrows button:disabled {
    opacity: 0.3;
    cursor: default;
  }
  .arrows svg {
    width: 14px;
    height: 14px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .stage {
    min-height: 0;
    height: 100%;
  }

  /* Marco angosto (p. ej. en la portada): la barra lateral se vuelve un riel de iconos. */
  @media (min-width: 641px) {
    @container app (max-width: 820px) {
      .side {
        width: 66px;
        padding: 14px 6px;
      }
      .brand {
        justify-content: center;
        padding: 0;
      }
      .bt,
      .l small,
      .foot > span:last-child {
        display: none;
      }
      nav button {
        grid-template-columns: 1fr;
        justify-items: center;
        gap: 3px;
        padding: 8px 2px 11px;
      }
      .l {
        font-size: 9.5px;
        align-items: center;
      }
      .bar {
        left: 14px;
        right: 14px;
      }
      .foot {
        justify-content: center;
        padding: 0;
      }
    }
  }

  @media (max-width: 640px) {
    .app {
      grid-template-columns: 1fr;
      grid-template-rows: auto minmax(0, 1fr);
      height: 660px;
    }
    .side {
      width: auto;
      flex-direction: row;
      gap: 0;
      padding: 6px;
      border-right: 0;
      border-bottom: 1px solid var(--line);
    }
    .brand,
    .foot {
      display: none;
    }
    nav {
      flex-direction: row;
      flex: 1;
    }
    nav button {
      flex: 1;
      grid-template-columns: 1fr;
      justify-items: center;
      gap: 2px;
      padding: 6px 2px 9px;
      text-align: center;
    }
    .l {
      font-size: 12px;
      align-items: center;
    }
    .l small {
      display: none;
    }
    .bar {
      left: 10px;
      right: 10px;
    }
    .top {
      padding: 0 8px 0 12px;
      height: 38px;
    }
  }
</style>
