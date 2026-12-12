<script lang="ts">
  /**
   * Runtime Map: arriba, el resumen de salud tal como sale en la app (recorte real);
   * abajo, el mapa recreado, donde los componentes despiertan y el tráfico empieza a fluir.
   */
  import Icon from './Icon.svelte';
  import salud from '../../../assets/real/runescope-salud.webp';
  import { NODES, EDGES, seg, type NodeId, type Phase } from './data';

  interface Props {
    t: number;
    selected: NodeId | null;
    onSelect: (id: NodeId | null) => void;
  }
  let { t, selected, onSelect }: Props = $props();

  const phaseOf = (i: number): Phase => (t < 0.12 + i * 0.08 ? 'espera' : t < 0.38 + i * 0.08 ? 'preparando' : 'marcha');
  const traffic = $derived(t >= 0.7);
  const calls = $derived(Math.round(seg(t, 0.7, 1) * 184));
  const label: Record<Phase, string> = {
    espera: 'En espera',
    preparando: 'Preparando',
    marcha: 'En marcha',
    cerrando: 'Cerrando',
    fallo: 'Con fallo',
    completado: 'Completado',
  };
</script>

<div class="map">
  <figure class="real">
    <img src={salud.src} width={salud.width} height={salud.height} alt="Resumen de salud del Lab en la app real de Runescope" loading="lazy" decoding="async" />
    <figcaption>Captura real</figcaption>
  </figure>

  <section class="card">
    <p class="c-h">
      <b>Runtime Map</b><span class="cfg">◌ Configurado</span><span class="obs">● Observado</span>
      <span class="zoom" aria-hidden="true"><Icon name="plus" size={12} /><Icon name="minus" size={12} /><Icon name="fit" size={12} /></span>
    </p>
    <div class="area">
      {#each NODES as n, i}
        {@const ph = phaseOf(i)}
        <button
          class="node {ph}"
          class:sel={selected === n.id}
          style={`grid-area:n${i}`}
          onclick={() => onSelect(selected === n.id ? null : n.id)}
          aria-pressed={selected === n.id}
        >
          <span class="top">
            <span class="ring {ph}" aria-hidden="true"><Icon name={n.kind === 'db' ? 'db' : n.kind === 'api' ? 'gear' : 'web'} size={13} /></span>
            <span class="nm"><b>{n.name}</b><small>{n.tech}</small></span>
            {#if ph === 'marcha'}<span class="sano"><Icon name="check" size={10} />Sano</span>{/if}
          </span>
          <span class="st">{label[ph]}{ph === 'marcha' ? (traffic ? ` · ${Math.round(calls * (i === 2 ? 2.2 : 1))} llamadas` : ', sin llamadas') : ''}</span>
          <span class="bars">
            <span>CPU</span><i style={`--w:${ph === 'marcha' ? n.cpu * (traffic ? 4 : 1) : 0}%`}></i><code>{(ph === 'marcha' ? n.cpu * (traffic ? 4 : 1) : 0).toFixed(1)} %</code>
            <span>Mem</span><i style={`--w:${ph === 'marcha' ? n.mem : 0}%`}></i><code>{ph === 'marcha' ? n.mem : 0} %</code>
          </span>
        </button>
      {/each}
      {#each EDGES as e, i}
        <div class="edge" class:flow={traffic} style={`grid-area:e${i}`}>
          <span class="ln" aria-hidden="true"></span>
          <span class="lb">{e.label}</span>
          {#if traffic}
            <span class="dot" aria-hidden="true"></span><span class="dot d2" aria-hidden="true"></span>
            <span class="lat">p95 {e.p95} ms</span>
          {/if}
        </div>
      {/each}
    </div>
  </section>
</div>

<style>
  .map {
    display: flex;
    flex-direction: column;
    gap: 10px;
    height: 100%;
    padding: 12px;
    font-size: 11.5px;
  }
  .real {
    position: relative;
    margin: 0;
    border-radius: 10px;
    overflow: hidden;
    flex: none;
    box-shadow: inset 0 0 0 1px rgb(120 170 160 / 0.12);
  }
  .real img {
    display: block;
    width: 100%;
    height: auto;
  }
  figcaption {
    position: absolute;
    right: 8px;
    bottom: 8px;
    padding: 2px 7px;
    border-radius: 99px;
    background: rgb(8 14 20 / 0.85);
    box-shadow: inset 0 0 0 1px rgb(79 222 167 / 0.35);
    color: #75f2c0;
    font-family: var(--mono);
    font-size: 9.5px;
  }
  .card {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    border-radius: 10px;
    background: #0c1318;
    box-shadow: inset 0 0 0 1px rgb(120 170 160 / 0.12);
  }
  .c-h {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0;
    padding: 9px 12px;
    border-bottom: 1px solid rgb(120 170 160 / 0.1);
  }
  .c-h b {
    font-weight: 600;
    font-size: 12.5px;
  }
  .cfg,
  .obs {
    font-size: 10.5px;
    color: #7d8b94;
  }
  .obs {
    color: #cfd8dc;
  }
  .zoom {
    display: flex;
    margin-left: auto;
    color: #9fb0b8;
  }
  .zoom :global(svg) {
    padding: 4px;
    width: 20px;
    height: 20px;
    box-shadow: inset 0 0 0 1px rgb(120 170 160 / 0.16);
  }
  .area {
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 56px minmax(0, 1fr) 56px minmax(0, 1fr);
    grid-template-areas: 'n0 e0 n1 e1 n2';
    align-items: center;
    padding: 12px;
    background-image: radial-gradient(rgb(120 170 160 / 0.12) 1px, transparent 1px);
    background-size: 14px 14px;
  }
  .node {
    display: grid;
    gap: 6px;
    padding: 9px 10px;
    border: 0;
    border-radius: 9px;
    background: #0f171e;
    box-shadow: inset 0 0 0 1px rgb(120 170 160 / 0.16);
    color: #e6edf0;
    font: inherit;
    text-align: left;
    cursor: pointer;
    opacity: 0.55;
    transition:
      opacity 0.5s,
      box-shadow 0.3s,
      transform 0.5s var(--ease-out);
  }
  .node.preparando,
  .node.marcha {
    opacity: 1;
  }
  .node:hover,
  .node.sel {
    box-shadow: inset 0 0 0 1px #4fdea7;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
  }
  .ring {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    flex: none;
    border-radius: 50%;
    color: #9fb0b8;
    box-shadow: inset 0 0 0 1.5px rgb(159 176 184 / 0.35);
  }
  .ring.espera {
    animation: breathe 2.6s ease-in-out infinite;
  }
  .ring.preparando {
    color: #8fd3ff;
    box-shadow: inset 0 0 0 1.5px rgb(143 211 255 / 0.25);
    position: relative;
  }
  .ring.preparando::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: 1.5px solid transparent;
    border-top-color: #8fd3ff;
    animation: spin 1.4s linear infinite;
  }
  .ring.marcha {
    color: #4fdea7;
    box-shadow:
      inset 0 0 0 1.5px #4fdea7,
      0 0 12px rgb(79 222 167 / 0.35);
  }
  @keyframes breathe {
    50% {
      opacity: 0.45;
    }
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  .nm {
    display: grid;
    min-width: 0;
    line-height: 1.2;
  }
  .nm b {
    font-size: 12px;
    font-weight: 600;
  }
  .nm small {
    color: #7d8b94;
    font-size: 10px;
  }
  .sano {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    margin-left: auto;
    padding: 2px 6px;
    border-radius: 5px;
    background: #102822;
    color: #75f2c0;
    box-shadow: inset 0 0 0 1px rgb(79 222 167 / 0.35);
    font-size: 9.5px;
    animation: pop 0.4s var(--ease-out);
  }
  @keyframes pop {
    from {
      transform: scale(0.6);
      opacity: 0;
    }
  }
  .st {
    color: #9fb0b8;
    font-size: 10.5px;
    min-height: 2.4em;
  }
  .bars {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) 42px;
    align-items: center;
    gap: 4px 6px;
    padding-top: 6px;
    border-top: 1px solid rgb(120 170 160 / 0.1);
    color: #7d8b94;
    font-size: 10px;
  }
  .bars i {
    position: relative;
    height: 3px;
    border-radius: 2px;
    background: #16222a;
    overflow: hidden;
  }
  .bars i::after {
    content: '';
    position: absolute;
    inset: 0;
    width: var(--w);
    background: #4fdea7;
    transition: width 0.8s var(--ease-out);
  }
  code {
    font-family: var(--mono);
    font-size: 10px;
    color: #cfd8dc;
    text-align: right;
  }
  .edge {
    position: relative;
    height: 40px;
    display: grid;
    place-items: center;
  }
  .ln {
    position: absolute;
    left: 0;
    right: 0;
    top: 50%;
    border-top: 1.5px dashed rgb(159 176 184 / 0.4);
    transition: border-color 0.4s;
  }
  .edge.flow .ln {
    border-top-style: solid;
    border-color: rgb(79 222 167 / 0.6);
  }
  .lb {
    position: relative;
    padding: 0 4px;
    background: #0c1318;
    color: #9fb0b8;
    font-family: var(--mono);
    font-size: 9px;
  }
  .dot {
    position: absolute;
    top: 50%;
    left: 0;
    width: 5px;
    height: 5px;
    margin-top: -2.5px;
    border-radius: 50%;
    background: #75f2c0;
    box-shadow: 0 0 8px #4fdea7;
    animation: go 1.1s linear infinite;
  }
  .dot.d2 {
    animation-delay: 0.55s;
  }
  @keyframes go {
    to {
      left: calc(100% - 5px);
    }
  }
  .lat {
    position: absolute;
    top: calc(50% + 8px);
    color: #75f2c0;
    font-family: var(--mono);
    font-size: 9px;
    white-space: nowrap;
  }
  @container rs (max-width: 560px) {
    .real {
      display: none;
    }
    .area {
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas: 'n0' 'e0' 'n1' 'e1' 'n2';
      align-content: start;
    }
    .edge {
      height: 34px;
    }
    .ln {
      left: 50%;
      right: auto;
      top: 0;
      bottom: 0;
      border-top: 0;
      border-left: 1.5px dashed rgb(159 176 184 / 0.4);
    }
    .edge.flow .ln {
      border-left-style: solid;
      border-color: rgb(79 222 167 / 0.6);
    }
    .dot {
      left: 50%;
      top: 0;
      margin: 0 0 0 -2.5px;
      animation-name: go-v;
    }
    @keyframes go-v {
      to {
        top: calc(100% - 5px);
      }
    }
    .lat {
      top: auto;
      left: calc(50% + 10px);
    }
    .lb {
      position: absolute;
      left: calc(50% - 40px);
    }
    .st {
      min-height: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .ring,
    .ring::after,
    .dot,
    .sano {
      animation: none !important;
    }
  }
</style>
