<script lang="ts">
  /** "Tus proyectos": contadores y tarjetas de proyecto, como en la app. */
  import { proyectos, stats } from './data';
  import { span } from '../../../lib/progress.svelte';
  import AgentIcon from './AgentIcon.svelte';

  let { local, onopen }: { local: number; onopen: () => void } = $props();
  const shown = (i: number) => span(local, 0.05 + i * 0.07, 0.25 + i * 0.07);
  const count = (n: number, i: number) => Math.round(n * span(local, 0.1 + i * 0.05, 0.4 + i * 0.05));
  const hover = $derived(local > 0.62);
</script>

<div class="home">
  <header>
    <div>
      <p class="eyebrow">MISSION CONTROL</p>
      <h3>Tus proyectos</h3>
    </div>
    <span class="cta">+ Nuevo proyecto</span>
  </header>

  <div class="stats">
    {#each stats as s, i}
      <div class="stat" style={`opacity:${shown(i)};transform:translateY(${(1 - shown(i)) * 10}px)`}>
        {#if s.icon === 'gear'}<AgentIcon id="programa" size={22} />
        {:else if s.icon === 'decide'}<AgentIcon id="decides" size={22} />
        {:else if s.icon === 'radar'}<AgentIcon id="revisa" size={22} />
        {:else}<AgentIcon id="prueba" size={22} />{/if}
        <span><b>{count(s.n, i)}</b><small>{s.label}</small></span>
      </div>
    {/each}
  </div>

  <div class="cards">
    {#each proyectos as p, i}
      {@const v = shown(i + 3)}
      <button
        class="card"
        class:warn={p.tone === 'warn'}
        class:hover={hover && p.tone === 'warn'}
        style={`opacity:${v};transform:translateY(${(1 - v) * 14}px)`}
        onclick={() => p.tone === 'warn' && onopen()}
        tabindex={p.tone === 'warn' ? 0 : -1}
      >
        <span class="orb" class:o={p.tone === 'warn'}>{#if p.tone === 'ok'}<i>✓</i>{/if}</span>
        <b class="pn">{p.name}</b>
        <span class="meta">
          <span><b>{p.curso}</b> en curso</span>
          <span class:rv={p.revisar > 0}><b>{p.revisar}</b> revisar</span>
          <span><b>{p.pend}</b> pendientes</span>
          <span><b>{p.hechas}</b> hechas</span>
        </span>
        <span class="note"><span>{p.fecha}</span> · {p.nota}</span>
      </button>
    {/each}
  </div>
</div>

<style>
  .home {
    height: 100%;
    padding: 18px 22px;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: #34363b transparent;
  }
  header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
  }
  .eyebrow {
    margin: 0;
    font-family: var(--mono);
    font-size: 9.5px;
    letter-spacing: 0.1em;
    color: #8a8c90;
  }
  h3 {
    margin: 2px 0 0;
    font-size: 21px;
    font-weight: 650;
    letter-spacing: -0.01em;
  }
  .cta {
    padding: 6px 11px;
    border-radius: 6px;
    background: #f25f73;
    color: #1a0b0e;
    font-size: 11.5px;
    font-weight: 600;
    white-space: nowrap;
  }
  .stats {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
    margin-top: 14px;
  }
  .stat {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 10px 11px;
    border-radius: 10px;
    background: #1c1d21;
    border: 1px solid rgb(255 255 255 / 0.05);
  }
  .stat span {
    display: grid;
    min-width: 0;
    line-height: 1.15;
  }
  .stat b {
    font-size: 17px;
    font-weight: 650;
    font-variant-numeric: tabular-nums;
  }
  .stat small {
    font-size: 10px;
    color: #8a8c90;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .cards {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin-top: 12px;
  }
  .card {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 8px 10px;
    align-items: center;
    padding: 13px 14px;
    border-radius: 12px;
    background: #1c1d21;
    border: 1px solid rgb(255 255 255 / 0.06);
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: default;
    transition:
      border-color 0.3s,
      box-shadow 0.3s;
  }
  .card.warn {
    cursor: pointer;
  }
  .card.hover,
  .card.warn:hover {
    border-color: rgb(245 166 35 / 0.55);
    box-shadow: 0 0 0 3px rgb(245 166 35 / 0.12);
  }
  .orb {
    position: relative;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #a6f3cf, #2bc48a);
  }
  .orb.o {
    background: radial-gradient(circle at 35% 30%, #ffd9a0, #e9973d);
  }
  .orb i {
    position: absolute;
    right: -4px;
    top: -4px;
    display: grid;
    place-items: center;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #22c55e;
    color: #0b1a10;
    font-size: 8px;
    font-style: normal;
    font-weight: 800;
  }
  .pn {
    font-size: 13px;
    font-weight: 650;
  }
  .meta {
    grid-column: 1 / -1;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    font-size: 10.5px;
    color: #8a8c90;
  }
  .meta b {
    color: #e6e6e2;
  }
  .meta .rv,
  .meta .rv b {
    color: #f5a623;
  }
  .note {
    grid-column: 1 / -1;
    font-size: 10.5px;
    color: #cfcfca;
  }
  .note span {
    color: #8a8c90;
  }
  @container mc (max-width: 560px) {
    .home {
      padding: 14px;
    }
    .stats {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .cards {
      grid-template-columns: 1fr;
    }
  }
</style>
