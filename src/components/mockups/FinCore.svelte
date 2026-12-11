<script lang="ts">
  /**
   * FinCore, el módulo de contabilidad y análisis financiero de Einer, desplegado en Azure.
   * La pantalla de acceso replica la pública; el resto recrea el sistema con datos de ejemplo
   * de una empresa inventada.
   */
  import BrowserFrame from './BrowserFrame.svelte';
  import ScreenDeck from './ScreenDeck.svelte';
  import Mark from './fincore/Mark.svelte';
  import Acceso from './fincore/Acceso.svelte';
  import Balance from './fincore/Balance.svelte';
  import Resultados from './fincore/Resultados.svelte';
  import Razones from './fincore/Razones.svelte';
  import Flujo from './fincore/Flujo.svelte';
  import { empresa } from './fincore/data';
  import { panelProgress, deckState } from '../../lib/progress.svelte';

  const N = 5;
  const progress = panelProgress('fincore');
  const p = $derived(progress.value);
  const deck = deckState(() => p, N);

  const paths = ['acceso', 'estados/balance-general', 'analisis/estado-de-resultados', 'analisis/razones', 'estados/flujo-de-efectivo'];
  const nav = [
    { label: 'Libro diario', screen: null, group: 'Registro' },
    { label: 'Balance general', screen: 1, group: 'Estados financieros' },
    { label: 'Flujo de efectivo', screen: 4, group: 'Estados financieros' },
    { label: 'Estado de resultados', screen: 2, group: 'Análisis' },
    { label: 'Razones', screen: 3, group: 'Análisis' },
    { label: 'Cierre del período', screen: null, group: 'Cierre' },
  ];
  const groups = [...new Set(nav.map((n) => n.group))];

  const localOf = (i: number) => (i === deck.index ? deck.local : Math.min(1, Math.max(0, p * N - i)));
  const ls = $derived(Array.from({ length: N }, (_, i) => localOf(i)));
  const inside = $derived(deck.index > 0);
</script>

<BrowserFrame url={`fincore.azurewebsites.net/${paths[deck.index]}`}>
  <div class="shell">
    <div class="fc" class:inside>
      <aside class="side" aria-label="Menú de FinCore" inert={!inside}>
        <p class="brand"><Mark size={20} /><b>FinCore</b></p>
        {#each groups as g}
          <p class="grp">{g}</p>
          {#each nav.filter((n) => n.group === g) as n}
            {#if n.screen === null}
              <span class="item off">{n.label}</span>
            {:else}
              <button class="item" aria-current={deck.index === n.screen ? 'page' : undefined} onclick={() => deck.go(n.screen!)}>
                {n.label}
              </button>
            {/if}
          {/each}
        {/each}
        <button class="out" onclick={() => deck.go(0)}>Cerrar sesión</button>
      </aside>

      <div class="main">
        <header class="top" inert={!inside}>
          <span class="co">{empresa}</span>
          <span class="per">Período <b>Dic 2026</b></span>
          <span class="demo">Datos de ejemplo</span>
          <span class="me">AD</span>
        </header>
        <nav class="tabs" aria-label="Pantallas de FinCore">
          {#each [1, 2, 3, 4] as s}
            <button aria-current={deck.index === s ? 'page' : undefined} onclick={() => deck.go(s)}>
              {['', 'Balance', 'Resultados', 'Razones', 'Flujo'][s]}
            </button>
          {/each}
        </nav>
        <div class="stage">
          <ScreenDeck index={deck.index} count={N} label="Pantallas de FinCore">
            {#snippet screen(i)}
              {#if i === 0}
                <Acceso local={ls[0]} onenter={() => deck.go(1)} />
              {:else if i === 1}
                <Balance local={ls[1]} />
              {:else if i === 2}
                <Resultados local={ls[2]} />
              {:else if i === 3}
                <Razones local={ls[3]} />
              {:else}
                <Flujo local={ls[4]} />
              {/if}
            {/snippet}
          </ScreenDeck>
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
    --f-bg: #f1f5fa;
    --f-ink: #0f1b33;
    --f-ink-2: #4a5873;
    --f-mut: #8a97ad;
    --f-line: #e4eaf3;
    --f-blue: #1f5fd0;
    --f-green: #16a34a;
    display: flex;
    height: clamp(380px, 56vh, 520px);
    background: var(--f-bg);
    color: var(--f-ink);
    font-family: var(--sans);
    color-scheme: light;
    overflow: hidden;
  }
  .side {
    flex: none;
    display: flex;
    flex-direction: column;
    gap: 2px;
    width: 172px;
    margin-left: -172px;
    padding: 12px 10px;
    background: white;
    border-right: 1px solid var(--f-line);
    transition: margin 0.7s cubic-bezier(0.76, 0, 0.24, 1);
  }
  .inside .side {
    margin-left: 0;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 7px;
    margin: 0 4px 10px;
    font-family: var(--serif);
    font-size: 15px;
  }
  .grp {
    margin: 8px 6px 2px;
    font-family: var(--mono);
    font-size: 8.5px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--f-mut);
  }
  .item {
    display: block;
    padding: 6px 8px;
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: var(--f-ink-2);
    font: 500 11.5px var(--sans);
    text-align: left;
    cursor: pointer;
    transition:
      background 0.25s,
      color 0.25s;
  }
  .item.off {
    cursor: default;
    color: var(--f-mut);
  }
  button.item:hover {
    background: #f3f6fb;
  }
  .item[aria-current='page'] {
    background: #e8f0fd;
    color: var(--f-blue);
    font-weight: 600;
  }
  .out {
    margin-top: auto;
    padding: 6px 8px;
    border: 0;
    background: transparent;
    color: var(--f-mut);
    font: 500 10.5px var(--sans);
    text-align: left;
    cursor: pointer;
  }
  .main {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
  }
  .top {
    flex: none;
    display: flex;
    align-items: center;
    gap: 12px;
    height: 40px;
    margin-top: -40px;
    padding: 0 14px;
    background: white;
    border-bottom: 1px solid var(--f-line);
    font-size: 11px;
    color: var(--f-ink-2);
    white-space: nowrap;
    transition: margin 0.7s cubic-bezier(0.76, 0, 0.24, 1);
  }
  .inside .top {
    margin-top: 0;
  }
  .co {
    font-weight: 600;
    color: var(--f-ink);
  }
  .per b {
    color: var(--f-ink);
  }
  .demo {
    margin-left: auto;
    padding: 3px 8px;
    border-radius: 99px;
    background: #eef3fc;
    color: var(--f-blue);
    font-family: var(--mono);
    font-size: 9.5px;
  }
  .me {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: var(--f-blue);
    color: white;
    font-size: 9.5px;
    font-weight: 700;
  }
  .tabs {
    display: none;
  }
  .stage {
    flex: 1;
    min-height: 0;
  }
  .stage :global(.screen:not(.active)) {
    filter: none;
    opacity: 0.4;
  }
  button:focus-visible {
    outline: 2px solid var(--f-blue);
    outline-offset: 1px;
  }
  @container fincore (max-width: 820px) {
    .per {
      display: none;
    }
  }
  /* Angosto: sin barra lateral; pestañas arriba cuando ya se entró. */
  @container fincore (max-width: 700px) {
    .fc {
      height: 600px;
    }
    .side {
      display: none;
    }
    .top {
      gap: 8px;
      padding: 0 10px;
    }
    .co {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .demo {
      display: none;
    }
    .me {
      margin-left: auto;
    }
    .inside .tabs {
      display: flex;
      gap: 4px;
      padding: 6px 8px;
      background: white;
      border-bottom: 1px solid var(--f-line);
      overflow-x: auto;
    }
    .tabs button {
      flex: none;
      padding: 5px 10px;
      border: 0;
      border-radius: 99px;
      background: transparent;
      color: var(--f-ink-2);
      font: 500 11px var(--sans);
      cursor: pointer;
    }
    .tabs button[aria-current='page'] {
      background: #e8f0fd;
      color: var(--f-blue);
      font-weight: 600;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .side,
    .top {
      transition: none;
    }
  }
</style>
