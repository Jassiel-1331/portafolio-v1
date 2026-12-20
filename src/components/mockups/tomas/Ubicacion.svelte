<script lang="ts">
  /** Nueva toma física, paso 1: elegir la ubicación (escaneando o de la lista). */
  import Glyph from './Glyph.svelte';
  import { ubicaciones } from './data';
  import { span } from './util';

  let { local = 0, onback, onstart }: { local?: number; onback?: () => void; onstart?: () => void } = $props();
  let picked = $state<number | null>(null);
  const auto = $derived(local > 0.35 ? 0 : null);
  const sel = $derived(picked ?? auto);
  const pressed = $derived(local > 0.78 && local < 0.92);
  const vis = (i: number) => span(local, 0.05 + i * 0.07, 0.25 + i * 0.07);
</script>

<div class="ubi">
  <div class="top">
    <button class="circ" onclick={onback} aria-label="Volver"><Glyph name="back" size="1.6em" /></button>
    <h3>Nueva toma física</h3>
  </div>
  <div class="steps">
    <span class="on"><i>1</i> Ubicación</span>
    <span><i>2</i> Lectura</span>
    <span><i>3</i> Envío</span>
  </div>
  <section class="hero">
    <div>
      <b>Escanear código de ubicación</b>
      <small>La forma más rápida de iniciar</small>
      <span class="cam">Abrir cámara <Glyph name="arrow" size="1.1em" /></span>
    </div>
    <span class="qr"><Glyph name="qr" size="2.6em" /></span>
  </section>
  <div class="search"><Glyph name="search" size="1.5em" /> Buscar ubicación o código</div>
  <div class="chips"><span class="on">Asignadas a mí</span><span>Todas</span></div>
  <ul class="list">
    {#each ubicaciones as u, i}
      <li
        class:sel={sel === i}
        style={`opacity:${vis(i)};transform:translateY(${(1 - vis(i)) * 1}em)`}
        onclick={() => (picked = i)}
        onkeydown={(e) => e.key === 'Enter' && (picked = i)}
        role="radio"
        aria-checked={sel === i}
        tabindex="0"
      >
        <span class="radio">{#if sel === i}<Glyph name="check" size="1em" />{/if}</span>
        <span class="tx"><b>{u.lugar}</b><small>{u.ruta}</small></span>
        <span class="n"><b>{u.n}</b><small>activos</small></span>
      </li>
    {/each}
  </ul>
  <div class="dock">
    <span class="loc"><small>Ubicación</small><b>{sel === null ? 'Sin seleccionar' : ubicaciones[sel].lugar}</b></span>
    <button class="go" class:pressed disabled={sel === null} onclick={onstart}>Comenzar <Glyph name="arrow" size="1.1em" /></button>
  </div>
</div>

<style>
  .ubi {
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
    border: 0;
    border-radius: 50%;
    background: #fff;
    color: #0f172a;
    cursor: pointer;
    font-size: 1em;
  }
  h3 {
    margin: 0;
    font-size: 2em;
    font-weight: 700;
  }
  .steps {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.6em;
    margin: 1.4em 0;
  }
  .steps span {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5em;
    height: 3em;
    border-radius: 2em;
    background: #fff;
    font-size: 1.1em;
    font-weight: 600;
    color: #6b7280;
  }
  .steps i {
    display: grid;
    place-items: center;
    width: 1.6em;
    height: 1.6em;
    border-radius: 50%;
    background: #f1f3f6;
    font-style: normal;
    font-size: 0.9em;
  }
  .steps .on {
    background: #0f172a;
    color: #fff;
  }
  .steps .on i {
    background: #2563eb;
  }
  .hero {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.8em;
    border-radius: 2.4em;
    background: linear-gradient(135deg, #0b1530, #1e3a8a);
    color: #fff;
  }
  .hero > div {
    display: grid;
    gap: 0.3em;
  }
  .hero b {
    font-size: 1.5em;
  }
  .hero small {
    font-size: 1.1em;
    color: #94a3b8;
  }
  .cam {
    display: inline-flex;
    align-items: center;
    gap: 0.4em;
    width: max-content;
    margin-top: 0.7em;
    padding: 0.7em 1.2em;
    border-radius: 2em;
    background: #fff;
    color: #0f172a;
    font-size: 1.1em;
    font-weight: 600;
  }
  .qr {
    display: grid;
    place-items: center;
    width: 5.4em;
    height: 5.4em;
    border-radius: 1.6em;
    background: rgb(255 255 255 / 0.1);
    color: #60a5fa;
  }
  .search {
    display: flex;
    align-items: center;
    gap: 0.6em;
    height: 4em;
    margin-top: 1.2em;
    padding: 0 1.4em;
    border-radius: 1.6em;
    background: #fff;
    color: #94a3b8;
    font-size: 1.2em;
  }
  .chips {
    display: flex;
    gap: 0.6em;
    margin: 1em 0;
  }
  .chips span {
    padding: 0.6em 1.2em;
    border-radius: 2em;
    background: #fff;
    font-size: 1.1em;
    font-weight: 600;
    color: #475569;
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
    gap: 0.7em;
  }
  .list li {
    display: flex;
    align-items: center;
    gap: 1em;
    padding: 1.2em 1.4em;
    border-radius: 2em;
    background: #fff;
    box-shadow: inset 0 0 0 0.15em transparent;
    cursor: pointer;
    transition:
      box-shadow 0.3s,
      opacity 0.3s;
    outline: none;
  }
  .list li.sel {
    box-shadow: inset 0 0 0 0.15em #2563eb;
  }
  .radio {
    display: grid;
    place-items: center;
    width: 2em;
    height: 2em;
    flex: none;
    border-radius: 50%;
    box-shadow: inset 0 0 0 0.15em #cbd5e1;
    color: #fff;
    font-size: 1em;
  }
  .sel .radio {
    background: #2563eb;
    box-shadow: none;
    animation: pop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  @keyframes pop {
    from {
      transform: scale(0.3);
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
    font-size: 1.2em;
  }
  .tx small {
    font-size: 1.05em;
    color: #6b7280;
  }
  .n {
    display: grid;
    text-align: right;
  }
  .n b {
    font-size: 1.8em;
    line-height: 1;
  }
  .n small {
    font-size: 0.95em;
    color: #6b7280;
  }
  .dock {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    gap: 1em;
    padding: 1.4em 1.8em 3em;
    background: #fff;
    box-shadow: 0 -0.6em 2em -1em rgb(15 23 42 / 0.25);
  }
  .loc {
    display: grid;
    flex: 1;
    min-width: 0;
  }
  .loc small {
    font-size: 1em;
    color: #6b7280;
  }
  .loc b {
    font-size: 1.2em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .go {
    display: inline-flex;
    align-items: center;
    gap: 0.4em;
    height: 3.4em;
    padding: 0 1.4em;
    border: 0;
    border-radius: 1.6em;
    background: #0f172a;
    color: #fff;
    font: 600 1.3em/1 var(--sans);
    font-size: 1.3em;
    cursor: pointer;
    transition:
      transform 0.2s,
      opacity 0.2s;
  }
  .go:disabled {
    opacity: 0.4;
  }
  .go.pressed {
    transform: scale(0.95);
    background: #1e3a8a;
  }
  @media (prefers-reduced-motion: reduce) {
    .sel .radio {
      animation: none;
    }
  }
</style>
