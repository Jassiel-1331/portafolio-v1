<script lang="ts">
  /** Íconos de trazo para la mini app de Runescope. */
  interface Props {
    name: 'import' | 'build' | 'map' | 'load' | 'github' | 'check' | 'close' | 'lock' | 'net' | 'chev' | 'box' | 'gear' | 'db' | 'web' | 'plus' | 'minus' | 'fit' | 'contrast' | 'warn' | 'play' | 'stop';
    size?: number;
  }
  let { name, size = 16 }: Props = $props();
</script>

<svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
  {#if name === 'import'}
    <path d="M8 2v8m0 0L5 7m3 3 3-3M3 12.5h10" />
  {:else if name === 'build'}
    <path d="M8 1.8 13.5 5v6L8 14.2 2.5 11V5L8 1.8Z" /><path d="M2.5 5 8 8.2 13.5 5M8 8.2v6" />
  {:else if name === 'map'}
    <circle cx="3.5" cy="8" r="1.8" /><circle cx="12.5" cy="3.8" r="1.8" /><circle cx="12.5" cy="12.2" r="1.8" /><path
      d="M5.2 7.3 10.8 4.5M5.2 8.7l5.6 2.8"
    />
  {:else if name === 'load'}
    <path d="M2 12.5h12" /><path d="M2.5 10.5 6 7l2.5 2L13.5 3.5" /><path d="M10.5 3.5h3v3" />
  {:else if name === 'github'}
    <path
      d="M6 13c-3 1-3-1.5-4.2-1.8M10 14.5v-2.3a2 2 0 0 0-.6-1.6c2-.2 4-1 4-4.4a3.4 3.4 0 0 0-1-2.4 3.2 3.2 0 0 0 0-2.4s-.8-.2-2.5 1a8.6 8.6 0 0 0-4.6 0C3.6 1.2 2.8 1.4 2.8 1.4a3.2 3.2 0 0 0 0 2.4 3.4 3.4 0 0 0-1 2.4c0 3.4 2 4.2 4 4.4a2 2 0 0 0-.6 1.6v2.3"
    />
  {:else if name === 'check'}
    <path d="m3.5 8.5 3 3 6-7" />
  {:else if name === 'close'}
    <path d="m4 4 8 8M12 4l-8 8" />
  {:else if name === 'lock'}
    <rect x="3" y="7" width="10" height="7" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
  {:else if name === 'net'}
    <rect x="1.8" y="1.8" width="12.4" height="12.4" rx="2" stroke-dasharray="2 2" /><circle cx="8" cy="8" r="2" />
  {:else if name === 'chev'}
    <path d="m6 4 4 4-4 4" />
  {:else if name === 'box'}
    <path d="M8 1.8 13.5 4.8v6.4L8 14.2 2.5 11.2V4.8L8 1.8Z" /><path d="M2.5 4.8 8 8l5.5-3.2M8 8v6.2" />
  {:else if name === 'gear'}
    <circle cx="8" cy="8" r="2.2" /><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4" />
  {:else if name === 'db'}
    <ellipse cx="8" cy="3.8" rx="5" ry="2" /><path d="M3 3.8v8.4c0 1.1 2.2 2 5 2s5-.9 5-2V3.8M3 8c0 1.1 2.2 2 5 2s5-.9 5-2" />
  {:else if name === 'web'}
    <rect x="1.8" y="2.5" width="12.4" height="11" rx="1.6" /><path d="M1.8 5.5h12.4" />
  {:else if name === 'plus'}
    <path d="M8 3v10M3 8h10" />
  {:else if name === 'minus'}
    <path d="M3 8h10" />
  {:else if name === 'fit'}
    <path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" />
  {:else if name === 'contrast'}
    <circle cx="8" cy="8" r="5.5" /><path d="M8 2.5v11a5.5 5.5 0 0 0 0-11Z" fill="currentColor" />
  {:else if name === 'warn'}
    <path d="M8 2 14 13H2L8 2Z" /><path d="M8 6.5v3M8 11.2v.1" />
  {:else if name === 'play'}
    <path d="M5 3.5v9l7-4.5-7-4.5Z" />
  {:else if name === 'stop'}
    <rect x="4" y="4" width="8" height="8" rx="1.2" />
  {/if}
</svg>

<style>
  svg {
    flex: none;
    stroke: currentColor;
    stroke-width: 1.3;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
</style>
