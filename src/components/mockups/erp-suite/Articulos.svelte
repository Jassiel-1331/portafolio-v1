<script lang="ts">
  import Icon from './Icon.svelte';
  import { articulos } from './data';
  import { span, ease, fmt } from './util';

  let { local }: { local: number } = $props();

  const query = 'taladro percutor';
  const tk = $derived(ease(span(local, 0, 0.3)));
  const typed = $derived(query.slice(0, Math.round(span(local, 0.18, 0.42) * query.length)));
  // Fila resaltada: avanza una por una con el progreso.
  const hi = $derived(local < 0.45 ? -1 : Math.min(articulos.length - 1, Math.floor(span(local, 0.45, 0.98) * articulos.length)));
  let picked = $state<number | null>(null);
  const sel = $derived(picked ?? hi);
</script>

<div class="arts">
  <header class="head">
    <span class="hic"><Icon name="box" size={18} /></span>
    <div>
      <h4>Artículos</h4>
      <p>Catálogo maestro de artículos de inventario.</p>
    </div>
    <span class="when"><Icon name="clock" size={13} /> jueves, 10 de diciembre de 2026</span>
  </header>

  <div class="kpis">
    <article><span>Total</span><b class="num">{fmt(8416 * tk)}</b><small>Según filtros aplicados</small><i><Icon name="box" size={14} /></i></article>
    <article><span>Activos</span><b class="num">{fmt(8401 * tk)}</b><small>En todo el contexto filtrado</small><i class="ok"><Icon name="check" size={14} /></i></article>
    <article><span>Inactivos</span><b class="num">{fmt(15 * tk)}</b><small>En todo el contexto filtrado</small><i><Icon name="off" size={14} /></i></article>
  </div>

  <section class="list">
    <div class="bar">
      <div class="search">
        <Icon name="search" size={14} />
        {#if typed}
          <span class="q">{typed}<i class="caret"></i></span>
        {:else}
          <span class="ph">Buscar por nombre, código, OEM o código de barra…</span>
        {/if}
      </div>
      <button class="ghost">Limpiar</button>
      <button class="soft">Buscar</button>
      <button class="soft add"><Icon name="plus" size={13} /> Nuevo artículo</button>
    </div>
    <div class="sub">
      <span class="bc"><Icon name="barcode" size={13} /> Código de barra</span>
      <span class="count num">{fmt(8416 * tk)} artículos</span>
      <span class="pg num">1/842</span>
    </div>
    <div class="table" role="table" aria-label="Listado de artículos">
      <div class="tr th" role="row">
        <span>Foto</span><span>Código</span><span>Descripción</span><span class="c-m">Marca</span><span class="c-f">Familia</span><span>Activo</span><span class="c-u">Usuario mod</span><span class="c-d">Fecha mod</span><span></span>
      </div>
      {#each articulos as a, i}
        <div
          class="tr"
          class:sel={sel === i}
          role="row"
          tabindex="-1"
          style={`--t:${a.tone};opacity:${0.25 + 0.75 * span(local, 0.05 + i * 0.04, 0.2 + i * 0.04)}`}
          onpointerenter={() => (picked = i)}
          onpointerleave={() => (picked = null)}
        >
          <span><i class="ph-img"><Icon name="box" size={13} /></i></span>
          <span class="code">{a.code}</span>
          <span class="desc">{a.desc}</span>
          <span class="c-m">{a.marca}</span>
          <span class="c-f">{a.familia}</span>
          <span><em class:off={!a.activo}>{a.activo ? '✓ Activo' : 'Inactivo'}</em></span>
          <span class="c-u code">{a.user}</span>
          <span class="c-d num">{a.fecha}</span>
          <span class="act"><b class="ed"><Icon name="edit" size={12} /></b><b class="rm"><Icon name="trash" size={12} /></b></span>
        </div>
      {/each}
    </div>
  </section>
</div>

<style>
  .arts {
    height: 100%;
    overflow: hidden;
    padding: 12px 14px;
    display: grid;
    grid-template-rows: auto auto minmax(0, 1fr);
    gap: 10px;
  }
  .head {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .hic {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: #e8f0fe;
    color: var(--s-blue-2);
  }
  h4 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
    color: var(--s-ink);
  }
  .head p {
    margin: 0;
    font-size: 11px;
    color: var(--s-ink-2);
  }
  .when {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    border: 1px solid var(--s-line);
    border-radius: 9px;
    font-size: 10.5px;
    color: var(--s-ink-2);
    white-space: nowrap;
  }
  .kpis {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }
  .kpis article {
    position: relative;
    display: grid;
    padding: 9px 12px;
    background: var(--s-card);
    border: 1px solid var(--s-line);
    border-radius: 11px;
  }
  .kpis span {
    font-size: 10.5px;
    color: var(--s-ink-2);
  }
  .kpis b {
    font-size: 19px;
    font-weight: 700;
    color: var(--s-ink);
    letter-spacing: -0.01em;
  }
  .kpis small {
    font-size: 9.5px;
    color: var(--s-mut);
  }
  .kpis i {
    position: absolute;
    right: 10px;
    top: 10px;
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border-radius: 8px;
    border: 1px solid var(--s-line);
    background: #f8fafc;
    color: #64748b;
  }
  .kpis i.ok {
    color: #16a34a;
    background: #f0fdf4;
  }
  .list {
    display: flex;
    flex-direction: column;
    min-height: 0;
    background: var(--s-card);
    border: 1px solid var(--s-line);
    border-radius: 12px;
    overflow: hidden;
  }
  .bar {
    display: flex;
    gap: 6px;
    padding: 9px 10px;
    border-bottom: 1px solid var(--s-line);
  }
  .search {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 7px;
    height: 30px;
    padding: 0 10px;
    border: 1px solid #cbd5e1;
    border-radius: 9px;
    font-size: 11px;
    color: var(--s-mut);
    box-shadow: 0 0 0 3px rgb(37 99 235 / 0.06);
  }
  .ph {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .q {
    color: var(--s-ink);
  }
  .caret {
    display: inline-block;
    width: 1px;
    height: 12px;
    margin-left: 1px;
    vertical-align: -2px;
    background: var(--s-blue-2);
    animation: caret 1s steps(1) infinite;
  }
  @keyframes caret {
    50% {
      opacity: 0;
    }
  }
  button {
    height: 30px;
    padding: 0 11px;
    border-radius: 9px;
    font: inherit;
    font-size: 11px;
    white-space: nowrap;
    cursor: pointer;
  }
  .ghost {
    border: 1px solid var(--s-line);
    background: white;
    color: var(--s-ink);
  }
  .soft {
    border: 1px solid #93c5fd;
    background: #eff6ff;
    color: var(--s-blue-2);
  }
  .add {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .sub {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 7px 10px;
    font-size: 10.5px;
    color: var(--s-ink-2);
  }
  .bc {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 3px 8px;
    border: 1px solid var(--s-line);
    border-radius: 7px;
    color: var(--s-ink);
  }
  .count {
    color: var(--s-ink);
    font-weight: 600;
  }
  .pg {
    margin-left: auto;
    padding: 3px 8px;
    border: 1px solid var(--s-line);
    border-radius: 7px;
  }
  .table {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    font-size: 10.5px;
  }
  .tr {
    display: grid;
    grid-template-columns: 38px 84px minmax(0, 2fr) 62px 80px 66px 66px 84px 52px;
    align-items: center;
    gap: 6px;
    height: 34px;
    padding: 0 10px;
    border-top: 1px solid #f1f5f9;
    color: var(--s-ink);
    transition:
      background 0.3s,
      box-shadow 0.3s;
  }
  .tr > span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .th {
    height: 26px;
    background: #f8fafc;
    border-top: 0;
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--s-ink-2);
  }
  .tr.sel {
    background: #eff6ff;
    box-shadow: inset 3px 0 0 var(--s-blue-2);
  }
  .ph-img {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: color-mix(in srgb, var(--t) 14%, white);
    color: var(--t);
  }
  .code {
    font-family: var(--mono);
    font-size: 10px;
  }
  em {
    font-style: normal;
    padding: 2px 7px;
    border-radius: 99px;
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
    color: #15803d;
    font-size: 9.5px;
  }
  em.off {
    background: #f8fafc;
    border-color: var(--s-line);
    color: var(--s-mut);
  }
  .act {
    display: flex;
    gap: 4px;
  }
  .act b {
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    border-radius: 6px;
  }
  .ed {
    background: #eff6ff;
    color: var(--s-blue-2);
  }
  .rm {
    background: #fef2f2;
    color: #dc2626;
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  @container suite (max-width: 860px) {
    .tr {
      grid-template-columns: 34px 82px minmax(0, 2fr) 76px 62px 76px 50px;
    }
    .c-m,
    .c-u {
      display: none;
    }
    .add {
      display: none;
    }
  }
  @container suite (max-width: 560px) {
    .arts {
      padding: 10px;
      gap: 8px;
    }
    .when,
    .head p,
    .ghost,
    .soft,
    .bc,
    .kpis small,
    .kpis i {
      display: none;
    }
    .kpis b {
      font-size: 16px;
    }
    .tr {
      grid-template-columns: 30px minmax(0, 1fr) 62px;
      height: 44px;
    }
    .th {
      height: 24px;
    }
    .tr > :nth-child(2),
    .c-f,
    .c-d,
    .act {
      display: none;
    }
    .desc {
      white-space: normal;
      line-height: 1.25;
    }
  }
</style>
