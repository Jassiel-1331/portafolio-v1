<script lang="ts">
  /** Marca de FinCore: un cuadro oscuro con la "T" doble de la app. */
  let { size = 22 }: { size?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
  <rect x="0.5" y="0.5" width="23" height="23" rx="5" fill="#173F9E" />
  <path d="M6.5 7h11M6.5 10.5h11M12 10.5V18M9 14h6" stroke="white" stroke-width="1.7" stroke-linecap="round" fill="none" />
</svg>
