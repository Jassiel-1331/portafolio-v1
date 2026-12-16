<script lang="ts">
  /** Catálogo de activos con búsqueda, categorías y tarjetas. */
  import Glyph from './Glyph.svelte';
  import AssetIcon from './AssetIcon.svelte';
  import { catalogo, totales } from './data';
  import { span, fmt } from './util';

  let { local = 0 }: { local?: number } = $props();
  const cats = ['Todos', 'Maquinaria', 'Vehículos', 'Equipos', 'Mobiliario'];
  let chosen = $state<string | null>(null);
  const autoCat = $derived(local > 0.6 ? 'Maquinaria' : 'Todos');
  const cat = $derived(chosen ?? autoCat);
  const shown = $derived(cat === 'Todos' ? catalogo : catalogo.filter((a) => a.cat === cat));
  const vis = (i: number) => span(local, 0.08 + i * 0.08, 0.3 + i * 0.08);
  const slide = $derived(span(local, 0.35, 0.6) * 6);
</script>

<div class="cat">
  <p class="sub">{fmt(totales.activos)} en la compañía</p>
  <div class="hrow">
    <h3>Activos</h3>
    <span class="circ"><Glyph name="sliders" size="1.6em" /></span>
  </div>
  <div class="search">
    <Glyph name="search" size="1.5em" />
    <span>Descripción, código o serie</span>
    <span class="sc"><Glyph name="scan" size="1.5em" /></span>
  </div>
  <div class="chips" style={`transform:translateX(${-slide}em)`}>
    {#each cats as c}
      <button class:on={cat === c} onclick={() => (chosen = c)}>{c}</button>
    {/each}
  </div>
  <ul class="list">
    {#each shown as a, i (a.code)}
      <li style={`opacity:${chosen ? 1 : vis(i)};transform:translateY(${chosen ? 0 : (1 - vis(i)) * 1.4}em)`}>
        <AssetIcon kind={a.kind} size="4.4em" />
        <span class="tx">
          <b>{a.name}</b>
          <span class="meta"><i>{a.code}</i> Sin serie</span>
          <small>{a.ruta}</small>
        </span>
        <Glyph name="chevron" size="1.4em" />
      </li>
    {/each}
  </ul>
</div>

<style>
  .cat {
    height: 100%;
    padding: 5.8em 1.8em 9em;
    background: #f1f3f6;
    color: #0f172a;
    overflow: hidden;
  }
  .sub {
    margin: 0;
    font-size: 1.2em;
    color: #6b7280;
  }
  .hrow {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  h3 {
    margin: 0.1em 0 0;
    font-size: 3em;
    font-weight: 700;
    letter-spacing: -0.02em;
  }
  .circ {
    display: grid;
    place-items: center;
    width: 3.8em;
    height: 3.8em;
    border-radius: 50%;
    background: #fff;
  }
  .search {
    display: flex;
    align-items: center;
    gap: 0.6em;
    height: 4.4em;
    margin-top: 1.4em;
    padding: 0 0.5em 0 1.4em;
    border-radius: 1.6em;
    background: #fff;
    color: #94a3b8;
  }
  .search > span:not(.sc) {
    flex: 1;
    font-size: 1.2em;
  }
  .sc {
    display: grid;
    place-items: center;
    width: 3.4em;
    height: 3.4em;
    border-radius: 1.2em;
    background: #2563eb;
    color: #fff;
  }
  .chips {
    display: flex;
    gap: 0.6em;
    margin: 1.2em 0;
    width: max-content;
    transition: transform 0.4s;
  }
  .chips button {
    padding: 0.7em 1.3em;
    border: 0;
    border-radius: 2em;
    background: #fff;
    color: #475569;
    font: 600 1.15em/1 var(--sans);
    font-size: 1.15em;
    cursor: pointer;
    transition:
      background 0.3s,
      color 0.3s;
  }
  .chips .on {
    background: #0f172a;
    color: #fff;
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
    gap: 1.1em;
    padding: 1.2em 1.4em;
    border-radius: 2em;
    background: #fff;
    color: #94a3b8;
  }
  .tx {
    display: grid;
    gap: 0.2em;
    flex: 1;
    min-width: 0;
  }
  .tx b,
  .tx small {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .tx b {
    font-size: 1.2em;
    color: #0f172a;
  }
  .meta {
    font-size: 1em;
    color: #6b7280;
  }
  .meta i {
    padding: 0.1em 0.5em;
    margin-right: 0.3em;
    border-radius: 0.6em;
    background: #f1f5f9;
    font: 500 0.95em/1.4 var(--mono);
    font-style: normal;
    color: #334155;
  }
  .tx small {
    font-size: 1em;
    color: #94a3b8;
  }
</style>
