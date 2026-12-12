<script lang="ts">
  /**
   * ERP de inventario y activos de una empresa inventada ("Nodo ERP"), en tema claro.
   * Recreación con datos ficticios: no muestra nombres, logos ni datos de ninguna empresa real.
   */
  import BrowserFrame from './BrowserFrame.svelte';
  import ScreenDeck from './ScreenDeck.svelte';
  import Icon from './erp-suite/Icon.svelte';
  import Inicio from './erp-suite/Inicio.svelte';
  import Articulos from './erp-suite/Articulos.svelte';
  import Activo from './erp-suite/Activo.svelte';
  import Depreciacion from './erp-suite/Depreciacion.svelte';
  import { panelProgress, deckState } from '../../lib/progress.svelte';

  /** `at` fija el progreso (0..1) para mostrar una pantalla quieta, sin depender del scroll. */
  let { at }: { at?: number } = $props();

  const N = 4;
  const progress = panelProgress('erp');
  const p = $derived(at ?? progress.value);
  const deck = deckState(() => p, N);

  const nav = [
    { label: 'Inicio', menu: false, screen: 0, path: 'inicio' },
    { label: 'Parámetros', menu: true, screen: 1, path: 'parametros/articulos' },
    { label: 'Procesos', menu: true, screen: 2, path: 'procesos/activos-fijos/000347' },
    { label: 'Consultas', menu: true, screen: 3, path: 'consultas/depreciacion' },
  ];

  const localOf = (i: number) => (i === deck.index ? deck.local : Math.min(1, Math.max(0, p * N - i)));
  const l0 = $derived(localOf(0));
  const l1 = $derived(localOf(1));
  const l2 = $derived(localOf(2));
  const l3 = $derived(localOf(3));
  const cur = $derived(nav[deck.index]);
</script>

<BrowserFrame url={`erp.empresa-demo.com/${cur.path}`}>
  <div class="shell">
    <div class="suite">
      <header class="top">
        <span class="brand">
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="2" y="2" width="9" height="9" rx="2.5" fill="#2563EB" />
            <rect x="13" y="13" width="9" height="9" rx="2.5" fill="#0E9F9A" />
            <circle cx="17.5" cy="6.5" r="4" fill="none" stroke="#2563EB" stroke-width="2" />
            <path d="M6.5 13v4.5h4.5" fill="none" stroke="#0E9F9A" stroke-width="2" stroke-linecap="round" />
          </svg>
          <b>Nodo<span>ERP</span></b>
        </span>
        <span class="org"><Icon name="building" size={14} /> 1 | Empresa Demo</span>
        <span class="search"><Icon name="search" size={13} />Buscar pantallas y ayuda<kbd>Ctrl + J</kbd></span>
        <span class="period"><Icon name="calendar" size={13} />Periodo contable: <b>2026 - Dic</b></span>
        <span class="chat"><Icon name="chat" size={15} /></span>
        <span class="me"><i>AD</i><b>Ana Demo</b></span>
      </header>

      <nav class="menu" aria-label="Menú del ERP">
        <button class="mod" tabindex="-1">Módulo <Icon name="chevron" size={12} /></button>
        {#each nav as n}
          <button aria-current={deck.index === n.screen ? 'page' : undefined} onclick={() => deck.go(n.screen)}>
            {n.label}{#if n.menu}<Icon name="chevron" size={12} />{/if}
          </button>
        {/each}
        <span class="fake">Recreación con datos ficticios</span>
      </nav>

      <div class="stage">
        <ScreenDeck index={deck.index} count={N} label="Pantallas del ERP">
          {#snippet screen(i)}
            {#if i === 0}
              <Inicio local={l0} />
            {:else if i === 1}
              <Articulos local={l1} />
            {:else if i === 2}
              <Activo local={l2} />
            {:else}
              <Depreciacion local={l3} />
            {/if}
          {/snippet}
        </ScreenDeck>
      </div>
    </div>
  </div>
</BrowserFrame>

<style>
  .shell {
    container: suite / inline-size;
  }
  .suite {
    --s-bg: #f6f8fb;
    --s-card: #ffffff;
    --s-ink: #0f172a;
    --s-ink-2: #475569;
    --s-mut: #94a3b8;
    --s-line: #e2e8f0;
    --s-blue: #1f6feb;
    --s-blue-2: #2563eb;
    display: grid;
    grid-template-rows: auto auto minmax(0, 1fr);
    height: clamp(380px, 56vh, 520px);
    background: var(--s-bg);
    color: var(--s-ink);
    font-family: var(--sans);
    color-scheme: light;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 14px;
    height: 44px;
    padding: 0 14px;
    background: white;
    border-bottom: 1px solid var(--s-line);
    font-size: 11px;
    color: var(--s-ink-2);
    white-space: nowrap;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 7px;
  }
  .brand b {
    font-size: 15px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--s-ink);
  }
  .brand b span {
    margin-left: 2px;
    font-weight: 500;
    color: var(--s-blue-2);
  }
  .org,
  .period {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .period b {
    color: var(--s-ink);
    font-weight: 500;
  }
  .search {
    display: flex;
    align-items: center;
    gap: 7px;
    flex: 1;
    max-width: 290px;
    height: 28px;
    margin: 0 auto;
    padding: 0 6px 0 10px;
    border: 1px solid var(--s-line);
    border-radius: 9px;
    color: var(--s-mut);
  }
  kbd {
    margin-left: auto;
    padding: 1px 6px;
    border-radius: 5px;
    background: #f1f5f9;
    font-family: var(--mono);
    font-size: 9.5px;
    color: var(--s-ink-2);
  }
  .chat {
    display: grid;
    color: var(--s-ink-2);
  }
  .me {
    display: flex;
    align-items: center;
    gap: 7px;
  }
  .me i {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: #eef2ff;
    border: 1px solid #c7d2fe;
    font-style: normal;
    font-size: 9.5px;
    font-weight: 600;
    color: #4338ca;
  }
  .me b {
    font-weight: 600;
    color: var(--s-ink);
    text-transform: uppercase;
  }
  .menu {
    position: relative;
    display: flex;
    justify-content: center;
    gap: 6px;
    height: 36px;
    background: white;
    border-bottom: 1px solid var(--s-line);
  }
  .menu button {
    position: relative;
    display: flex;
    align-items: center;
    gap: 3px;
    padding: 0 10px;
    border: 0;
    background: none;
    font: inherit;
    font-size: 12px;
    color: var(--s-ink);
    cursor: pointer;
  }
  .menu button::after {
    content: '';
    position: absolute;
    left: 10px;
    right: 10px;
    bottom: 4px;
    height: 2px;
    border-radius: 2px;
    background: var(--s-blue-2);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .menu button[aria-current='page'] {
    color: var(--s-blue-2);
  }
  .menu button[aria-current='page']::after {
    transform: none;
  }
  .menu .mod {
    cursor: default;
  }
  .fake {
    position: absolute;
    right: 12px;
    top: 50%;
    translate: 0 -50%;
    padding: 2px 8px;
    border-radius: 99px;
    background: #f1f5f9;
    font-family: var(--mono);
    font-size: 9.5px;
    color: var(--s-mut);
  }
  .stage {
    min-height: 0;
  }
  button:focus-visible {
    outline: 2px solid var(--s-blue-2);
    outline-offset: -2px;
  }
  /* El ScreenDeck desenfoca las pantallas inactivas; en claro basta con atenuarlas. */
  .stage :global(.screen:not(.active)) {
    filter: none;
    opacity: 0.4;
  }

  @container suite (max-width: 1000px) {
    .org,
    .chat {
      display: none;
    }
  }
  @container suite (max-width: 860px) {
    .period,
    .me b,
    .fake {
      display: none;
    }
    .menu {
      justify-content: flex-start;
      padding-left: 4px;
    }
  }
  @container suite (max-width: 560px) {
    .suite {
      height: 600px;
    }
    .top {
      gap: 10px;
      padding: 0 10px;
    }
    .search {
      max-width: none;
      font-size: 0;
    }
    .search kbd {
      display: none;
    }
    .menu {
      gap: 0;
      overflow: hidden;
    }
    .menu .mod {
      display: none;
    }
    .menu button {
      flex: 1;
      justify-content: center;
      padding: 0 4px;
      font-size: 11px;
    }
    .menu button :global(svg) {
      display: none;
    }
  }
</style>
