<script lang="ts">
  /**
   * Marco de teléfono genérico: cuerpo redondeado, bisel fino, isla para la cámara, botones laterales
   * y un reflejo suave. Dentro, 1em equivale a 10 px de un teléfono de 390 px de ancho,
   * así que el contenido escala con el tamaño del marco.
   */
  import type { Snippet } from 'svelte';

  interface Props {
    children: Snippet;
    /** Ancho del marco, en cualquier unidad CSS. */
    width?: string;
    /** Barra de estado clara (texto blanco) cuando la pantalla de arriba es oscura. */
    lightStatus?: boolean;
    caption?: string;
    label?: string;
  }
  let { children, width = '320px', lightStatus = false, caption, label = 'Aplicación móvil' }: Props = $props();
</script>

<figure class="phone" style={`--w:${width}`}>
  <div class="body">
    <span class="btn b1" aria-hidden="true"></span>
    <span class="btn b2" aria-hidden="true"></span>
    <span class="btn b3" aria-hidden="true"></span>
    <div class="screen" role="group" aria-label={label} data-app>
      <div class="scale">
      <div class="status" class:light={lightStatus} aria-hidden="true">
        <span>9:41</span>
        <span class="island"></span>
        <span class="sig">
          <i></i><i></i><i></i><i></i>
          <b></b>
        </span>
      </div>
      <div class="content">{@render children()}</div>
      <span class="home" class:light={lightStatus} aria-hidden="true"></span>
      </div>
    </div>
    <span class="glare" aria-hidden="true"></span>
  </div>
  {#if caption}<figcaption>{caption}</figcaption>{/if}
</figure>

<style>
  .phone {
    width: var(--w);
    margin: 0;
  }
  .body {
    position: relative;
    aspect-ratio: 9 / 19.5;
    padding: calc(var(--w) * 0.032);
    border-radius: calc(var(--w) * 0.155);
    background: linear-gradient(145deg, #2a2f37, #0d0f12 45%, #1c2027);
    box-shadow:
      inset 0 0 0 1.5px rgb(255 255 255 / 0.12),
      inset 0 0 0 4px #050607,
      0 30px 50px -30px rgb(0 0 0 / 0.8),
      0 18px 30px -18px rgb(0 0 0 / 0.7);
  }
  .btn {
    position: absolute;
    width: 3px;
    border-radius: 2px;
    background: #2b3038;
  }
  .b1 {
    left: -2px;
    top: 18%;
    height: 6%;
  }
  .b2 {
    left: -2px;
    top: 27%;
    height: 10%;
  }
  .b3 {
    right: -2px;
    top: 24%;
    height: 13%;
  }
  .screen {
    position: relative;
    height: 100%;
    overflow: hidden;
    border-radius: calc(var(--w) * 0.125);
    background: #f1f3f6;
    container-type: inline-size;
    isolation: isolate;
  }
  /* 1em = 10 px de un teléfono de 390 px: todo el contenido escala con el marco. */
  .scale {
    position: absolute;
    inset: 0;
    font-size: calc(100cqw / 39);
  }
  .status {
    position: absolute;
    inset: 0 0 auto;
    z-index: 20;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 4.6em;
    padding: 0 2.6em 0 3.2em;
    font: 600 1.45em/1 var(--sans);
    font-size: 1.45em;
    color: #0f172a;
    pointer-events: none;
    transition: color 0.5s;
  }
  .status.light {
    color: #fff;
  }
  .island {
    position: absolute;
    left: 50%;
    top: 0.75em;
    width: 8.2em;
    height: 2.35em;
    translate: -50% 0;
    border-radius: 2em;
    background: #000;
  }
  .sig {
    display: flex;
    align-items: flex-end;
    gap: 0.14em;
  }
  .sig i {
    width: 0.22em;
    border-radius: 0.1em;
    background: currentColor;
  }
  .sig i:nth-child(1) {
    height: 0.3em;
  }
  .sig i:nth-child(2) {
    height: 0.45em;
  }
  .sig i:nth-child(3) {
    height: 0.6em;
  }
  .sig i:nth-child(4) {
    height: 0.75em;
  }
  .sig b {
    width: 1.5em;
    height: 0.75em;
    margin-left: 0.35em;
    border-radius: 0.22em;
    border: 0.09em solid currentColor;
    background: linear-gradient(90deg, currentColor 70%, transparent 70%) padding-box;
    background-clip: content-box;
    padding: 0.08em;
    opacity: 0.9;
  }
  .content {
    position: absolute;
    inset: 0;
  }
  .home {
    position: absolute;
    left: 50%;
    bottom: 0.8em;
    z-index: 20;
    width: 13.4em;
    height: 0.5em;
    translate: -50% 0;
    border-radius: 1em;
    background: #0f172a;
    opacity: 0.85;
    pointer-events: none;
  }
  .home.light {
    background: #fff;
  }
  .glare {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: linear-gradient(120deg, rgb(255 255 255 / 0.1) 0%, rgb(255 255 255 / 0.02) 28%, transparent 40%);
    pointer-events: none;
  }
  figcaption {
    margin-top: 12px;
    text-align: center;
    font-family: var(--mono);
    font-size: 11px;
    color: var(--mut);
  }
</style>
