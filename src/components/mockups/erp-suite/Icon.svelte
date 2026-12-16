<script lang="ts">
  // Íconos de trazo para el ERP de ejemplo (claro).
  export type IconName =
    | 'cart' | 'doc' | 'bill' | 'truck' | 'search' | 'clip' | 'building' | 'box' | 'pin' | 'layers' | 'store'
    | 'check' | 'off' | 'edit' | 'trash' | 'download' | 'plus' | 'calendar' | 'chat' | 'chevron' | 'trend' | 'scale'
    | 'wallet' | 'target' | 'clock' | 'barcode';
  interface Props {
    name: IconName;
    size?: number;
  }
  let { name, size = 16 }: Props = $props();
</script>

<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  {#if name === 'cart'}
    <circle cx="9" cy="20" r="1.3" /><circle cx="17" cy="20" r="1.3" /><path d="M3 4h2.2l2.3 11h10.8L20.5 7H6.4" />
  {:else if name === 'doc'}
    <path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4M10 12h5M10 16h5" />
  {:else if name === 'bill'}
    <rect x="5" y="3" width="14" height="18" rx="2" /><path d="M12 7.5v9M14.3 9.2c-.5-.8-1.3-1.2-2.3-1.2-1.3 0-2.2.7-2.2 1.7 0 2.4 4.6 1.2 4.6 3.6 0 1-.9 1.8-2.4 1.8-1 0-1.9-.4-2.4-1.2" />
  {:else if name === 'truck'}
    <path d="M2.5 6h11v10h-11zM13.5 9.5h4l3 3.5V16h-7" /><circle cx="6.5" cy="17.5" r="1.7" /><circle cx="17" cy="17.5" r="1.7" />
  {:else if name === 'search'}
    <circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" />
  {:else if name === 'clip'}
    <rect x="5.5" y="4.5" width="13" height="16.5" rx="2" /><path d="M9 4.5V3h6v1.5M9 12.5l2 2 4-4" />
  {:else if name === 'building'}
    <path d="M4 21V5l8-2v18M12 8h8v13M3 21h18M7.5 8h1M7.5 12h1M7.5 16h1M15.5 12h1M15.5 16h1" />
  {:else if name === 'box'}
    <path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z" /><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9" />
  {:else if name === 'pin'}
    <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" />
  {:else if name === 'layers'}
    <path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5" />
  {:else if name === 'store'}
    <path d="M4 9.5V20h16V9.5M3 9.5 5 4h14l2 5.5c0 1.4-1.1 2.3-2.4 2.3s-2.3-.9-2.3-2.3c0 1.4-1.1 2.3-2.4 2.3S10.6 10.9 10.6 9.5c0 1.4-1 2.3-2.3 2.3S6 10.9 6 9.5" /><path d="M10 20v-5h4v5" />
  {:else if name === 'check'}
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  {:else if name === 'off'}
    <circle cx="12" cy="12" r="8.5" /><path d="m6 6 12 12" />
  {:else if name === 'edit'}
    <path d="M4 20h4L19.5 8.5l-4-4L4 16z" /><path d="m13.5 6.5 4 4" />
  {:else if name === 'trash'}
    <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5" />
  {:else if name === 'download'}
    <path d="M12 4v11M7 10.5l5 5 5-5M4.5 20h15" />
  {:else if name === 'plus'}
    <path d="M12 5v14M5 12h14" />
  {:else if name === 'calendar'}
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" />
  {:else if name === 'chat'}
    <path d="M4 5h16v11H9l-5 4z" /><path d="M8 9.5h8M8 12.5h5" />
  {:else if name === 'chevron'}
    <path d="m7 10 5 5 5-5" />
  {:else if name === 'trend'}
    <path d="M3 7l6.5 6.5 4-4L21 17" /><path d="M15 17h6v-6" />
  {:else if name === 'scale'}
    <path d="M12 4v16M7 20h10M5 8h14M5 8l-2.5 6a3 3 0 0 0 5 0zM19 8l-2.5 6a3 3 0 0 0 5 0z" />
  {:else if name === 'wallet'}
    <rect x="3" y="6" width="18" height="13" rx="2.5" /><path d="M16 12.5h2M3 9.5h18" />
  {:else if name === 'target'}
    <circle cx="12" cy="12" r="7.5" /><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
  {:else if name === 'clock'}
    <circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" />
  {:else if name === 'barcode'}
    <path d="M4 5v14M7 5v14M10.5 5v14M13 5v14M16.5 5v14M20 5v14" />
  {/if}
</svg>
