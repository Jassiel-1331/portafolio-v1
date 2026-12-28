<script lang="ts">
  /**
   * App móvil de toma física de activos fijos (recreación con datos ficticios).
   * Flujo: login → inicio → nueva toma (ubicación) → lectura → catálogo.
   * Se recorre con sus botones; `inicial` es la pantalla con la que abre.
   */
  import PhoneFrame from './PhoneFrame.svelte';
  import Glyph from './tomas/Glyph.svelte';
  import Login from './tomas/Login.svelte';
  import Inicio from './tomas/Inicio.svelte';
  import Ubicacion from './tomas/Ubicacion.svelte';
  import Lectura from './tomas/Lectura.svelte';
  import Catalogo from './tomas/Catalogo.svelte';
  import { deckState } from '../../lib/progress.svelte';

  let {
    width = 'clamp(260px, 24vw, 330px)',
    caption = 'Recreación con datos ficticios',
    inicial = 0,
  }: { width?: string; caption?: string; inicial?: number } = $props();

  const N = 5;
  // svelte-ignore state_referenced_locally (solo importa con cuál abre)
  const deck = deckState(N, inicial);

  const names = ['Inicio de sesión', 'Inicio', 'Nueva toma: ubicación', 'Toma en curso: lectura', 'Catálogo de activos'];
  // Pestañas de la barra inferior y la pantalla a la que llevan.
  const nav = [
    { icon: 'home', label: 'Inicio', to: 1 },
    { icon: 'clipboard', label: 'Tomas', to: 2 },
    { icon: 'scan', label: 'Escanear', to: 3, center: true },
    { icon: 'cube', label: 'Activos', to: 4 },
    { icon: 'menu', label: 'Menú', to: 0 },
  ];
  const showNav = $derived(deck.index === 1 || deck.index === 4);
  const activeTab = $derived(deck.index === 4 ? 3 : 0);
  // La pestaña activa ocupa más ancho para mostrar su nombre; la píldora se coloca sobre ella.
  const frs = $derived(nav.map((t, i) => (i === activeTab ? 1.8 : t.center ? 1.1 : 1)));
  const total = $derived(frs.reduce((a, b) => a + b, 0));
  const pillLeft = $derived(frs.slice(0, activeTab).reduce((a, b) => a + b, 0) / total);
  const pillW = $derived(frs[activeTab] / total);
</script>

<PhoneFrame {width} {caption} lightStatus={deck.index === 0} label={`App móvil de toma física: ${names[deck.index]}`}>
  <div class="app">
    {#each names as _, i}
      <section class="scr" class:cur={i === deck.index} aria-hidden={i !== deck.index} inert={i !== deck.index}>
        {#if i === 0}
          <Login local={1} onenter={() => deck.go(1)} />
        {:else if i === 1}
          <Inicio local={1} onnew={() => deck.go(2)} onall={() => deck.go(2)} />
        {:else if i === 2}
          <Ubicacion local={1} onback={() => deck.go(1)} onstart={() => deck.go(3)} />
        {:else if i === 3}
          <Lectura local={1} onback={() => deck.go(2)} onsend={() => deck.go(4)} />
        {:else}
          <Catalogo local={1} />
        {/if}
      </section>
    {/each}

    <nav
      class="tabbar"
      class:show={showNav}
      aria-label="Navegación de la app"
      inert={!showNav}
      style={`grid-template-columns:${frs.map((f) => `${f}fr`).join(' ')};--l:${pillLeft};--w:${pillW}`}
    >
      <span class="pill" aria-hidden="true"></span>
      {#each nav as t, i}
        <button
          class:center={t.center}
          class:on={i === activeTab}
          aria-label={t.label}
          aria-current={i === activeTab ? 'page' : undefined}
          onclick={() => deck.go(t.to)}
        >
          <Glyph name={t.icon} size="1.7em" />
          {#if i === activeTab}<span class="lbl">{t.label}</span>{/if}
        </button>
      {/each}
    </nav>
  </div>
</PhoneFrame>

<style>
  .app {
    position: absolute;
    inset: 0;
    font-family: var(--sans);
    -webkit-font-smoothing: antialiased;
  }
  .scr {
    position: absolute;
    inset: 0;
    opacity: 0;
    visibility: hidden;
    content-visibility: hidden;
  }
  .scr.cur {
    opacity: 1;
    visibility: visible;
    content-visibility: visible;
  }
  .tabbar {
    position: absolute;
    left: 1.6em;
    right: 1.6em;
    bottom: 2.6em;
    z-index: 5;
    display: grid;
    transition:
      transform 0.25s cubic-bezier(0.32, 0.72, 0, 1),
      grid-template-columns 0.25s cubic-bezier(0.32, 0.72, 0, 1);
    align-items: center;
    height: 6em;
    padding: 0 0.6em;
    border-radius: 3em;
    background: #fff;
    box-shadow: 0 1em 2.4em -0.8em rgb(15 23 42 / 0.35);
    transform: translateY(10em);
  }
  .tabbar.show {
    transform: none;
  }
  .pill {
    position: absolute;
    top: 0.8em;
    left: calc(0.6em + (100% - 1.2em) * var(--l));
    width: calc((100% - 1.2em) * var(--w));
    height: 4.4em;
    border-radius: 2.4em;
    background: #0f172a;
    transition:
      left 0.25s cubic-bezier(0.32, 0.72, 0, 1),
      width 0.25s cubic-bezier(0.32, 0.72, 0, 1);
  }
  .tabbar button {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4em;
    height: 4.4em;
    border: 0;
    background: none;
    color: #6b7280;
    font: 600 1.15em/1 var(--sans);
    font-size: 1em;
    cursor: pointer;
  }
  .tabbar button.on {
    color: #fff;
  }
  .lbl {
    font-size: 1.2em;
  }
  .tabbar .center {
    width: 4.6em;
    height: 4.6em;
    justify-self: center;
    border-radius: 1.5em;
    background: #2563eb;
    color: #fff;
    box-shadow: 0 0.6em 1.4em -0.4em rgb(37 99 235 / 0.7);
  }
  @media (prefers-reduced-motion: reduce) {
    .tabbar,
    .pill {
      transition: none;
    }
  }
</style>
