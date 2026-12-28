<script lang="ts">
  /**
   * Pantallas internas de un mockup. Cambian en el sitio, como al pulsar un menú de una app real:
   * nada se desliza, se desenfoca ni queda a medias. Cada mockup pasa en `index` la que se ve.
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
  {#each Array.from({ length: count }, (_, i) => i) as i}
    <section class="screen" class:active={i === index} aria-hidden={i !== index} inert={i !== index}>
      {@render screen(i, i === index)}
    </section>
  {/each}
</div>

<style>
  .deck {
    position: relative;
    overflow: hidden;
    height: 100%;
  }
  .screen {
    position: absolute;
    inset: 0;
    overflow: hidden;
    visibility: hidden;
    /* Las pantallas que no se ven tampoco se calculan: abrir la página de un proyecto cuesta mucho menos. */
    content-visibility: hidden;
  }
  .screen.active {
    visibility: inherit;
    content-visibility: visible;
  }
</style>
