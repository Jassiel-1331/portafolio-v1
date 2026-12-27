<script lang="ts">
  /** Ventana de escritorio estilo Windows (Wails): barra de título con minimizar, maximizar y cerrar. */
  import type { Snippet } from 'svelte';

  interface Props {
    title: string;
    children: Snippet;
    /** Contenido extra a la derecha del título (p. ej. un interruptor). */
    extra?: Snippet;
  }

  let { title, children, extra }: Props = $props();
  let frame: HTMLDivElement;
  let rx = $state(0);
  let ry = $state(0);

  function move(e: PointerEvent) {
    if (e.pointerType !== 'mouse') return;
    const r = frame.getBoundingClientRect();
    ry = ((e.clientX - r.left) / r.width - 0.5) * 6;
    rx = -((e.clientY - r.top) / r.height - 0.5) * 4;
  }
  function leave() {
    rx = 0;
    ry = 0;
  }
</script>

<div
  class="win"
  bind:this={frame}
  onpointermove={move}
  onpointerleave={leave}
  style={`transform: perspective(1400px) rotateX(${rx}deg) rotateY(${ry}deg)`}
  role="presentation"
>
  <div class="title">
    <span class="app-ic" aria-hidden="true">
      <svg viewBox="0 0 16 16"><path d="M2 3h2.2l1.8 7 2-7h0l2 7 1.8-7H14l-3 10H9L8 9.5 7 13H5z" /></svg>
    </span>
    <span class="name">{title}</span>
    <span class="grow"></span>
    {#if extra}{@render extra()}{/if}
    <span class="ctl" aria-hidden="true">
      <svg viewBox="0 0 12 12"><path d="M2 6h8" /></svg>
      <svg viewBox="0 0 12 12"><rect x="2.5" y="2.5" width="7" height="7" /></svg>
      <svg viewBox="0 0 12 12"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" /></svg>
    </span>
  </div>
  {@render children()}
</div>

<style>
  .win {
    container: win / inline-size;
    border-radius: 10px;
    background: #141518;
    border: 1px solid rgb(236 235 230 / 0.12);
    box-shadow:
      0 30px 50px -34px rgb(42 10 27 / 0.7),
      0 0 0 1px rgb(0 0 0 / 0.4);
    overflow: hidden;
    transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    will-change: transform;
  }
  .title {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 32px;
    padding-left: 10px;
    background: #1b1c1f;
    border-bottom: 1px solid rgb(236 235 230 / 0.06);
    font-family: var(--sans);
    font-size: 12px;
    color: #d7d7d2;
  }
  .app-ic {
    display: grid;
    place-items: center;
    width: 16px;
    height: 16px;
    border-radius: 3px;
    background: #f4f4f1;
  }
  .app-ic svg {
    width: 12px;
    height: 12px;
    fill: #141518;
  }
  .name {
    white-space: nowrap;
  }
  .grow {
    flex: 1;
  }
  .ctl {
    display: flex;
    height: 100%;
  }
  .ctl svg {
    width: 44px;
    height: 100%;
    padding: 0 16px;
    fill: none;
    stroke: #c9c9c4;
    stroke-width: 1;
    transition: background 0.2s;
  }
  .ctl svg:last-child:hover {
    background: #c42b1c;
  }
  @container win (max-width: 560px) {
    .ctl svg {
      width: 30px;
      padding: 0 9px;
    }
    .ctl svg:not(:last-child) {
      display: none;
    }
  }
</style>
