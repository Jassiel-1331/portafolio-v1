<script lang="ts">
  import { fly } from 'svelte/transition';
  import { flip } from 'svelte/animate';
  import { cubicOut } from 'svelte/easing';
  import ErpIcon from './ErpIcon.svelte';
  import { ESTADOS, addMin, money, totalOf, type Estado, type Pedido } from './data';

  interface Props {
    orders: Pedido[];
    local: number;
    /** Pedidos recién llegados desde la app móvil (se resaltan). */
    fresh: string[];
    /** Pedido que se pide abrir desde otra pantalla. */
    focus: { id: string; n: number } | null;
  }
  let { orders, local, fresh, focus }: Props = $props();

  const filters = ['Todos', ...ESTADOS] as const;
  type Filter = (typeof filters)[number];
  let filter = $state<Filter>('Todos');
  let query = $state('');
  let selected = $state<string | null>(null);
  let touched = $state(false);
  let overrides = $state<Record<string, Estado>>({});

  const withState = $derived(orders.map((o) => ({ ...o, estado: overrides[o.id] ?? o.estado })));
  const counts = $derived(
    Object.fromEntries(filters.map((f) => [f, f === 'Todos' ? withState.length : withState.filter((o) => o.estado === f).length])),
  );
  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const visible = $derived.by(() => {
    const q = norm(query.trim());
    return withState.filter(
      (o) => (filter === 'Todos' || o.estado === filter) && (!q || norm(`${o.id} ${o.client} ${o.zona}`).includes(q)),
    );
  });
  const dayTotal = $derived(withState.reduce((s, o) => s + totalOf(o), 0));

  // Mientras nadie toca la tabla, el pedido que llega se abre solo para mostrar su detalle.
  const autoOpen = $derived(!touched && local > 0.7 && local < 1 && fresh.length > 0 ? fresh[0] : null);
  const openId = $derived(selected ?? autoOpen);
  const open = $derived(withState.find((o) => o.id === openId) ?? null);

  let lastFocus = 0;
  $effect(() => {
    if (focus && focus.n !== lastFocus) {
      lastFocus = focus.n;
      filter = 'Todos';
      query = '';
      selected = focus.id;
      touched = true;
    }
  });

  function pick(id: string) {
    touched = true;
    selected = openId === id ? null : id;
  }
  function close() {
    touched = true;
    selected = null;
  }
  function advance(o: Pedido) {
    const i = ESTADOS.indexOf(o.estado);
    if (i < ESTADOS.length - 1) overrides[o.id] = ESTADOS[i + 1];
  }
  const stepTimes = [0, 14, 52, 118];
</script>

<div class="orders">
  <header class="head">
    <div>
      <h4>Pedidos de hoy</h4>
      <p class="sub">
        <span class="num">{withState.length}</span> pedidos · <span class="num">{money.format(dayTotal)}</span>
      </p>
    </div>
    <label class="search">
      <ErpIcon name="search" size={14} />
      <input
        type="search"
        placeholder="Buscar cliente o pedido"
        aria-label="Buscar pedidos"
        bind:value={query}
        oninput={() => (touched = true)}
      />
    </label>
  </header>

  <div class="chips" role="group" aria-label="Filtrar por estado">
    {#each filters as f}
      <button
        class="chip"
        data-st={f}
        aria-pressed={filter === f}
        onclick={() => {
          filter = f;
          touched = true;
        }}
      >
        {f}<span class="num">{counts[f]}</span>
      </button>
    {/each}
  </div>

  <div class="table">
    <div class="row th" aria-hidden="true">
      <span>Pedido</span>
      <span>Cliente</span>
      <span class="c-time">Hora</span>
      <span class="r">Total</span>
      <span>Estado</span>
    </div>
    <div class="body" data-lenis-prevent>
      {#each visible as o (o.id)}
        <button
          class="row tr"
          class:fresh={fresh.includes(o.id)}
          class:sel={openId === o.id}
          aria-label={`${o.id}, ${o.client}, ${money.format(totalOf(o))}, ${o.estado}`}
          onclick={() => pick(o.id)}
          animate:flip={{ duration: 450, easing: cubicOut }}
          in:fly={{ y: -14, duration: 500, easing: cubicOut }}
        >
          <span class="c-id">
            <span class="src" title={o.origen === 'movil' ? 'Desde la app móvil' : 'Desde la web'}>
              <ErpIcon name={o.origen === 'movil' ? 'phone' : 'web'} size={13} />
            </span>
            <span class="mono">{o.id}</span>
          </span>
          <span class="c-client">
            <b>{o.client}</b>
            <small>{o.zona}<span class="m-only">&nbsp;· {o.id} · {o.hora}</span></small>
          </span>
          <span class="c-time mono">{o.hora}</span>
          <span class="r num c-total">{money.format(totalOf(o))}</span>
          <span class="c-st"><span class="pill" data-st={o.estado}>{o.estado}</span></span>
        </button>
      {:else}
        <p class="empty">Ningún pedido coincide con «{query || filter}».</p>
      {/each}
    </div>
  </div>

  {#if fresh.length > 0 && local > 0.4 && local < 0.72 && !touched}
    <div class="toast" transition:fly={{ y: -10, duration: 400 }}>
      <span class="ping"></span>
      Nuevo pedido desde la app móvil · <b class="mono">{fresh[0]}</b>
    </div>
  {/if}

  <aside class="drawer" class:on={!!open} aria-label="Detalle del pedido" inert={!open}>
    {#if open}
      <div class="d-head">
        <div>
          <p class="mono d-id">{open.id}</p>
          <h5>{open.client}</h5>
          <p class="sub">
            {open.zona} · {open.origen === 'movil' ? 'App móvil del vendedor' : 'Portal web'}
          </p>
        </div>
        <button class="icon-btn" onclick={close} aria-label="Cerrar detalle"><ErpIcon name="close" size={14} /></button>
      </div>
      <ul class="lines">
        {#each open.lines as l}
          <li>
            <span class="l-prod">{l.prod}</span>
            <span class="num mut">{l.qty} × {money.format(l.price)}</span>
            <b class="num">{money.format(l.qty * l.price)}</b>
          </li>
        {/each}
      </ul>
      <div class="d-total"><span>Total</span><b class="num">{money.format(totalOf(open))}</b></div>
      <ol class="timeline">
        {#each ESTADOS as st, i}
          {@const done = i <= ESTADOS.indexOf(open.estado)}
          <li class:done class:now={st === open.estado}>
            <span class="dot"></span>
            <span>{st}</span>
            <span class="mono mut">{done ? addMin(open.hora, stepTimes[i]) : '—'}</span>
          </li>
        {/each}
      </ol>
      {#if open.estado !== 'Despachado'}
        <button class="primary" onclick={() => advance(open)}>
          Pasar a «{ESTADOS[ESTADOS.indexOf(open.estado) + 1]}»
        </button>
      {/if}
    {/if}
  </aside>
</div>

<style>
  .orders {
    position: relative;
    height: 100%;
    display: flex;
    flex-direction: column;
    padding: 16px 18px 10px;
  }
  .head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
  }
  h4 {
    margin: 0;
    font-size: 17px;
    font-weight: 500;
    letter-spacing: -0.01em;
  }
  .sub {
    margin: 2px 0 0;
    font-size: 12px;
    color: var(--mut);
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  .mono {
    font-family: var(--mono);
    font-size: 11.5px;
  }
  .mut {
    color: var(--mut);
  }
  .search {
    display: flex;
    align-items: center;
    gap: 8px;
    width: min(240px, 46%);
    height: 32px;
    padding: 0 10px;
    border-radius: 8px;
    background: #181b20;
    color: var(--mut);
    transition: box-shadow 0.2s;
  }
  .search:focus-within {
    box-shadow: 0 0 0 1px var(--ice-2);
  }
  .search input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    font-size: 12.5px;
  }
  .search input::placeholder {
    color: #6d7075;
  }
  .search input::-webkit-search-cancel-button {
    filter: invert(0.6);
  }

  .chips {
    display: flex;
    gap: 6px;
    margin: 12px 0 8px;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .chip {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 28px;
    padding: 0 10px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--mut);
    font: inherit;
    font-size: 12px;
    white-space: nowrap;
    cursor: pointer;
    transition:
      background 0.2s,
      color 0.2s;
  }
  .chip span {
    font-size: 11px;
    color: #6d7075;
  }
  .chip:hover {
    color: var(--ink);
    background: #16191e;
  }
  .chip[aria-pressed='true'] {
    background: #1d222a;
    color: var(--ink);
  }
  .chip[aria-pressed='true'] span {
    color: var(--ice);
  }

  .table {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
  .row {
    display: grid;
    grid-template-columns: 104px minmax(0, 1fr) 54px 96px 92px;
    align-items: center;
    gap: 10px;
    padding: 0 10px;
  }
  .th {
    height: 26px;
    font-family: var(--mono);
    font-size: 10.5px;
    color: #6d7075;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .body {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: #2a2e34 transparent;
  }
  .tr {
    width: 100%;
    min-height: 44px;
    border: 0;
    border-top: 1px solid var(--line);
    background: transparent;
    color: var(--ink);
    font: inherit;
    font-size: 13px;
    text-align: left;
    cursor: pointer;
    transition: background 0.2s;
  }
  .tr:hover {
    background: #15181d;
  }
  .tr.sel {
    background: #1a1f27;
  }
  .tr.fresh {
    animation: flash 2.4s var(--ease-out);
  }
  .tr.fresh .mono {
    color: var(--warm);
  }
  @keyframes flash {
    0%,
    30% {
      background: rgb(255 122 69 / 0.14);
    }
  }
  .r {
    text-align: right;
  }
  .c-id {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--ink-2);
  }
  .src {
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    border-radius: 6px;
    background: #181b20;
    color: var(--mut);
    flex: none;
  }
  .fresh .src {
    color: var(--warm);
    background: rgb(255 122 69 / 0.12);
  }
  .c-client {
    display: grid;
    min-width: 0;
  }
  .c-client b,
  .c-client small {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .c-client b {
    font-weight: 450;
  }
  .c-client small {
    font-size: 11px;
    color: var(--mut);
  }
  .m-only {
    display: none;
  }
  .c-time {
    color: var(--mut);
  }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 11.5px;
    padding: 3px 9px 3px 8px;
    border-radius: 999px;
    background: #1b1f24;
    color: var(--ink-2);
    white-space: nowrap;
  }
  .pill::before {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
  }
  .pill[data-st='Nuevo'] {
    background: rgb(255 122 69 / 0.12);
    color: var(--warm);
  }
  .pill[data-st='Preparando'] {
    background: rgb(233 196 106 / 0.1);
    color: #e9c46a;
  }
  .pill[data-st='En ruta'] {
    background: rgb(143 211 255 / 0.1);
    color: var(--ice);
  }
  .pill[data-st='Despachado'] {
    background: rgb(126 226 168 / 0.1);
    color: #7ee2a8;
  }
  .empty {
    padding: 28px 10px;
    margin: 0;
    color: var(--mut);
    font-size: 13px;
  }

  .toast {
    position: absolute;
    top: 14px;
    left: 50%;
    translate: -50% 0;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    border-radius: 999px;
    background: #1d2128;
    box-shadow: 0 12px 30px -10px rgb(0 0 0 / 0.7);
    font-size: 12px;
    white-space: nowrap;
    z-index: 3;
  }
  .toast b {
    color: var(--warm);
    font-weight: 500;
  }
  .ping {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--warm);
    box-shadow: 0 0 0 4px rgb(255 122 69 / 0.2);
  }

  .drawer {
    position: absolute;
    top: 8px;
    right: 8px;
    bottom: 8px;
    width: min(300px, calc(100% - 16px));
    padding: 16px;
    border-radius: 12px;
    background: #171a1f;
    box-shadow:
      0 30px 60px -20px rgb(0 0 0 / 0.85),
      0 0 0 1px var(--line);
    display: flex;
    flex-direction: column;
    gap: 12px;
    overflow-y: auto;
    transform: translateX(calc(100% + 24px));
    transition: transform 0.55s var(--ease-out);
    z-index: 4;
  }
  .drawer.on {
    transform: none;
  }
  .d-head {
    display: flex;
    justify-content: space-between;
    gap: 10px;
  }
  .d-id {
    margin: 0;
    color: var(--warm);
  }
  h5 {
    margin: 2px 0 0;
    font-size: 15px;
    font-weight: 500;
  }
  .icon-btn {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    flex: none;
    border: 0;
    border-radius: 8px;
    background: #20242b;
    color: var(--ink-2);
    cursor: pointer;
  }
  .icon-btn:hover {
    color: var(--ink);
  }
  .lines {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 7px;
    font-size: 12px;
  }
  .lines li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: 10px;
  }
  .l-prod {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .lines .mut {
    grid-row: 2;
    font-size: 11px;
  }
  .lines b {
    grid-row: 1 / 3;
    grid-column: 2;
    align-self: center;
    font-weight: 450;
  }
  .d-total {
    display: flex;
    justify-content: space-between;
    padding-top: 10px;
    border-top: 1px solid var(--line);
    font-size: 13px;
  }
  .d-total b {
    font-weight: 600;
  }
  .timeline {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0;
    font-size: 12px;
  }
  .timeline li {
    position: relative;
    display: grid;
    grid-template-columns: 16px 1fr auto;
    align-items: center;
    gap: 8px;
    height: 24px;
    color: #6d7075;
  }
  .timeline li:not(:last-child)::after {
    content: '';
    position: absolute;
    left: 4px;
    top: 17px;
    height: 14px;
    width: 1px;
    background: var(--line-2);
  }
  .timeline .dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    border: 1px solid #3a3f47;
  }
  .timeline li.done {
    color: var(--ink-2);
  }
  .timeline li.done .dot {
    background: var(--ice);
    border-color: var(--ice);
  }
  .timeline li.now .dot {
    box-shadow: 0 0 0 4px rgb(143 211 255 / 0.18);
  }
  .primary {
    margin-top: auto;
    height: 34px;
    flex: none;
    border: 0;
    border-radius: 8px;
    background: var(--ink);
    color: var(--bg);
    font: inherit;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.2s;
  }
  .primary:hover {
    opacity: 0.88;
  }
  button:focus-visible,
  .chip:focus-visible {
    outline: 2px solid var(--ice-2);
    outline-offset: 2px;
  }

  @container erp (max-width: 760px) {
    .row {
      grid-template-columns: 96px minmax(0, 1fr) 88px 90px;
    }
    .c-time {
      display: none;
    }
  }
  @container erp (max-width: 560px) {
    .orders {
      padding: 12px 12px 8px;
    }
    .head {
      flex-direction: column;
      align-items: stretch;
    }
    .search {
      width: 100%;
    }
    .th {
      display: none;
    }
    .row {
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 2px 10px;
      padding: 8px 4px;
    }
    .c-id {
      display: none;
    }
    .m-only {
      display: inline;
    }
    .c-client {
      grid-row: 1 / 3;
    }
    .c-total {
      font-size: 12.5px;
    }
    .c-st {
      justify-self: end;
    }
    .pill {
      font-size: 10.5px;
      padding: 2px 7px;
    }
    .toast {
      top: auto;
      bottom: 12px;
    }
  }
</style>
