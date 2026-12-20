<script lang="ts">
  /** Toma en curso, paso 2: el visor escanea y los activos pasan de Faltantes a Leídos. */
  import Glyph from './Glyph.svelte';
  import AssetIcon from './AssetIcon.svelte';
  import { lectura } from './data';
  import { span } from './util';

  let { local = 0, onback, onsend }: { local?: number; onback?: () => void; onsend?: () => void } = $props();
  const TOTAL = 10;
  let extra = $state(0);
  const read = $derived(Math.min(lectura.length, Math.floor(span(local, 0.12, 0.86) * 4) + extra));
  let mode = $state(0);
</script>

<div class="lec">
  <div class="top">
    <button class="circ" onclick={onback} aria-label="Volver"><Glyph name="back" size="1.6em" /></button>
    <span class="tt"><small>Toma en curso · Paso 2 de 3</small><b>BODEGA NORTE · PASILLO 3</b></span>
    <span class="cnt"><b>{read}</b>/{TOTAL}</span>
  </div>
  <div class="prog"><i style={`transform:scaleX(${read / TOTAL})`}></i></div>

  <div class="seg" role="tablist">
    {#each ['Cámara', 'Lector', 'Manual'] as m, i}
      <button role="tab" aria-selected={mode === i} class:on={mode === i} onclick={() => (mode = i)}>{m}</button>
    {/each}
  </div>

  <button class="view" onclick={() => (extra = Math.min(extra + 1, lectura.length))} aria-label="Simular lectura">
    <span class="c tl"></span><span class="c tr"></span><span class="c bl"></span><span class="c br"></span>
    <span class="beam"></span>
    {#key read}
      {#if read > 0}<span class="hit">✓ {lectura[read - 1].code}</span>{/if}
    {/key}
    <small>Apunte al código del activo</small>
  </button>

  <div class="tabs">
    <span class:on={false}>Leídos <i class="g">{read}</i></span>
    <span class="on">Faltantes <i>{TOTAL - read}</i></span>
    <span>Sobrantes <i>0</i></span>
  </div>

  <ul class="list">
    {#each lectura as a, i}
      <li class:done={i < read}>
        <AssetIcon kind={a.kind} size="3.4em" />
        <span class="tx"><b>{a.name}</b><small>{a.code} · Sin serie</small></span>
        <span class="st">{i < read ? 'Leído' : 'Faltante'}</span>
      </li>
    {/each}
  </ul>

  <div class="dock">
    <button class="ghost"><Glyph name="pause" size="1.1em" /> Pausar</button>
    <button class="go" onclick={onsend}><Glyph name="check" size="1.1em" /> Enviar lecturas</button>
  </div>
</div>

<style>
  .lec {
    position: relative;
    height: 100%;
    padding: 5.4em 1.8em 0;
    background: #f1f3f6;
    color: #0f172a;
    overflow: hidden;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 1em;
  }
  .circ {
    display: grid;
    place-items: center;
    width: 3.6em;
    height: 3.6em;
    flex: none;
    border: 0;
    border-radius: 50%;
    background: #fff;
    color: #0f172a;
    cursor: pointer;
    font-size: 1em;
  }
  .tt {
    display: grid;
    flex: 1;
    min-width: 0;
  }
  .tt small {
    font-size: 1em;
    color: #6b7280;
  }
  .tt b {
    font-size: 1.4em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .cnt {
    font-size: 1.3em;
    color: #6b7280;
    font-variant-numeric: tabular-nums;
  }
  .cnt b {
    font-size: 1.5em;
    color: #0f172a;
  }
  .prog {
    height: 0.45em;
    margin: 1.2em 0;
    border-radius: 1em;
    background: #e2e8f0;
    overflow: hidden;
  }
  .prog i {
    display: block;
    height: 100%;
    background: #2563eb;
    transform-origin: left;
    transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .seg {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    padding: 0.3em;
    border-radius: 1.4em;
    background: #e5e7eb;
  }
  .seg button {
    height: 2.8em;
    border: 0;
    border-radius: 1.1em;
    background: transparent;
    color: #6b7280;
    font: 600 1.15em/1 var(--sans);
    font-size: 1.15em;
    cursor: pointer;
  }
  .seg .on {
    background: #fff;
    color: #0f172a;
    box-shadow: 0 0.1em 0.4em rgb(15 23 42 / 0.12);
  }
  .view {
    position: relative;
    display: block;
    width: 100%;
    height: 15em;
    margin-top: 1em;
    border: 0;
    border-radius: 2em;
    background: radial-gradient(90% 90% at 50% 40%, #1f2937, #030712);
    overflow: hidden;
    cursor: pointer;
    font-size: 1em;
  }
  .c {
    position: absolute;
    width: 2.6em;
    height: 2.6em;
    border: 0.3em solid #fff;
  }
  .tl {
    left: 22%;
    top: 18%;
    border-right: 0;
    border-bottom: 0;
    border-radius: 0.8em 0 0 0;
  }
  .tr {
    right: 22%;
    top: 18%;
    border-left: 0;
    border-bottom: 0;
    border-radius: 0 0.8em 0 0;
  }
  .bl {
    left: 22%;
    bottom: 26%;
    border-right: 0;
    border-top: 0;
    border-radius: 0 0 0 0.8em;
  }
  .br {
    right: 22%;
    bottom: 26%;
    border-left: 0;
    border-top: 0;
    border-radius: 0 0 0.8em 0;
  }
  .beam {
    position: absolute;
    left: 24%;
    right: 24%;
    top: 20%;
    height: 0.25em;
    border-radius: 1em;
    background: #3b82f6;
    box-shadow: 0 0 1.2em 0.3em rgb(59 130 246 / 0.6);
    animation: sweep 2.2s ease-in-out infinite alternate;
  }
  @keyframes sweep {
    to {
      top: 70%;
    }
  }
  .hit {
    position: absolute;
    left: 50%;
    top: 42%;
    translate: -50% -50%;
    padding: 0.5em 1em;
    border-radius: 2em;
    background: #22c55e;
    color: #fff;
    font: 600 1.15em/1 var(--mono);
    font-size: 1.15em;
    animation: hit 1.4s ease-out forwards;
  }
  @keyframes hit {
    0% {
      opacity: 0;
      scale: 0.6;
    }
    15% {
      opacity: 1;
      scale: 1.05;
    }
    70% {
      opacity: 1;
      scale: 1;
    }
    100% {
      opacity: 0;
    }
  }
  .view small {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 1.4em;
    color: #cbd5e1;
    font-size: 1.15em;
  }
  .tabs {
    display: flex;
    gap: 1.4em;
    margin: 1.4em 0.2em 0.8em;
    border-bottom: 0.1em solid #e2e8f0;
  }
  .tabs span {
    display: inline-flex;
    align-items: center;
    gap: 0.4em;
    padding-bottom: 0.7em;
    font-size: 1.2em;
    font-weight: 600;
    color: #6b7280;
  }
  .tabs .on {
    color: #0f172a;
    box-shadow: inset 0 -0.18em 0 #0f172a;
  }
  .tabs i {
    min-width: 1.5em;
    padding: 0.1em 0.4em;
    border-radius: 1em;
    background: #e5e7eb;
    font-style: normal;
    font-size: 0.85em;
    text-align: center;
  }
  .tabs .on i {
    background: #0f172a;
    color: #fff;
  }
  .tabs i.g {
    background: #dcfce7;
    color: #15803d;
  }
  .list {
    list-style: none;
    margin: 0;
    padding: 0.4em 1.2em;
    border-radius: 2em;
    background: #fff;
  }
  .list li {
    display: flex;
    align-items: center;
    gap: 1em;
    padding: 0.9em 0;
    border-bottom: 0.1em solid #f1f5f9;
    transition: background 0.6s;
  }
  .list li.done {
    animation: flash 1.2s ease-out;
  }
  @keyframes flash {
    0% {
      background: rgb(34 197 94 / 0.25);
    }
    100% {
      background: transparent;
    }
  }
  .tx {
    display: grid;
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
    font-size: 1.15em;
  }
  .tx small {
    font-size: 1em;
    color: #6b7280;
  }
  .st {
    display: inline-flex;
    align-items: center;
    gap: 0.35em;
    font-size: 1.05em;
    font-weight: 600;
    color: #d97706;
  }
  .st::before {
    content: '';
    width: 0.55em;
    height: 0.55em;
    border-radius: 50%;
    background: currentColor;
  }
  .done .st {
    color: #16a34a;
  }
  .dock {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    gap: 0.8em;
    padding: 1.4em 1.8em 3em;
    background: #fff;
    box-shadow: 0 -0.6em 2em -1em rgb(15 23 42 / 0.25);
  }
  .dock button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4em;
    height: 3.4em;
    border-radius: 1.6em;
    font: 600 1.25em/1 var(--sans);
    font-size: 1.25em;
    cursor: pointer;
  }
  .ghost {
    flex: none;
    padding: 0 1.2em;
    border: 0.1em solid #cbd5e1;
    background: #fff;
    color: #0f172a;
  }
  .go {
    flex: 1;
    border: 0;
    background: #0f172a;
    color: #fff;
  }
  @media (prefers-reduced-motion: reduce) {
    .beam,
    .hit,
    .list li.done {
      animation: none;
    }
  }
</style>
