<script lang="ts">
  import { Tween } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';
  import ErpIcon from './ErpIcon.svelte';
  import { baseOrders, money, phoneCatalog, phoneClient, totalOf } from './data';
  import type { Phase, SyncModel } from './sync.svelte';

  interface Props {
    model: SyncModel;
    onview: (id: string) => void;
  }
  let { model, onview }: Props = $props();

  const phase = $derived(model.phase);
  const total = Tween.of(() => model.total, { duration: 450, easing: cubicOut });
  const stepIdx: Record<Phase, number> = { armando: 0, 'en-cola': 1, enviando: 2, sincronizado: 3 };
  const nodes = ['Teléfono', 'Cola local', 'API', 'ERP'];
  const label: Record<Phase, string> = {
    armando: 'Armando',
    'en-cola': 'En cola',
    enviando: 'Enviando',
    sincronizado: 'Sincronizado',
  };

  // Envíos anteriores del mismo turno (pedidos móviles de la tabla de Operaciones).
  const history = baseOrders
    .filter((o) => o.origen === 'movil')
    .slice(0, 2)
    .map((o) => ({ id: o.id, client: o.client, hora: o.hora, total: totalOf(o) }));
  // Pedidos de este teléfono ya sincronizados (sin el que está en curso).
  const past = $derived(model.synced.filter((o) => o.id !== model.id));

  const log = $derived.by(() => {
    const s = stepIdx[phase];
    const id = model.id;
    const out: Array<{ t: string; msg: string; tone?: string }> = [];
    if (model.units > 0) out.push({ t: '09:46:51', msg: `Pedido armado para ${phoneClient.name}` });
    if (s >= 1) out.push({ t: '09:47:02', msg: 'Sin señal: guardado en la cola del teléfono', tone: 'warm' });
    if (s >= 2) out.push({ t: '09:49:14', msg: 'Señal recuperada · reintentando envío' });
    if (s >= 3) out.push({ t: '09:49:15', msg: `Recibido por el ERP como ${id}`, tone: 'ok' });
    return out;
  });
</script>

<div class="sync">
  <div class="phone-col">
    <div class="phone" aria-label="App móvil del vendedor (ejemplo)">
      <div class="status">
        <span class="num">9:47</span>
        <span class="island" aria-hidden="true"></span>
        <span class="sig" class:off={!model.online}>
          <ErpIcon name={model.online ? 'signal' : 'nosignal'} size={12} />
          <span class="batt" aria-hidden="true"></span>
        </span>
      </div>
      <div class="banner" class:on={!model.online}>
        <span>Sin señal · el pedido se guarda en el teléfono</span>
      </div>
      <div class="app">
        {#if model.online}
          <p class="a-kicker">{phoneClient.zona} · parada 4 de 9</p>
        {/if}
        <p class="a-title">Nuevo pedido</p>
        <div class="client">
          <span class="c-av">ES</span>
          <span><b>{phoneClient.name}</b><small>Cliente {phoneClient.code}</small></span>
        </div>
        <ul class="items">
          {#each phoneCatalog as c, i}
            <li class:has={model.qty[i] > 0}>
              <span class="i-name"><b>{c.prod}</b><small class="num">{money.format(c.price)} / {c.unit}</small></span>
              <span class="stepper">
                <button
                  onclick={() => model.step(i, -1)}
                  disabled={phase !== 'armando'}
                  aria-label={`Quitar ${c.prod}`}>−</button
                >
                <span class="num q">{model.qty[i]}</span>
                <button
                  onclick={() => model.step(i, 1)}
                  disabled={phase !== 'armando'}
                  aria-label={`Agregar ${c.prod}`}>+</button
                >
              </span>
            </li>
          {/each}
        </ul>
        <div class="foot">
          <div class="p-total">
            <span>{model.units} unidades</span>
            <b class="num">{money.format(total.current)}</b>
          </div>
          {#if phase === 'armando'}
            <button class="cta" onclick={() => model.send()} disabled={model.units === 0}>Enviar pedido</button>
          {:else if phase === 'en-cola'}
            <div class="cta state queued"><ErpIcon name="clock" size={13} /> En cola · sin señal</div>
          {:else if phase === 'enviando'}
            <div class="cta state sending"><span class="spin"><ErpIcon name="sync" size={13} /></span> Sincronizando…</div>
          {:else}
            <button class="cta state done" onclick={() => model.restart()} aria-label={`${model.id} enviado. Armar otro pedido`}>
              <span class="d-a"><ErpIcon name="check" size={13} /> Enviado · {model.id}</span>
              <span class="d-b">Armar otro pedido +</span>
            </button>
          {/if}
        </div>
      </div>
      <div class="tabbar" aria-hidden="true"><span class="on">Ruta</span><span>Pedidos</span><span>Clientes</span></div>
    </div>
  </div>

  <div class="panel">
    <header class="head">
      <div>
        <h4>Sincronización</h4>
        <p class="sub">App del vendedor en ruta → ERP</p>
      </div>
      <button class="signal" class:off={!model.online} onclick={() => model.toggleSignal()} aria-pressed={model.online}>
        <span class="sw"><span></span></span>
        {model.online ? 'Con señal' : 'Sin señal'}
      </button>
    </header>

    <ol class="flow" style={`--s:${stepIdx[phase]}`} aria-label="Recorrido del pedido">
      {#each nodes as n, i}
        <li class:done={i <= stepIdx[phase]} class:now={i === stepIdx[phase]} class:warn={i === 1 && phase === 'en-cola'}>
          <span class="f-dot"></span>
          <span class="f-lbl">{n}</span>
        </li>
      {/each}
    </ol>

    <div class="queue">
      <p class="q-title">Cola de envío</p>
      <div class="q-row cur" data-ph={phase}>
        <span class="mono">{model.id}</span>
        <span class="q-client">{phoneClient.name}</span>
        <span class="num q-amt">{money.format(model.total)}</span>
        <span class="badge">{label[phase]}</span>
      </div>
      {#each past as o (o.id)}
        <div class="q-row" data-ph="sincronizado">
          <span class="mono">{o.id}</span>
          <span class="q-client">{o.client}</span>
          <span class="num q-amt">{money.format(totalOf(o))}</span>
          <span class="badge">{o.hora}</span>
        </div>
      {/each}
      {#each history as h}
        <div class="q-row old" data-ph="sincronizado">
          <span class="mono">{h.id}</span>
          <span class="q-client">{h.client}</span>
          <span class="num q-amt">{money.format(h.total)}</span>
          <span class="badge">{h.hora}</span>
        </div>
      {/each}
    </div>

    <ul class="log" aria-label="Registro de sincronización">
      {#each [...log].reverse() as l (l.t)}
        <li data-tone={l.tone}><span class="mono">{l.t}</span><span class="msg">{l.msg}</span></li>
      {/each}
    </ul>

    <button class="view" disabled={phase !== 'sincronizado'} onclick={() => onview(model.id)}>
      Ver {model.id} en Pedidos <ErpIcon name="arrow" size={13} />
    </button>
  </div>
</div>

<style>
  .sync {
    height: 100%;
    display: grid;
    grid-template-columns: 228px minmax(0, 1fr);
    gap: 22px;
    padding: 14px 18px 14px 22px;
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  .mono {
    font-family: var(--mono);
    font-size: 11px;
  }

  /* Teléfono */
  .phone-col {
    min-height: 0;
    display: grid;
    place-items: center;
    container: phone / size;
  }
  .phone {
    position: relative;
    width: 100%;
    height: min(100%, 460px);
    display: flex;
    flex-direction: column;
    border-radius: 30px;
    padding: 8px 9px 6px;
    background: #08090b;
    box-shadow:
      0 0 0 1.5px #2a2e35,
      0 0 0 5px #121418,
      0 30px 60px -18px rgb(0 0 0 / 0.9);
    overflow: hidden;
    font-size: 11.5px;
  }
  .status {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 22px;
    padding: 0 12px;
    font-size: 11px;
    font-weight: 600;
  }
  .island {
    width: 62px;
    height: 17px;
    border-radius: 99px;
    background: #000;
  }
  .sig {
    display: flex;
    align-items: center;
    gap: 5px;
    color: var(--ink);
  }
  .sig.off {
    color: var(--warm);
  }
  .batt {
    width: 17px;
    height: 8px;
    border-radius: 2.5px;
    box-shadow: inset 0 0 0 1px #8b8e93;
    background: linear-gradient(90deg, var(--ink) 0 64%, transparent 64%) 2px 2px / calc(100% - 4px) 4px no-repeat;
  }
  .banner {
    display: grid;
    grid-template-rows: 0fr;
    margin: 0 4px;
    transition: grid-template-rows 0.4s var(--ease-out);
  }
  .banner span {
    overflow: hidden;
    border-radius: 8px;
    background: rgb(255 122 69 / 0.14);
    color: var(--warm);
    font-size: 10px;
    line-height: 1.3;
    padding: 0 8px;
    transition: padding 0.4s var(--ease-out);
  }
  .banner.on {
    grid-template-rows: 1fr;
    margin-top: 4px;
  }
  .banner.on span {
    padding: 6px 8px;
  }
  .app {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    padding: 10px 6px 4px;
  }
  .app p {
    margin: 0;
  }
  .a-kicker {
    font-family: var(--mono);
    font-size: 9.5px;
    color: var(--mut);
  }
  .a-title {
    font-size: 17px;
    font-weight: 600;
    letter-spacing: -0.02em;
    margin: 1px 0 8px !important;
  }
  .client {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 8px;
    border-radius: 12px;
    background: #15181d;
  }
  .client > span:last-child {
    display: grid;
    min-width: 0;
  }
  .client b {
    font-weight: 500;
    font-size: 12px;
  }
  .client small {
    font-size: 10px;
    color: var(--mut);
  }
  .c-av {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    flex: none;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--ice-2), var(--ice));
    color: #08131f;
    font-size: 10px;
    font-weight: 700;
  }
  .items {
    list-style: none;
    margin: 8px 0 0;
    padding: 0;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: none;
  }
  .items li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    padding: 6px 2px;
    border-bottom: 1px solid var(--line);
    opacity: 0.55;
    transition: opacity 0.35s;
  }
  .items li.has {
    opacity: 1;
  }
  .i-name {
    display: grid;
    min-width: 0;
  }
  .i-name b {
    font-weight: 450;
    font-size: 11.5px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .i-name small {
    font-size: 9.5px;
    color: var(--mut);
  }
  .stepper {
    display: flex;
    align-items: center;
    gap: 2px;
    flex: none;
    border-radius: 99px;
    background: #15181d;
  }
  .stepper button {
    width: 22px;
    height: 22px;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--ink-2);
    font-size: 14px;
    line-height: 1;
    cursor: pointer;
  }
  .stepper button:hover:not(:disabled) {
    background: #232830;
    color: var(--ink);
  }
  .stepper button:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .q {
    min-width: 18px;
    text-align: center;
    font-size: 11.5px;
    font-weight: 600;
  }
  .foot {
    padding-top: 8px;
  }
  .p-total {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 8px;
    font-size: 10.5px;
    color: var(--mut);
  }
  .p-total b {
    font-size: 15px;
    font-weight: 600;
    color: var(--ink);
  }
  .cta {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    width: 100%;
    height: 36px;
    border: 0;
    border-radius: 12px;
    background: var(--ice);
    color: #06121e;
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition:
      background 0.35s,
      color 0.35s;
  }
  .cta:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .cta.queued {
    background: rgb(255 122 69 / 0.14);
    color: var(--warm);
  }
  .cta.sending {
    background: #1b2330;
    color: var(--ice);
  }
  .cta.done {
    position: relative;
    background: rgb(126 226 168 / 0.14);
    color: #7ee2a8;
  }
  .d-a,
  .d-b {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    transition:
      opacity 0.25s,
      transform 0.25s var(--ease-out);
  }
  .d-b {
    position: absolute;
    opacity: 0;
    transform: translateY(6px);
  }
  .cta.done:hover .d-a,
  .cta.done:focus-visible .d-a {
    opacity: 0;
    transform: translateY(-6px);
  }
  .cta.done:hover .d-b,
  .cta.done:focus-visible .d-b {
    opacity: 1;
    transform: none;
  }
  .spin {
    display: grid;
    animation: spin 1s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  .tabbar {
    display: flex;
    justify-content: space-around;
    padding: 7px 0 3px;
    border-top: 1px solid var(--line);
    font-size: 9.5px;
    color: #6d7075;
  }
  .tabbar .on {
    color: var(--ice);
  }

  /* Panel de sincronización */
  .panel {
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding-top: 2px;
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 10px;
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
  .signal {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 30px;
    padding: 0 12px 0 6px;
    border: 0;
    border-radius: 99px;
    background: #181b20;
    color: var(--ink-2);
    font: inherit;
    font-size: 12px;
    white-space: nowrap;
    cursor: pointer;
  }
  .sw {
    position: relative;
    width: 30px;
    height: 18px;
    border-radius: 99px;
    background: rgb(126 226 168 / 0.3);
    transition: background 0.3s;
  }
  .sw span {
    position: absolute;
    top: 2px;
    left: 14px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #7ee2a8;
    transition:
      left 0.3s var(--ease-out),
      background 0.3s;
  }
  .signal.off .sw {
    background: rgb(255 122 69 / 0.22);
  }
  .signal.off .sw span {
    left: 2px;
    background: var(--warm);
  }

  .flow {
    position: relative;
    list-style: none;
    margin: 0;
    padding: 12px 14px 10px;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    border-radius: 10px;
    background: #14171b;
  }
  .flow::before,
  .flow::after {
    content: '';
    position: absolute;
    top: 17px;
    left: calc(14px + (100% - 28px) / 8);
    height: 2px;
    border-radius: 2px;
    width: calc((100% - 28px) * 0.75);
    background: #22262d;
  }
  .flow::after {
    background: linear-gradient(90deg, var(--ice-2), var(--ice));
    transform-origin: 0 50%;
    transform: scaleX(calc(var(--s) / 3));
    transition: transform 0.7s var(--ease-out);
  }
  .flow li {
    position: relative;
    z-index: 1;
    display: grid;
    justify-items: center;
    gap: 6px;
    font-size: 11px;
    color: #6d7075;
  }
  .f-dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #14171b;
    box-shadow: inset 0 0 0 2px #2e333b;
    transition:
      background 0.4s,
      box-shadow 0.4s;
  }
  .flow li.done {
    color: var(--ink-2);
  }
  .flow li.done .f-dot {
    background: var(--ice);
    box-shadow: inset 0 0 0 2px var(--ice);
  }
  .flow li.now .f-dot {
    box-shadow:
      inset 0 0 0 2px var(--ice),
      0 0 0 5px rgb(143 211 255 / 0.18);
  }
  .flow li.warn .f-dot {
    background: var(--warm);
    box-shadow:
      inset 0 0 0 2px var(--warm),
      0 0 0 5px rgb(255 122 69 / 0.2);
  }
  .flow li.warn {
    color: var(--warm);
  }

  .queue {
    display: grid;
    gap: 2px;
  }
  .q-title {
    margin: 0 0 4px;
    font-family: var(--mono);
    font-size: 10.5px;
    color: #6d7075;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .q-row {
    display: grid;
    grid-template-columns: 72px minmax(0, 1fr) 78px 98px;
    align-items: center;
    gap: 10px;
    min-height: 34px;
    padding: 0 10px;
    border-radius: 8px;
    font-size: 12px;
  }
  .q-row.cur {
    background: #181b20;
  }
  .q-row.old {
    color: var(--mut);
  }
  .q-client {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .q-amt {
    text-align: right;
  }
  .badge {
    justify-self: end;
    padding: 2px 8px;
    border-radius: 99px;
    font-size: 11px;
    background: #1d2127;
    color: var(--mut);
    white-space: nowrap;
  }
  .q-row[data-ph='en-cola'] .badge {
    background: rgb(255 122 69 / 0.14);
    color: var(--warm);
  }
  .q-row[data-ph='enviando'] .badge {
    background: rgb(143 211 255 / 0.12);
    color: var(--ice);
  }
  .q-row.cur[data-ph='sincronizado'] .badge {
    background: rgb(126 226 168 / 0.12);
    color: #7ee2a8;
  }

  .log {
    list-style: none;
    margin: 0;
    padding: 0;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 11.5px;
    color: var(--ink-2);
  }
  .log li {
    flex: none;
    display: flex;
    gap: 10px;
    animation: rise 0.4s var(--ease-out);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .log .msg {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .log .mono {
    flex: none;
    color: #6d7075;
  }
  .log li:not(:first-child) {
    opacity: 0.6;
  }
  .log li[data-tone='warm'] {
    color: var(--warm);
  }
  .log li[data-tone='ok'] {
    color: #7ee2a8;
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }
  .view {
    align-self: flex-start;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 32px;
    padding: 0 14px;
    border: 0;
    border-radius: 8px;
    background: var(--ink);
    color: var(--bg);
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.3s;
  }
  .view:disabled {
    opacity: 0.25;
    cursor: default;
  }
  button:focus-visible {
    outline: 2px solid var(--ice-2);
    outline-offset: 2px;
  }

  @container erp (max-width: 760px) {
    .sync {
      grid-template-columns: 200px minmax(0, 1fr);
      gap: 16px;
      padding-left: 18px;
    }
    .q-row {
      grid-template-columns: minmax(0, 1fr) auto auto;
    }
    .q-client {
      display: none;
    }
    .flow li {
      font-size: 10.5px;
    }
    .log li:nth-child(n + 3) {
      display: none;
    }
    .sub {
      display: none;
    }
  }
  @container erp (max-width: 560px) {
    .sync {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto minmax(0, 1fr);
      gap: 12px;
      padding: 12px;
    }
    .panel {
      order: -1;
      gap: 10px;
    }
    .queue,
    .log,
    .view {
      display: none;
    }
    .flow {
      padding: 10px 8px 8px;
    }
    .flow::before,
    .flow::after {
      top: 15px;
      left: calc(8px + (100% - 16px) / 8);
      width: calc((100% - 16px) * 0.75);
    }
    .phone {
      width: 232px;
    }
  }
  @container phone (max-height: 400px) {
    .a-kicker,
    .tabbar,
    .client small {
      display: none;
    }
    .a-title {
      font-size: 15px;
      margin: 0 0 6px !important;
    }
    .app {
      padding-top: 6px;
    }
    .client {
      padding: 5px 8px;
    }
    .c-av {
      width: 22px;
      height: 22px;
      font-size: 9px;
    }
    .items {
      margin-top: 4px;
    }
    .items li {
      padding: 4px 2px;
    }
    .p-total {
      margin-bottom: 6px;
    }
    .cta {
      height: 32px;
    }
    .phone {
      padding-bottom: 9px;
    }
  }
</style>
