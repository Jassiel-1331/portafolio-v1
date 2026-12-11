<script lang="ts">
  /** Marca de FinCore: un libro contable en un cuadro azul. */
  let { size = 22 }: { size?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
  <rect x="1" y="1" width="22" height="22" rx="5.5" fill="#1F5FD0" />
  <path d="M7 6.5h10M12 6.5v11M8.5 11h7M8.5 14.5h7" stroke="white" stroke-width="1.9" stroke-linecap="round" fill="none" />
</svg>
