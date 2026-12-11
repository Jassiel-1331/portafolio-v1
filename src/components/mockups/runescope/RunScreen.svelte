<script lang="ts">
  /** Pestaña Ejecución: el Lab pasa de solicitado a en ejecución mientras el registro se llena. */
  import Icon from './Icon.svelte';
  import { LOG, NODES, STEPS, LAB, seg } from './data';

  interface Props {
    t: number;
  }
  let { t }: Props = $props();

  const step = $derived(Math.min(3, Math.floor(seg(t, 0.05, 0.8) * 4)));
  const live = $derived(t >= 0.8);
  const shown = $derived(Math.round(seg(t, 0.05, 0.85) * LOG.length));
  const lines = $derived(LOG.slice(0, shown));
  const warns = $derived(lines.filter((l) => l.lvl === 'Aviso').length);
  let filter = $state<'todos' | 'avisos'>('todos');
  const visible = $derived((filter === 'avisos' ? lines.filter((l) => l.lvl === 'Aviso') : lines).slice(-7));
</script>

<div class="run">
  <section class="card head">
    <span class="arc" class:live aria-hidden="true">
      <svg viewBox="0 0 36 36" width="34" height="34"><path d="M4 30C6 14 18 5 32 4" /></svg>
    </span>
    <div class="h-txt">
      <span class="k" class:live>{live ? 'EN EJECUCIÓN' : 'PREPARANDO'}</span>
      <b>{live ? 'En ejecución y bajo observación' : 'Levantando el Lab aislado'}</b>
      <small>Última ejecución 21:26:24 · {lines.length} eventos de registro · 0 errores</small>
    </div>
    <ol class="stepper">
      {#each STEPS as s, i}
        <li class:done={i < step || live} class:now={i === step && !live}>
          <span class="ic">
            {#if i < step || live}<Icon name="check" size={12} />{:else if i === step}<i class="spin"></i>{/if}
          </span>{s}
        </li>
      {/each}
    </ol>
  </section>

  <section class="card eps">
    <p class="c-h"><Icon name="net" size={13} /><b>Endpoints</b><span class="obs">● Observado</span></p>
    {#each NODES.filter((n) => n.port) as n, i}
      <div class="ep" class:on={live || step > 2 - i}>
        <span class="n">{n.name}</span>
        <code>http://127.0.0.1:{n.port}</code>
        <span class="ct">rs-{LAB}-{n.kind}</span>
      </div>
    {/each}
  </section>

  <section class="card log">
    <p class="c-h">
      <b>Registro de ejecución</b><span class="count num">{lines.length}</span>
      <span class="filt">
        <button class:on={filter === 'todos'} onclick={() => (filter = 'todos')}>Todos {lines.length}</button>
        <button class:on={filter === 'avisos'} onclick={() => (filter = 'avisos')}>Avisos {warns}</button>
        <span class="err">Errores 0</span>
      </span>
    </p>
    <ol class="lines" aria-live="polite">
      {#each visible as l (l.at + l.msg + l.src)}
        <li>
          <time>{l.at}</time><span class="lvl" class:warn={l.lvl === 'Aviso'}>{l.lvl}</span><span class="src">{l.src}</span><span class="msg">{l.msg}</span>
        </li>
      {/each}
    </ol>
  </section>
</div>

<style>
  .run {
    display: grid;
    grid-template-rows: auto auto minmax(0, 1fr);
    gap: 10px;
    height: 100%;
    padding: 12px;
    font-size: 11.5px;
  }
  .card {
    border-radius: 10px;
    background: #0f171e;
    box-shadow: inset 0 0 0 1px rgb(120 170 160 / 0.12);
  }
  .head {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 4px 12px;
    padding: 12px 14px;
  }
  .arc path {
    fill: none;
    stroke: #4fdea7;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-dasharray: 44;
    stroke-dashoffset: 30;
    transition: stroke-dashoffset 1s var(--ease-out);
  }
  .arc.live path {
    stroke-dashoffset: 0;
  }
  .h-txt {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .k {
    font-family: var(--mono);
    font-size: 9.5px;
    letter-spacing: 0.06em;
    color: #8fd3ff;
  }
  .k.live {
    color: #4fdea7;
  }
  .h-txt b {
    font-size: 14px;
    font-weight: 600;
  }
  .h-txt small {
    color: #7d8b94;
    font-size: 10.5px;
  }
  .stepper {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
  }
  .stepper li {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 7px 9px;
    border-radius: 7px;
    background: #0b1218;
    color: #6f7f88;
    white-space: nowrap;
    overflow: hidden;
    transition:
      background 0.4s,
      color 0.4s;
  }
  .stepper li.done {
    color: #cfe9df;
  }
  .stepper li.now {
    color: #e6edf0;
    background: #12212a;
  }
  .stepper li:last-child.done {
    background: #12302a;
    color: #75f2c0;
  }
  .ic {
    display: grid;
    place-items: center;
    width: 14px;
    height: 14px;
    flex: none;
    color: #4fdea7;
  }
  .spin {
    width: 11px;
    height: 11px;
    border-radius: 50%;
    border: 1.5px solid rgb(143 211 255 / 0.25);
    border-top-color: #8fd3ff;
    animation: spin 0.9s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  .c-h {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    padding: 9px 14px;
    border-bottom: 1px solid rgb(120 170 160 / 0.1);
  }
  .c-h b {
    font-weight: 600;
  }
  .obs {
    color: #9fb0b8;
    font-size: 10.5px;
  }
  .ep {
    display: grid;
    grid-template-columns: 90px minmax(0, 1fr) auto;
    gap: 10px;
    padding: 7px 14px;
    color: #4d5b63;
    transition: color 0.4s;
  }
  .ep.on {
    color: #cfd8dc;
  }
  .ep.on code {
    color: #75f2c0;
  }
  code,
  time,
  .ct,
  .count {
    font-family: var(--mono);
    font-size: 10.5px;
  }
  .ct {
    color: #6f7f88;
  }
  .log {
    display: flex;
    flex-direction: column;
    min-height: 0;
    overflow: hidden;
  }
  .count {
    padding: 1px 6px;
    border-radius: 99px;
    background: #16222a;
    color: #9fb0b8;
  }
  .filt {
    display: flex;
    gap: 4px;
    margin-left: auto;
  }
  .filt button,
  .err {
    padding: 2px 8px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: #7d8b94;
    font: inherit;
    font-size: 10.5px;
    cursor: pointer;
  }
  .filt button.on {
    background: #16222a;
    color: #e6edf0;
  }
  .err {
    cursor: default;
  }
  .lines {
    flex: 1;
    min-height: 0;
    margin: 0;
    padding: 6px 0;
    list-style: none;
    overflow: hidden;
  }
  .lines li {
    display: grid;
    grid-template-columns: 58px 40px 74px minmax(0, 1fr);
    gap: 8px;
    padding: 3px 14px;
    animation: in 0.35s var(--ease-out);
  }
  @keyframes in {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }
  time {
    color: #6f7f88;
  }
  .lvl {
    color: #9fb0b8;
  }
  .lvl.warn {
    color: #f5b454;
  }
  .src {
    color: #8fd3ff;
  }
  .msg {
    font-family: var(--mono);
    font-size: 10.5px;
    color: #cfd8dc;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  @container rs (max-width: 560px) {
    .stepper {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .ep {
      grid-template-columns: 70px minmax(0, 1fr);
    }
    .ct,
    .err {
      display: none;
    }
    .lines li {
      grid-template-columns: 52px 58px minmax(0, 1fr);
    }
    .lvl {
      display: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .spin,
    .lines li {
      animation: none;
    }
  }
</style>
