<script lang="ts">
  /**
   * ERP de una distribuidora inventada: Operaciones, CRM, Finanzas y la app móvil del vendedor.
   * Recreación genérica con datos ficticios; no muestra pantallas, datos ni código de ninguna empresa.
   */
  import BrowserFrame from './BrowserFrame.svelte';
  import ScreenDeck from './ScreenDeck.svelte';
  import ErpIcon from './erp/ErpIcon.svelte';
  import ErpOrders from './erp/ErpOrders.svelte';
  import ErpPipeline from './erp/ErpPipeline.svelte';
  import ErpFinance from './erp/ErpFinance.svelte';
  import ErpSync from './erp/ErpSync.svelte';
  import { SyncModel } from './erp/sync.svelte';
  import { arrivingOrder, baseOrders } from './erp/data';
  import { panelProgress, deckState } from '../../lib/progress.svelte';

  const N = 4;
  const progress = panelProgress('erp');
  const p = $derived(progress.value);
  const deck = deckState(() => p, N);

  const modules = [
    { mod: 'Operaciones', name: 'Pedidos', icon: 'box', path: 'operaciones/pedidos' },
    { mod: 'CRM', name: 'Oportunidades', icon: 'funnel', path: 'crm/oportunidades' },
    { mod: 'Finanzas', name: 'Resumen', icon: 'chart', path: 'finanzas/resumen' },
    { mod: 'Móvil', name: 'Sincronización', icon: 'phone', path: 'movil/sincronizacion' },
  ] as const;

  // Avance de cada pantalla: la activa usa el del mazo; las demás, el que les toca según el scroll.
  const localOf = (i: number) => (i === deck.index ? deck.local : Math.min(1, Math.max(0, p * N - i)));
  const l0 = $derived(localOf(0));
  const l1 = $derived(localOf(1));
  const l2 = $derived(localOf(2));
  const l3 = $derived(localOf(3));

  const sync = new SyncModel(() => l3);
  $effect(() => () => sync.destroy());

  const arrived = $derived(l0 > 0.4);
  const orders = $derived([...sync.synced, ...(arrived ? [arrivingOrder] : []), ...baseOrders]);
  const fresh = $derived([...sync.synced.map((o) => o.id), ...(arrived ? [arrivingOrder.id] : [])]);

  let focus = $state<{ id: string; n: number } | null>(null);
  function view(id: string) {
    focus = { id, n: (focus?.n ?? 0) + 1 };
    deck.go(0);
  }

  const cur = $derived(modules[deck.index]);
  const queued = $derived(sync.phase === 'en-cola' || sync.phase === 'enviando');
</script>

<BrowserFrame url={`erp.distribuidora-demo.com/${cur.path}`}>
  <div class="shell">
    <div class="erp" style={`--i:${deck.index}`}>
      <nav class="side" aria-label="Módulos del ERP">
        <div class="brand">
          <span class="logo" aria-hidden="true">D</span>
          <span class="b-txt"><b>Distribuidora Demo</b><small>ERP · Panamá</small></span>
        </div>
        <div class="items">
          <span class="ind" aria-hidden="true"></span>
          {#each modules as m, i}
            <button
              class="item"
              aria-current={deck.index === i ? 'page' : undefined}
              onclick={() => deck.go(i)}
              aria-label={`${m.mod}: ${m.name}`}
            >
              <ErpIcon name={m.icon} size={16} />
              <span class="it-txt"><small>{m.mod}</small><b>{m.name}</b></span>
              {#if i === 0 && fresh.length > 0}
                <span class="badge warm num">+{fresh.length}</span>
              {:else if i === 3 && queued}
                <span class="badge ice num">1</span>
              {/if}
            </button>
          {/each}
        </div>
        <div class="side-note">
          <span class="me" aria-hidden="true">AD</span>
          <span><b>Admin demo</b><small>Sucursal Central</small></span>
        </div>
      </nav>

      <div class="main">
        <div class="top">
          <p class="crumb">
            <span class="c-mod">{cur.mod}</span><span class="sep">/</span><b>{cur.name}</b>
          </p>
          <span class="tag">Recreación con datos ficticios</span>
          <span class="online" class:off={!sync.online} title={sync.online ? 'Vendedores en línea' : 'Un vendedor sin señal'}></span>
        </div>
        <div class="stage">
          <ScreenDeck index={deck.index} count={N} label="Pantallas del ERP">
            {#snippet screen(i)}
              {#if i === 0}
                <ErpOrders {orders} local={l0} {fresh} {focus} />
              {:else if i === 1}
                <ErpPipeline local={l1} />
              {:else if i === 2}
                <ErpFinance local={l2} />
              {:else}
                <ErpSync model={sync} onview={view} />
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
    container: erp / inline-size;
  }
  .erp {
    display: grid;
    grid-template-columns: 188px minmax(0, 1fr);
    height: clamp(380px, 56vh, 520px);
    background: #0f1114;
    color: var(--ink);
    font-family: var(--sans);
  }

  /* Barra lateral */
  .side {
    display: flex;
    flex-direction: column;
    min-height: 0;
    padding: 14px 10px 12px;
    background: #0c0e10;
    border-right: 1px solid var(--line);
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 2px 6px 16px;
  }
  .logo {
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    flex: none;
    border-radius: 8px;
    background: linear-gradient(140deg, var(--ice), var(--ice-2));
    color: #06121e;
    font-weight: 700;
    font-size: 13px;
  }
  .b-txt {
    display: grid;
    min-width: 0;
    line-height: 1.2;
  }
  .b-txt b {
    font-size: 12.5px;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .b-txt small {
    font-size: 10.5px;
    color: var(--mut);
  }
  .items {
    position: relative;
    display: grid;
    grid-auto-rows: 46px;
    gap: 4px;
  }
  .ind {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    height: 46px;
    border-radius: 10px;
    background: #1a1e25;
    transform: translateY(calc(var(--i) * 50px));
    transition: transform 0.6s var(--ease-out);
  }
  .ind::before {
    content: '';
    position: absolute;
    left: -10px;
    top: 13px;
    bottom: 13px;
    width: 2px;
    border-radius: 2px;
    background: var(--ice);
  }
  .item {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 10px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: var(--mut);
    font: inherit;
    text-align: left;
    cursor: pointer;
    transition: color 0.25s;
  }
  .item:hover {
    color: var(--ink-2);
  }
  .item[aria-current='page'] {
    color: var(--ink);
  }
  .item[aria-current='page'] :global(svg) {
    color: var(--ice);
  }
  .it-txt {
    display: grid;
    min-width: 0;
    line-height: 1.25;
  }
  .it-txt small {
    font-family: var(--mono);
    font-size: 9.5px;
    color: #6d7075;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .it-txt b {
    font-size: 12.5px;
    font-weight: 450;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .badge {
    margin-left: auto;
    min-width: 20px;
    padding: 1px 6px;
    border-radius: 99px;
    font-size: 10.5px;
    font-weight: 600;
    text-align: center;
    animation: pop 0.4s var(--ease-out);
  }
  .badge.warm {
    background: rgb(255 122 69 / 0.16);
    color: var(--warm);
  }
  .badge.ice {
    background: rgb(143 211 255 / 0.14);
    color: var(--ice);
  }
  @keyframes pop {
    from {
      transform: scale(0.4);
      opacity: 0;
    }
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  .side-note {
    display: flex;
    align-items: center;
    gap: 9px;
    margin: auto 4px 0;
    padding-top: 12px;
    border-top: 1px solid var(--line);
  }
  .side-note > span:last-child {
    display: grid;
    line-height: 1.25;
  }
  .side-note b {
    font-size: 12px;
    font-weight: 500;
  }
  .side-note small {
    font-size: 10.5px;
    color: var(--mut);
  }

  /* Contenido */
  .main {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 12px;
    height: 46px;
    flex: none;
    padding: 0 16px 0 18px;
    border-bottom: 1px solid var(--line);
  }
  .crumb {
    flex: 1;
    min-width: 0;
    margin: 0;
    font-size: 12.5px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .c-mod {
    color: var(--mut);
  }
  .sep {
    margin: 0 8px;
    color: #4a4e55;
  }
  .crumb b {
    font-weight: 500;
  }
  .tag {
    padding: 4px 9px;
    border-radius: 99px;
    background: rgb(143 211 255 / 0.08);
    color: var(--ice);
    font-family: var(--mono);
    font-size: 10.5px;
    white-space: nowrap;
  }
  .online {
    width: 8px;
    height: 8px;
    flex: none;
    border-radius: 50%;
    background: #7ee2a8;
    box-shadow: 0 0 0 3px rgb(126 226 168 / 0.15);
    transition:
      background 0.3s,
      box-shadow 0.3s;
  }
  .online.off {
    background: var(--warm);
    box-shadow: 0 0 0 3px rgb(255 122 69 / 0.18);
  }
  .me {
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    flex: none;
    border-radius: 50%;
    background: #232830;
    color: var(--ink-2);
    font-size: 10px;
    font-weight: 600;
  }
  .stage {
    flex: 1;
    min-height: 0;
  }
  button:focus-visible {
    outline: 2px solid var(--ice-2);
    outline-offset: 2px;
  }

  /* Marco mediano (portada): barra lateral más angosta */
  @container erp (max-width: 860px) {
    .erp {
      grid-template-columns: 158px minmax(0, 1fr);
    }
    .side {
      padding-inline: 8px;
    }
    .ind::before {
      left: -8px;
    }
    .item {
      gap: 8px;
      padding: 0 8px;
    }
    .side-note,
    .b-txt small {
      display: none;
    }
    .b-txt b {
      white-space: normal;
      line-height: 1.2;
    }
    .badge {
      position: absolute;
      top: 6px;
      right: 6px;
      min-width: 0;
      padding: 0 5px;
      font-size: 9.5px;
    }
  }
  @container erp (max-width: 700px) {
    .c-mod,
    .sep {
      display: none;
    }
  }

  /* Pantalla angosta: módulos arriba, en pestañas */
  @container erp (max-width: 560px) {
    .erp {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: minmax(0, 1fr) auto;
      height: 620px;
    }
    .side {
      order: 2;
      padding: 0;
      border-right: 0;
      border-top: 1px solid var(--line);
    }
    .brand {
      display: none;
    }
    .items {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      grid-auto-rows: 52px;
      gap: 0;
    }
    .ind {
      top: 0;
      height: 2px;
      width: 25%;
      right: auto;
      border-radius: 2px;
      background: var(--ice);
      transform: translateX(calc(var(--i) * 100%));
    }
    .ind::before {
      display: none;
    }
    .item {
      flex-direction: column;
      justify-content: center;
      gap: 4px;
      padding: 0 2px;
    }
    .it-txt small {
      display: none;
    }
    .it-txt b {
      font-size: 10.5px;
      text-align: center;
    }
    .badge {
      position: absolute;
      top: 6px;
      left: calc(50% + 6px);
      margin: 0;
      min-width: 0;
      padding: 0 5px;
      font-size: 9.5px;
    }
    .top {
      height: 40px;
      padding: 0 12px;
      gap: 8px;
    }
    .me {
      display: none;
    }
  }
</style>
