<script lang="ts">
  /**
   * Pantallas internas de un mockup que se deslizan de lado, como una app que navega.
   * Cada mockup decide qué pantalla mostrar (por progreso del scroll o por clic) y pasa `index`.
   */
  import type { Snippet } from 'svelte';

  interface Props {
    index: number;
    count: number;
    /** Renderiza la pantalla i. Recibe el índice y si es la activa. */
    screen: Snippet<[number, boolean]>;
    label?: string;
  }

  let { index, count, screen, label = 'Pantallas de la aplicación' }: Props = $props();
</script>

<div class="deck" aria-label={label}>
  <div class="track" style={`--n:${count};transform:translate3d(${(-100 / count) * index}%,0,0)`}>
    {#each Array.from({ length: count }, (_, i) => i) as i}
      <section class="screen" class:active={i === index} aria-hidden={i !== index} inert={i !== index}>
        {@render screen(i, i === index)}
      </section>
    {/each}
  </div>
</div>

<style>
  .deck {
    position: relative;
    overflow: hidden;
    height: 100%;
  }
  .track {
    display: flex;
    width: calc(100% * var(--n));
    height: 100%;
    transition: transform 0.9s cubic-bezier(0.76, 0, 0.24, 1);
    will-change: transform;
  }
  .screen {
    position: relative;
    width: calc(100% / var(--n));
    height: 100%;
    overflow: hidden;
    transition:
      opacity 0.6s,
      filter 0.6s;
  }
  .screen:not(.active) {
    opacity: 0.25;
    filter: blur(2px);
  }
  @media (prefers-reduced-motion: reduce) {
    .track,
    .screen {
      transition: none;
    }
  }
</style>
