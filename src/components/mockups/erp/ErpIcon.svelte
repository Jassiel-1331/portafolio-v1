<script lang="ts">
  // Íconos de trazo simples para el ERP de ejemplo.
  interface Props {
    name: 'box' | 'funnel' | 'chart' | 'phone' | 'search' | 'close' | 'web' | 'sync' | 'signal' | 'nosignal' | 'check' | 'arrow' | 'user' | 'clock';
    size?: number;
  }
  let { name, size = 16 }: Props = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.6"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  {#if name === 'box'}
    <path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z" /><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9" />
  {:else if name === 'funnel'}
    <path d="M4 5h16l-6 7.5V19l-4 1.5v-8z" />
  {:else if name === 'chart'}
    <path d="M4 20V10M10 20V4M16 20v-7M21 20H3" />
  {:else if name === 'phone'}
    <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" /><path d="M10.5 18.5h3" />
  {:else if name === 'search'}
    <circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" />
  {:else if name === 'close'}
    <path d="M6 6l12 12M18 6 6 18" />
  {:else if name === 'web'}
    <rect x="3" y="4.5" width="18" height="13" rx="2" /><path d="M8.5 21h7M12 17.5V21" />
  {:else if name === 'sync'}
    <path d="M20 11a8 8 0 0 0-14.3-4.3L4 9M4 13a8 8 0 0 0 14.3 4.3L20 15" /><path d="M4 4v5h5M20 20v-5h-5" />
  {:else if name === 'signal'}
    <path d="M4 20v-3M9 20v-7M14 20V9M19 20V4" />
  {:else if name === 'nosignal'}
    <path d="M4 20v-3M9 20v-7" /><path d="M14 20v-2M19 20v-2" opacity=".4" /><path d="m14 5 6 6M20 5l-6 6" />
  {:else if name === 'check'}
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  {:else if name === 'arrow'}
    <path d="M5 12h14M13 6l6 6-6 6" />
  {:else if name === 'user'}
    <circle cx="12" cy="8.5" r="4" /><path d="M4.5 20.5c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5" />
  {:else if name === 'clock'}
    <circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" />
  {/if}
</svg>
