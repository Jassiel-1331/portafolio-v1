<script lang="ts">
  import Icon from './Icon.svelte';
  import { activo, monthly } from './data';
  import { span, ease, money } from './util';

  let { local }: { local: number } = $props();

  const tabs = ['Resumen', 'Información general', 'Adquisición y depreciación', 'Ubicación y asignación', 'Contabilidad', 'Documentos'];
  let tab = $state(3);

  const dep = monthly * activo.elapsed;
  const tv = $derived(ease(span(local, 0, 0.3)));
  const drop = $derived(ease(span(local, 0.38, 0.55)));
  const pinned = $derived(local > 0.55);
  const digits = (s: string, t: number) => {
    const n = Math.round(t * s.length);
    return s.slice(0, n) + s.slice(n).replace(/\d/g, '0');
  };
  const lat = $derived(digits(activo.lat, span(local, 0.15, 0.45)));
  const lon = $derived(digits(activo.lon, span(local, 0.2, 0.5)));

  // Retícula de calles abstracta, sin nombres ni lugares reales.
  const streets: string[] = [];
  for (let x = -200; x < 800; x += 26) streets.push(`M${x} -40 L${x + 90} 300`);
  for (let y = -60; y < 320; y += 22) streets.push(`M-60 ${y} L700 ${y - 70}`);
</script>

<div class="asset">
  <header class="head">
    <span class="thumb"><Icon name="truck" size={20} /></span>
    <div class="title">
      <p class="t1">
        <b>{activo.name}</b>
        <span class="chip ok"><i></i>Actualizado</span>
        <span class="chip blue">Activo fijo</span>
      </p>
      <p class="t2">Editar · Activo <code>{activo.code}</code> · {activo.path}</p>
    </div>
    <div class="vals">
      <article><i class="v1"><Icon name="wallet" size={14} /></i><span>Valor original</span><b class="num">{money(activo.original * tv)}</b></article>
      <article><i class="v2"><Icon name="trend" size={14} /></i><span>Depreciación acumulada</span><b class="num">{money(dep * tv)}</b></article>
      <article><i class="v3"><Icon name="scale" size={14} /></i><span>Valor en libros</span><b class="num">{money((activo.original - dep) * tv)}</b></article>
    </div>
  </header>

  <nav class="tabs" aria-label="Secciones del activo">
    {#each tabs as t, i}
      <button aria-current={tab === i ? 'page' : undefined} onclick={() => (tab = i)}>
        {t}{#if i === 4}<span class="cnt">2</span>{/if}{#if i === 5}<span class="cnt">1</span>{/if}
      </button>
    {/each}
  </nav>

  <div class="body">
    {#if tab === 3}
      <section class="box">
        <header>
          <span class="tic"><Icon name="target" size={14} /></span>
          <b>Coordenadas</b>
          <small>Capturadas con la app móvil</small>
        </header>
        <div class="coords">
          <label>Latitud<span class="field num">{lat}</span></label>
          <label>Longitud<span class="field num">{lon}</span></label>
        </div>
        <div class="map">
          <svg viewBox="0 0 600 220" preserveAspectRatio="xMidYMid slice" aria-label="Mapa ilustrativo">
            <rect width="600" height="220" fill="#EEF0EA" />
            <path d="M600 0 L600 220 L470 220 C500 170 500 120 530 80 C550 50 560 20 600 0Z" fill="#B9D9E6" />
            <path d="M40 150 q30 -20 60 0 t50 30 l-20 40 h-90z" fill="#D7EBCF" />
            <rect x="300" y="30" width="46" height="34" rx="4" fill="#D7EBCF" transform="rotate(-17 323 47)" />
            <g stroke="#fff" stroke-width="3" fill="none">
              {#each streets as d}
                <path {d} />
              {/each}
            </g>
            <path d="M-20 180 C120 150 260 120 420 40 L520 -20" stroke="#F4C76A" stroke-width="7" fill="none" />
            <path d="M-20 60 C150 80 300 120 470 220" stroke="#F7E7A6" stroke-width="6" fill="none" />
            <path d="M520 -10 C480 60 470 140 480 240" stroke="#F08A8A" stroke-width="7" fill="none" opacity=".75" />
            <g transform={`translate(312 ${118 - 60 * (1 - drop)})`} style={`opacity:${drop}`}>
              {#if pinned}
                <circle r="16" class="pulse" fill="rgb(37 99 235 / .25)" />
              {/if}
              <ellipse cy="2" rx="6" ry="2.5" fill="rgb(15 23 42 / .2)" />
              <path d="M0 0 C-9 -12 -12 -17 -12 -23 a12 12 0 0 1 24 0 c0 6 -3 11 -12 23z" fill="#2563EB" />
              <circle cy="-23" r="4.5" fill="#fff" />
            </g>
          </svg>
          <span class="zoom" aria-hidden="true"><b>+</b><b>−</b></span>
          <span class="attr">Mapa ilustrativo</span>
        </div>
      </section>
    {:else}
      <section class="box empty">
        <b>{tabs[tab]}</b>
        <div class="sk"><i></i><i></i><i></i><i></i></div>
      </section>
    {/if}
  </div>

  <footer class="foot">
    <span>Valor en libros <b class="num">{money((activo.original - dep) * tv)}</b></span>
    <button class="del">Eliminar</button>
    <button>Salir</button>
    <button class="save">Guardar</button>
  </footer>
</div>

<style>
  .asset {
    height: 100%;
    display: grid;
    grid-template-rows: auto auto minmax(0, 1fr) auto;
    background: var(--s-card);
    overflow: hidden;
  }
  .head {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 14px;
    border-bottom: 1px solid var(--s-line);
  }
  .thumb {
    display: grid;
    place-items: center;
    flex: none;
    width: 38px;
    height: 38px;
    border-radius: 10px;
    border: 1px solid var(--s-line);
    background: #f8fafc;
    color: #475569;
  }
  .title {
    min-width: 0;
    flex: 1;
  }
  .t1 {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    white-space: nowrap;
  }
  .t1 b {
    font-size: 13.5px;
    font-weight: 700;
    text-transform: uppercase;
    color: var(--s-ink);
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .chip {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 2px 7px;
    border-radius: 99px;
    font-size: 9px;
    font-weight: 600;
    text-transform: uppercase;
  }
  .chip.ok {
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
    color: #15803d;
  }
  .chip.ok i {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #16a34a;
  }
  .chip.blue {
    background: #e0f2fe;
    color: #0369a1;
  }
  .t2 {
    margin: 4px 0 0;
    font-size: 10.5px;
    color: var(--s-ink-2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  code {
    font-family: var(--mono);
    font-size: 10px;
  }
  .vals {
    display: flex;
    gap: 6px;
  }
  .vals article {
    display: grid;
    grid-template-columns: auto auto;
    column-gap: 8px;
    align-items: center;
    padding: 6px 10px;
    border: 1px solid var(--s-line);
    border-radius: 10px;
  }
  .vals i {
    grid-row: span 2;
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    border-radius: 7px;
  }
  .v1 {
    background: #e0e7ff;
    color: #4f46e5;
  }
  .v2 {
    background: #f3e8ff;
    color: #9333ea;
  }
  .v3 {
    background: #dcfce7;
    color: #16a34a;
  }
  .vals span {
    font-size: 9px;
    color: var(--s-mut);
    white-space: nowrap;
  }
  .vals b {
    font-size: 12px;
    font-weight: 600;
    color: var(--s-ink);
    white-space: nowrap;
  }
  .tabs {
    display: flex;
    gap: 2px;
    padding: 0 10px;
    border-bottom: 1px solid var(--s-line);
    overflow: hidden;
  }
  .tabs button {
    position: relative;
    display: flex;
    align-items: center;
    gap: 5px;
    height: 34px;
    padding: 0 9px;
    border: 0;
    background: none;
    font: inherit;
    font-size: 11px;
    color: var(--s-ink-2);
    white-space: nowrap;
    cursor: pointer;
  }
  .tabs button::after {
    content: '';
    position: absolute;
    left: 8px;
    right: 8px;
    bottom: 0;
    height: 2px;
    background: var(--s-blue-2);
    transform: scaleX(0);
    transition: transform 0.35s;
  }
  .tabs button[aria-current='page'] {
    color: var(--s-blue-2);
  }
  .tabs button[aria-current='page']::after {
    transform: none;
  }
  .cnt {
    padding: 0 5px;
    border-radius: 99px;
    background: #e0e7ff;
    color: #4338ca;
    font-size: 9px;
  }
  .body {
    min-height: 0;
    padding: 10px 14px;
    background: var(--s-bg);
    overflow: hidden;
  }
  .box {
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px 12px;
    background: var(--s-card);
    border: 1px solid var(--s-line);
    border-radius: 12px;
  }
  .box header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: var(--s-ink);
  }
  .tic {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border-radius: 7px;
    background: #dcfce7;
    color: #16a34a;
  }
  .box small {
    font-size: 10.5px;
    color: var(--s-mut);
  }
  .coords {
    display: flex;
    gap: 10px;
  }
  .coords label {
    display: grid;
    gap: 4px;
    font-size: 10px;
    color: var(--s-ink-2);
  }
  .field {
    width: 140px;
    padding: 6px 9px;
    border: 1px solid var(--s-line);
    border-radius: 8px;
    background: #f8fafc;
    font-size: 11px;
    color: var(--s-ink);
  }
  .map {
    position: relative;
    flex: 1;
    min-height: 90px;
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid var(--s-line);
  }
  .map svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .pulse {
    transform-box: fill-box;
    transform-origin: center;
    animation: pulse 1.8s ease-out infinite;
  }
  @keyframes pulse {
    from {
      transform: scale(0.3);
      opacity: 1;
    }
    to {
      transform: scale(1.6);
      opacity: 0;
    }
  }
  .zoom {
    position: absolute;
    right: 8px;
    bottom: 8px;
    display: grid;
    background: white;
    border-radius: 7px;
    box-shadow: 0 1px 4px rgb(15 23 42 / 0.15);
  }
  .zoom b {
    width: 22px;
    height: 20px;
    display: grid;
    place-items: center;
    font-size: 12px;
    font-weight: 500;
    color: #334155;
  }
  .attr {
    position: absolute;
    left: 8px;
    bottom: 6px;
    padding: 1px 6px;
    border-radius: 4px;
    background: rgb(255 255 255 / 0.85);
    font-size: 8.5px;
    color: #475569;
  }
  .empty b {
    font-size: 12px;
    color: var(--s-ink);
  }
  .sk {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }
  .sk i {
    height: 30px;
    border-radius: 8px;
    background: linear-gradient(90deg, #f1f5f9, #f8fafc, #f1f5f9);
  }
  .foot {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border-top: 1px solid var(--s-line);
    font-size: 11px;
    color: var(--s-ink-2);
  }
  .foot span {
    flex: 1;
  }
  .foot b {
    color: var(--s-ink);
  }
  .foot button {
    height: 28px;
    padding: 0 14px;
    border: 1px solid var(--s-line);
    border-radius: 8px;
    background: white;
    font: inherit;
    font-size: 11px;
    color: var(--s-ink);
    cursor: pointer;
  }
  .foot .del {
    color: #dc2626;
  }
  .foot .save {
    border-color: #bfdbfe;
    background: #eff6ff;
    color: var(--s-blue-2);
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  @container suite (max-width: 860px) {
    .vals article:nth-child(2) {
      display: none;
    }
  }
  @container suite (max-width: 560px) {
    .head {
      flex-wrap: wrap;
      padding: 10px;
    }
    .chip.blue,
    .t2 {
      display: none;
    }
    .vals {
      width: 100%;
    }
    .vals article {
      flex: 1;
    }
    .tabs button:not([aria-current='page']):nth-child(-n + 2),
    .tabs button:nth-child(n + 5) {
      display: none;
    }
    .field {
      width: 110px;
    }
    .foot button:not(.save) {
      display: none;
    }
    .body {
      padding: 8px;
    }
  }
</style>
