<script lang="ts">
  /** Ilustraciones isométricas sencillas de activos, en azul sobre una baldosa clara. */
  import type { AssetKind } from './data';
  let { kind, size = '4.2em' }: { kind: AssetKind; size?: string } = $props();
</script>

<span class="tile" style={`--s:${size}`} aria-hidden="true">
  <svg viewBox="0 0 48 48">
    {#if kind === 'box'}
      <path d="M24 8 39 16v16L24 40 9 32V16z" fill="#93C5FD" />
      <path d="M24 8 39 16 24 24 9 16z" fill="#DBEAFE" />
      <path d="M24 24v16L9 32V16z" fill="#60A5FA" />
      <path d="m16.5 12 15 8v6" stroke="#2563EB" stroke-width="2" fill="none" />
    {:else if kind === 'truck'}
      <path d="M6 18 26 10l12 6v12L18 36 6 30z" fill="#93C5FD" />
      <path d="M6 18 26 10l12 6-20 8z" fill="#DBEAFE" />
      <path d="M18 24v12L6 30V18z" fill="#60A5FA" />
      <path d="m26 22 10-4v8l-10 4z" fill="#2563EB" />
      <circle cx="12" cy="34" r="3" fill="#1E3A8A" /><circle cx="30" cy="31" r="3" fill="#1E3A8A" />
    {:else if kind === 'forklift'}
      <path d="M14 18 28 12l8 4v12l-14 6-8-4z" fill="#93C5FD" />
      <path d="M14 18 28 12l8 4-14 6z" fill="#DBEAFE" />
      <path d="M22 22v12l-8-4V18z" fill="#60A5FA" />
      <path d="M10 14v20M8 33l8 4" stroke="#2563EB" stroke-width="2.4" stroke-linecap="round" />
      <path d="m24 12 6-6 4 2" stroke="#1E3A8A" stroke-width="2" fill="none" />
      <circle cx="18" cy="35" r="2.6" fill="#1E3A8A" /><circle cx="31" cy="30" r="2.6" fill="#1E3A8A" />
    {:else if kind === 'ac'}
      <path d="M8 18 32 10l8 4v10L16 32l-8-4z" fill="#DBEAFE" />
      <path d="M16 22v10l-8-4V18z" fill="#93C5FD" />
      <path d="M8 18 32 10l8 4-24 8z" fill="#EFF6FF" />
      <path d="m18 26 18-6M18 29l18-6" stroke="#60A5FA" stroke-width="1.6" />
      <path d="M20 36c2 2 4 2 6 0M26 38c2 2 4 2 6 0" stroke="#2563EB" stroke-width="1.6" fill="none" />
    {:else if kind === 'compressor'}
      <ellipse cx="24" cy="28" rx="14" ry="7" fill="#60A5FA" />
      <path d="M10 22v6c0 4 6 7 14 7s14-3 14-7v-6" fill="#93C5FD" />
      <ellipse cx="24" cy="22" rx="14" ry="7" fill="#DBEAFE" />
      <path d="M24 15v-5h6" stroke="#2563EB" stroke-width="2.2" fill="none" stroke-linecap="round" />
      <circle cx="31" cy="10" r="3" fill="#2563EB" />
    {:else}
      <path d="M8 20 28 12l12 6-20 8z" fill="#DBEAFE" />
      <path d="M8 20v3l12 6v-3zM40 18v3l-20 8v-3z" fill="#60A5FA" />
      <path d="M11 23v12M18 27v12M37 21v12" stroke="#2563EB" stroke-width="2" stroke-linecap="round" />
    {/if}
  </svg>
</span>

<style>
  .tile {
    display: grid;
    place-items: center;
    flex: none;
    width: var(--s);
    height: var(--s);
    border-radius: 28%;
    background: #eef4ff;
  }
  svg {
    width: 82%;
    height: 82%;
  }
</style>
