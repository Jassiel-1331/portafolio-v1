<script lang="ts">
  /** Marca genérica de la app de ejemplo (misma familia que Nodo ERP). */
  let { size = 22, light = false }: { size?: number; light?: boolean } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
  <rect x="2" y="2" width="9" height="9" rx="2.5" fill={light ? '#93C5FD' : '#2563EB'} />
  <rect x="13" y="13" width="9" height="9" rx="2.5" fill="#0E9F9A" />
  <circle cx="17.5" cy="6.5" r="4" fill="none" stroke={light ? '#93C5FD' : '#2563EB'} stroke-width="2" />
  <path d="M6.5 13v4.5h4.5" fill="none" stroke="#0E9F9A" stroke-width="2" stroke-linecap="round" />
</svg>
