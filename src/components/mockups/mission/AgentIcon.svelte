<script lang="ts">
  /** Íconos de los agentes, dibujados como en la app: trazos verdes finos. */
  import type { AgentId } from './data';
  let { id, size = 26, spin = false }: { id: AgentId; size?: number; spin?: boolean } = $props();
</script>

<svg class:spin viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
  {#if id === 'planifica'}
    <path d="M16 6v20M6 16h20" />
    <circle cx="16" cy="16" r="3.2" class="f" /><circle cx="16" cy="5" r="2" class="f" /><circle cx="16" cy="27" r="2" class="f" />
    <circle cx="5" cy="16" r="2" class="f" /><circle cx="27" cy="16" r="2" class="f" />
  {:else if id === 'programa'}
    <g class="g">
      <circle cx="13" cy="18" r="5" />
      <path d="M13 9.5v3M13 23.5v3M4.5 18h3M18.5 18h3M7 12l2 2M17 22l2 2M7 24l2-2M17 14l2-2" />
      <circle cx="23" cy="9" r="3" />
      <path d="M23 3.8v1.6M23 12.6v1.6M17.8 9h1.6M26.6 9h1.6" />
    </g>
  {:else if id === 'prueba'}
    <circle cx="16" cy="16" r="10" stroke-dasharray="2.4 2.4" /><circle cx="16" cy="16" r="3" class="f" />
  {:else if id === 'revisa'}
    <circle cx="16" cy="16" r="11" /><circle cx="16" cy="16" r="6" opacity=".5" />
    <path d="M16 16L24 9" /><circle cx="15" cy="17" r="2.6" class="f" />
  {:else}
    <path d="M5 27c3-1 4-6 8-9s7-4 9-8" stroke-dasharray="1.6 2.2" />
    <circle cx="23" cy="9" r="3.6" /><path d="M21.4 9l1.2 1.2 2.2-2.4" />
  {/if}
</svg>

<style>
  svg {
    flex: none;
    fill: none;
    stroke: #2bd4a0;
    stroke-width: 1.6;
    stroke-linecap: round;
  }
  .f {
    fill: #2bd4a0;
    stroke: none;
  }
  .spin .g {
    transform-origin: 13px 18px;
    animation: rot 4s linear infinite;
  }
  @keyframes rot {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .spin .g {
      animation: none;
    }
  }
</style>
