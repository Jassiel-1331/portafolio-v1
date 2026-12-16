<script lang="ts">
  /** Inicio: avance de tomas, sincronización y tomas asignadas. */
  import Glyph from './Glyph.svelte';
  import Mark from './Mark.svelte';
  import AssetIcon from './AssetIcon.svelte';
  import { user, tomas, totales } from './data';
  import { span, ease, fmt } from './util';

  let { local = 0, onnew, onall }: { local?: number; onnew?: () => void; onall?: () => void } = $props();
  const done = $derived(span(local, 0.1, 0.45) * 3);
  const syncing = $derived(local > 0.45 && local < 0.75);
  const synced = $derived(local >= 0.75);
  const read = $derived(ease(span(local, 0.15, 0.7)) * 128);
  const vis = (i: number) => span(local, 0.25 + i * 0.1, 0.45 + i * 0.1);
</script>

<div class="inicio">
  <div class="bar">
    <span class="org"><Mark size={14} /> Nodo Activos <Glyph name="down" size="1em" /></span>
    <span class="add"><Glyph name="plus" size="1.1em" /> Activo</span>
    <span class="av">{user.initials}<i></i></span>
  </div>
  <p class="date">Jueves 10 de diciembre</p>
  <h3>Buenas noches, {user.name.split(' ')[0]}</h3>

  <section class="hero">
    <div class="hrow">
      <div>
        <p class="eyebrow">AVANCE DE TOMAS</p>
        <p class="big"><b>{Math.floor(done)}</b><span>/{totales.tomas}</span> completadas</p>
      </div>
      <span class="pinTile"><Glyph name="pin" size="1.9em" /></span>
    </div>
    <div class="segs">
      {#each Array.from({ length: totales.tomas }, (_, i) => i) as i}
        <span><i style={`transform:scaleX(${Math.min(1, Math.max(0, done - i))})`}></i></span>
      {/each}
    </div>
    <div class="sync">
      <span class="st">
        <i class="ok"></i>
        <span><b>En línea · {synced ? 'todo enviado' : syncing ? 'enviando…' : '2 lecturas en cola'}</b><small>{synced ? 'Sincronizado hace un momento' : 'Sincronizado hace 2 h'}</small></span>
      </span>
      <button class="sbtn" class:spin={syncing} onclick={onnew}><Glyph name="refresh" size="1.2em" /> Sincronizar</button>
    </div>
  </section>

  <div class="stats">
    <div class="stat">
      <AssetIcon kind="box" size="3.6em" />
      <p><b>{fmt(totales.activos)}</b><small>activos registrados</small></p>
    </div>
    <div class="stat">
      <span class="qr"><Glyph name="qr" size="1.8em" /></span>
      <p><b>{fmt(read)}/{fmt(totales.leidosMeta)}</b><small>activos leídos</small></p>
    </div>
  </div>

  <div class="head">
    <b>Tomas asignadas</b>
    <button class="link" onclick={onall}>Ver las {totales.tomas}</button>
  </div>
  <ul class="list">
    {#each tomas as t, i}
      <li style={`opacity:${vis(i)};transform:translateY(${(1 - vis(i)) * 1.2}em)`}>
        <span class="pin"><Glyph name="pin" size="1.6em" /></span>
        <span class="tx">
          <b>{t.lugar}</b>
          <small><i class:cur={i === 0 && done >= 3}></i>{i === 0 && done >= 3 ? 'En curso' : 'Pendiente'} · Toma {t.toma} · {t.activos} activos</small>
        </span>
        <Glyph name="chevron" size="1.4em" />
      </li>
    {/each}
  </ul>
</div>

<style>
  .inicio {
    height: 100%;
    padding: 5.4em 1.8em 9em;
    background: #f1f3f6;
    color: #0f172a;
    overflow: hidden;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: 0.8em;
  }
  .org,
  .add {
    display: inline-flex;
    align-items: center;
    gap: 0.5em;
    height: 3.2em;
    padding: 0 1.2em;
    border-radius: 2em;
    background: #fff;
    box-shadow: 0 0.2em 0.8em -0.4em rgb(15 23 42 / 0.2);
    font-size: 1.15em;
    font-weight: 600;
  }
  .org {
    margin-right: auto;
  }
  .add :global(svg) {
    color: #2563eb;
  }
  .av {
    position: relative;
    display: grid;
    place-items: center;
    width: 3.6em;
    height: 3.6em;
    border-radius: 50%;
    background: linear-gradient(135deg, #dbeafe, #93c5fd);
    color: #1e3a8a;
    font-size: 1.1em;
    font-weight: 700;
  }
  .av i {
    position: absolute;
    right: 0;
    bottom: 0.1em;
    width: 0.8em;
    height: 0.8em;
    border-radius: 50%;
    background: #22c55e;
    box-shadow: 0 0 0 0.2em #f1f3f6;
  }
  .date {
    margin: 1.8em 0 0;
    font-size: 1.2em;
    color: #6b7280;
  }
  h3 {
    margin: 0.2em 0 1.2em;
    font-size: 2.4em;
    font-weight: 700;
    letter-spacing: -0.02em;
  }
  .hero {
    padding: 1.8em;
    border-radius: 2.4em;
    background: linear-gradient(135deg, #0b1530, #1e3a8a);
    color: #fff;
    box-shadow: 0 1em 2em -1.2em rgb(30 58 138 / 0.8);
  }
  .hrow {
    display: flex;
    justify-content: space-between;
  }
  .eyebrow {
    margin: 0;
    font-size: 1em;
    font-weight: 600;
    letter-spacing: 0.18em;
    color: #93c5fd;
  }
  .big {
    margin: 0.3em 0 0;
    font-size: 1.3em;
    color: #cbd5e1;
  }
  .big b {
    font-size: 2.6em;
    color: #fff;
    font-variant-numeric: tabular-nums;
  }
  .big span {
    font-size: 1.7em;
    font-weight: 700;
    color: #60a5fa;
    margin-right: 0.3em;
  }
  .pinTile {
    display: grid;
    place-items: center;
    width: 4em;
    height: 4em;
    border-radius: 1.2em;
    background: rgb(255 255 255 / 0.1);
    color: #93c5fd;
  }
  .segs {
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    gap: 0.4em;
    margin-top: 1.2em;
  }
  .segs span {
    height: 0.6em;
    border-radius: 1em;
    background: rgb(255 255 255 / 0.14);
    overflow: hidden;
  }
  .segs i {
    display: block;
    height: 100%;
    background: linear-gradient(90deg, #60a5fa, #93c5fd);
    transform-origin: left;
  }
  .sync {
    display: flex;
    align-items: center;
    gap: 0.8em;
    margin-top: 1.4em;
    padding: 1em 1.2em;
    border-radius: 1.6em;
    background: rgb(255 255 255 / 0.08);
  }
  .st {
    display: flex;
    align-items: center;
    gap: 0.7em;
    flex: 1;
    min-width: 0;
  }
  .st > span {
    display: grid;
    min-width: 0;
  }
  .st b,
  .st small {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .st b {
    font-size: 1.15em;
    font-weight: 600;
  }
  .st small {
    font-size: 1em;
    color: #94a3b8;
  }
  .ok {
    width: 0.7em;
    height: 0.7em;
    flex: none;
    border-radius: 50%;
    background: #22c55e;
  }
  .sbtn {
    display: inline-flex;
    align-items: center;
    gap: 0.4em;
    height: 2.8em;
    padding: 0 1em;
    border: 0;
    border-radius: 2em;
    background: #fff;
    color: #0f172a;
    font: 600 1.1em/1 var(--sans);
    font-size: 1.1em;
    cursor: pointer;
  }
  .sbtn.spin :global(svg) {
    animation: spin 0.9s linear infinite;
  }
  @keyframes spin {
    to {
      rotate: 360deg;
    }
  }
  .stats {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1em;
    margin-top: 1.2em;
  }
  .stat {
    display: flex;
    align-items: center;
    gap: 0.9em;
    padding: 1.2em;
    border-radius: 2em;
    background: #fff;
  }
  .stat p {
    display: grid;
    margin: 0;
  }
  .stat b {
    font-size: 1.6em;
    font-variant-numeric: tabular-nums;
  }
  .stat small {
    font-size: 1.05em;
    color: #6b7280;
  }
  .qr {
    display: grid;
    place-items: center;
    width: 3.6em;
    height: 3.6em;
    flex: none;
    border-radius: 28%;
    background: #eef4ff;
    color: #2563eb;
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 1.8em 0.2em 0.8em;
  }
  .head b {
    font-size: 1.6em;
  }
  .link {
    border: 0;
    background: none;
    color: #2563eb;
    font: 600 1.25em/1 var(--sans);
    font-size: 1.25em;
    cursor: pointer;
  }
  .list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.8em;
  }
  .list li {
    display: flex;
    align-items: center;
    gap: 1em;
    padding: 1.2em 1.4em;
    border-radius: 2em;
    background: #fff;
    color: #94a3b8;
  }
  .pin {
    display: grid;
    place-items: center;
    width: 3.4em;
    height: 3.4em;
    flex: none;
    border-radius: 1.1em;
    background: #eef4ff;
    color: #2563eb;
  }
  .tx {
    display: grid;
    flex: 1;
    min-width: 0;
  }
  .tx b {
    font-size: 1.25em;
    color: #0f172a;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .tx small {
    display: flex;
    align-items: center;
    gap: 0.4em;
    font-size: 1.05em;
    color: #6b7280;
  }
  .tx small i {
    width: 0.6em;
    height: 0.6em;
    border-radius: 50%;
    background: #d97706;
  }
  .tx small i.cur {
    background: #2563eb;
  }
  @media (prefers-reduced-motion: reduce) {
    .sbtn.spin :global(svg) {
      animation: none;
    }
  }
</style>
