<script lang="ts">
  /**
   * Runescope como mini app, basada en la app real: portada (recorte de una captura real) y un Lab
   * con sus pestañas Ejecución, Runtime Map y Pruebas de carga, recreadas y animadas con el scroll.
   * El repositorio "acme/tienda-demo" y todas las cifras son datos de ejemplo.
   */
  import BrowserFrame from './BrowserFrame.svelte';
  import ScreenDeck from './ScreenDeck.svelte';
  import Icon from './runescope/Icon.svelte';
  import Landing from './runescope/Landing.svelte';
  import RunScreen from './runescope/RunScreen.svelte';
  import MapScreen from './runescope/MapScreen.svelte';
  import LoadScreen from './runescope/LoadScreen.svelte';
  import { LAB, REPO, LEGEND, NODES, type NodeId, type Phase } from './runescope/data';
  import { panelProgress, deckState } from '../../lib/progress.svelte';

  const progress = panelProgress('runescope');
  const p = $derived(progress.value);
  const N = 4; // 0 portada · 1 ejecución · 2 runtime map · 3 pruebas de carga
  const deck = deckState(() => p, N);

  /** Avance local de la pantalla i: las anteriores quedan completas y las siguientes, por empezar. */
  const lf = (i: number) => (i === deck.index ? deck.local : i < deck.index ? 1 : 0);

  // Pestañas en el orden de la app real; cada una apunta a su pantalla del mazo.
  const tabs = [
    { label: 'Runtime Map', to: 2, path: 'mapa' },
    { label: 'Ejecución', to: 1, path: 'ejecucion' },
    { label: 'Pruebas de carga', to: 3, path: 'carga' },
    { label: 'Configuración', to: -1, path: '' },
  ];

  const inLab = $derived(deck.index > 0);
  const live = $derived(deck.index > 1 || (deck.index === 1 && deck.local >= 0.8));
  const url = $derived(
    inLab ? `runescope.app/labs/${LAB}/${tabs.find((t) => t.to === deck.index)?.path ?? ''}` : 'runescope.app',
  );

  let selected = $state<NodeId | null>(null);
  const sel = $derived(NODES.find((n) => n.id === selected));
  // Fase que se resalta en la leyenda del Inspector.
  const phase = $derived<Phase>(
    deck.index === 1 ? (live ? 'marcha' : 'preparando') : deck.index === 2 ? (lf(2) < 0.38 ? 'preparando' : 'marcha') : deck.index === 3 && lf(3) >= 0.8 ? 'completado' : 'marcha',
  );
</script>

<BrowserFrame {url}>
  <div class="app" class:lab={inLab}>
    <!-- Portada -->
    <div class="view landing" inert={inLab} aria-hidden={inLab}>
      <Landing t={lf(0)} onEnter={() => deck.go(1)} />
    </div>

    <!-- Lab -->
    <div class="view labv" inert={!inLab} aria-hidden={!inLab}>
      <nav class="rail" aria-label="Runescope">
        <span class="logo" aria-hidden="true">
          <svg viewBox="0 0 20 20" width="18" height="18"><path d="M10 1.5 18.5 10 10 18.5 1.5 10Z" /><path d="M7.5 12.5 12.5 7.5M7.8 8.2h.1M12.2 11.8h.1" /></svg>
        </span>
        <span class="r-btn on" aria-hidden="true"><Icon name="box" size={14} /></span>
        <span class="r-btn bottom" aria-hidden="true"><Icon name="contrast" size={13} /></span>
      </nav>
      <div class="main">
        <header class="top">
          <p class="crumb"><span class="dots" aria-hidden="true">⁘</span><span class="c-l">Labs</span><span class="sep">›</span><b>{LAB}</b></p>
          <span class="status" class:live><i></i>{live ? 'En ejecución' : 'Preparando'}</span>
          <code class="repo">{REPO}</code>
          <button class="stop" onclick={() => deck.go(0)} title="Volver a la portada"><Icon name="stop" size={10} />Detener</button>
        </header>
        <nav class="tabs" aria-label="Secciones del Lab">
          <span class="ind" style={`--i:${Math.max(0, tabs.findIndex((t) => t.to === deck.index))}`} aria-hidden="true"></span>
          {#each tabs as t}
            <button class:on={t.to === deck.index} disabled={t.to < 0} aria-current={t.to === deck.index ? 'page' : undefined} onclick={() => deck.go(t.to)}>{t.label}</button>
          {/each}
        </nav>
        <div class="body">
          <div class="stage">
            <ScreenDeck index={Math.max(0, deck.index - 1)} count={3} label="Pestañas del Lab">
              {#snippet screen(i)}
                {#if i === 0}
                  <RunScreen t={lf(1)} />
                {:else if i === 1}
                  <MapScreen t={lf(2)} {selected} onSelect={(id) => (selected = id)} />
                {:else}
                  <LoadScreen t={lf(3)} />
                {/if}
              {/snippet}
            </ScreenDeck>
          </div>
          <aside class="insp" aria-label="Inspector">
            <b class="i-t">Inspector</b>
            {#if sel}
              <p class="i-d"><b>{sel.name}</b> · {sel.tech}<br />Contenedor rs-{LAB}-{sel.kind}{sel.port ? ` · puerto ${sel.port}` : ''}<br />CPU {sel.cpu} % · Memoria {sel.mem} %</p>
              <button class="i-x" onclick={() => (selected = null)}>Cerrar detalle</button>
            {:else}
              <p class="i-d">Selecciona un componente para ver su salud, sus recursos y su configuración.</p>
            {/if}
            <p class="i-h">Cómo leer el movimiento</p>
            <ul>
              {#each LEGEND as l}
                <li class:hl={l.id === phase}><span class="lg {l.id}" aria-hidden="true"></span><span><b>{l.t}</b><small>{l.d}</small></span></li>
              {/each}
            </ul>
          </aside>
        </div>
      </div>
    </div>
  </div>
</BrowserFrame>

<style>
  .app {
    position: relative;
    container: rs / inline-size;
    height: clamp(380px, 56vh, 520px);
    overflow: hidden;
    background: #090e13;
    color: #e6edf0;
    font-family: var(--sans);
  }
  .view {
    position: absolute;
    inset: 0;
    transition:
      transform 0.9s cubic-bezier(0.76, 0, 0.24, 1),
      opacity 0.6s;
  }
  .landing {
    transform: none;
  }
  .labv {
    overflow: hidden;
    display: grid;
    grid-template-columns: 52px minmax(0, 1fr);
    transform: translate3d(100%, 0, 0);
  }
  .app.lab .landing {
    transform: translate3d(-30%, 0, 0);
    opacity: 0;
  }
  .app.lab .labv {
    transform: none;
  }

  /* Riel izquierdo */
  .rail {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 12px 0;
    background: #05080b;
    border-right: 1px solid rgb(120 170 160 / 0.1);
  }
  .logo svg {
    fill: none;
    stroke: #4fdea7;
    stroke-width: 1.4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .r-btn {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: 8px;
    color: #7d8b94;
  }
  .r-btn.on {
    position: relative;
    background: #12212a;
    color: #e6edf0;
  }
  .r-btn.on::before {
    content: '';
    position: absolute;
    left: -11px;
    top: 7px;
    bottom: 7px;
    width: 2px;
    border-radius: 2px;
    background: #4fdea7;
  }
  .r-btn.bottom {
    margin-top: auto;
  }

  .main {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 42px;
    flex: none;
    padding: 0 12px 0 14px;
  }
  .crumb {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    font-size: 12.5px;
    white-space: nowrap;
  }
  .dots {
    color: #8fd3ff;
  }
  .c-l,
  .sep {
    color: #7d8b94;
  }
  .crumb b {
    font-weight: 600;
  }
  .status {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 8px;
    border-radius: 6px;
    background: #0f1a22;
    box-shadow: inset 0 0 0 1px rgb(143 211 255 / 0.25);
    color: #8fd3ff;
    font-size: 10.5px;
    white-space: nowrap;
    transition:
      color 0.4s,
      box-shadow 0.4s;
  }
  .status i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
  }
  .status.live {
    color: #75f2c0;
    box-shadow: inset 0 0 0 1px rgb(79 222 167 / 0.35);
  }
  .repo {
    margin-left: auto;
    color: #7d8b94;
    font-family: var(--mono);
    font-size: 10.5px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .stop {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    border: 0;
    border-radius: 6px;
    background: #12212a;
    color: #e6edf0;
    font: inherit;
    font-size: 11px;
    cursor: pointer;
  }
  .tabs {
    position: relative;
    display: grid;
    grid-template-columns: repeat(4, max-content);
    gap: 4px;
    flex: none;
    padding: 0 10px;
    border-bottom: 1px solid rgb(120 170 160 / 0.12);
  }
  .tabs button {
    width: 118px;
    padding: 8px 0 9px;
    border: 0;
    background: transparent;
    color: #9fb0b8;
    font: inherit;
    font-size: 12px;
    cursor: pointer;
    transition: color 0.3s;
  }
  .tabs button.on {
    color: #75f2c0;
    font-weight: 600;
  }
  .tabs button:disabled {
    cursor: default;
    opacity: 0.6;
  }
  .ind {
    position: absolute;
    left: 10px;
    bottom: -1px;
    width: 118px;
    height: 2px;
    background: #4fdea7;
    transform: translateX(calc(var(--i) * 122px));
    transition: transform 0.6s var(--ease-out);
  }
  .body {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 200px;
  }
  .stage {
    min-height: 0;
  }
  .stage :global(.screen:not(.active)) {
    filter: none;
    opacity: 0.2;
  }

  /* Inspector */
  .insp {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-height: 0;
    padding: 12px;
    border-left: 1px solid rgb(120 170 160 / 0.1);
    background: #0b1117;
    overflow: hidden;
    font-size: 11px;
  }
  .i-t {
    font-size: 12.5px;
  }
  .i-d {
    margin: 0;
    color: #9fb0b8;
    line-height: 1.45;
  }
  .i-d b {
    color: #e6edf0;
  }
  .i-x {
    align-self: flex-start;
    padding: 0;
    border: 0;
    background: none;
    color: #75f2c0;
    font: inherit;
    cursor: pointer;
  }
  .i-h {
    margin: 6px 0 0;
    padding-top: 8px;
    border-top: 1px solid rgb(120 170 160 / 0.1);
    font-weight: 600;
  }
  .insp ul {
    display: grid;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .insp li {
    display: grid;
    grid-template-columns: 12px 1fr;
    gap: 8px;
    opacity: 0.55;
    transition: opacity 0.4s;
  }
  .insp li.hl {
    opacity: 1;
  }
  .insp li span:last-child {
    display: grid;
    line-height: 1.3;
  }
  .insp li b {
    font-size: 11px;
  }
  .insp li small {
    color: #7d8b94;
    font-size: 9.5px;
  }
  .lg {
    width: 11px;
    height: 11px;
    margin-top: 2px;
    border-radius: 50%;
    border: 1.5px solid #9fb0b8;
  }
  .lg.espera {
    border-style: dotted;
  }
  .lg.preparando {
    border-color: rgb(143 211 255 / 0.3);
    border-top-color: #8fd3ff;
  }
  .lg.marcha {
    border-color: #3e7bff;
    border-right-color: transparent;
  }
  .lg.cerrando {
    border-color: #f5b454;
    border-top-color: transparent;
  }
  .lg.fallo {
    border-color: #ff6b81;
    background: radial-gradient(#ff6b81 30%, transparent 35%);
  }
  .lg.completado {
    border-color: #4fdea7;
    background: radial-gradient(#4fdea7 30%, transparent 35%);
  }
  button:focus-visible {
    outline: 2px solid #4fdea7;
    outline-offset: 2px;
  }

  @container rs (max-width: 900px) {
    .body {
      grid-template-columns: minmax(0, 1fr);
    }
    .insp {
      display: none;
    }
  }
  @container rs (max-width: 700px) {
    .repo {
      display: none;
    }
    .stop {
      margin-left: auto;
    }
  }
  @container rs (max-width: 560px) {
    .labv {
      grid-template-columns: minmax(0, 1fr);
    }
    .rail {
      display: none;
    }
    .tabs {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0;
      padding: 0;
    }
    .tabs button {
      width: auto;
      font-size: 11px;
    }
    .tabs button:disabled {
      display: none;
    }
    .ind {
      left: 0;
      width: calc(100% / 3);
      transform: translateX(calc(var(--i) * 100%));
    }
    .status {
      display: none;
    }
  }
  @media (max-width: 560px) {
    .app {
      height: 600px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .view,
    .ind {
      transition: none;
    }
  }
</style>
