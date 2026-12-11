<script lang="ts">
  /** Menú del caso: ruta de 7 pasos, KPI del año y comparación frente a la industria. */
  import { ruta, kpis, industria, empresa } from './data';
  import { span, ease, acc } from './util';

  let { local = 0, ongo }: { local?: number; ongo?: (screen: number) => void } = $props();

  const lit = $derived(ruta.map((_, i) => local > 0.04 + i * 0.045));
  const line = $derived(ease(span(local, 0.04, 0.34)));
  const k = $derived(ease(span(local, 0.3, 0.62)));
  const bars = $derived(ease(span(local, 0.5, 0.82)));
</script>

<div class="scr">
  <h2>{empresa}</h2>

  <section class="card ruta" aria-label="Ruta del caso">
    <h3>Ruta del caso</h3>
    <div class="steps">
    <span class="rail" aria-hidden="true"><span style={`transform:scaleX(${line})`}></span></span>
    <ol>
      {#each ruta as r, i}
        <li class:on={lit[i]}>
          {#if r.screen !== null}
            <button onclick={() => ongo?.(r.screen!)} aria-label={`Paso ${r.n}: ${r.largo}`}>{r.n}</button>
          {:else}
            <span class="num">{r.n}</span>
          {/if}
          <small>{r.corto}</small>
        </li>
      {/each}
    </ol>
    </div>
  </section>

  <div class="kpis">
    {#each kpis as c, i}
      <article class="kpi" style={`--i:${i}`}>
        <div class="top">
          <span>{c.label}</span>
          <b class="num">{acc(Math.round(c.value * k))}</b>
        </div>
        <div class="foot">
          <span>{c.foot}</span>
          <span class:good={c.good === true} class:bad={c.good === false}>{c.delta}</span>
        </div>
      </article>
    {/each}
  </div>

  <section class="card ind" aria-label="Frente a la industria 2025">
    <header>
      <h3>Frente a la industria <small>2025</small></h3>
      <span class="chip">Ver las 13</span>
    </header>
    {#each industria as r}
      {@const scale = Math.max(r.v, r.ind)}
      <div class="row">
        <p>
          <span>{r.name}</span>
          <span class="val">{r.v} {r.unit} <em>/ {r.ind} {r.unit}</em></span>
        </p>
        <div class="track">
          <span class="fill" class:bad={r.bad} style={`width:${(r.v / scale) * 100 * bars}%`}></span>
          <span class="mark" style={`left:${(r.ind / scale) * 100}%`}></span>
        </div>
      </div>
    {/each}
  </section>
</div>

<style>
  .scr {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
    height: 100%;
    padding: 12px 16px;
    overflow: hidden;
  }
  h2 {
    margin: 0;
    font-size: 17px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
  h3 {
    margin: 0;
    font-size: 11.5px;
    font-weight: 600;
  }
  .card {
    padding: 10px 14px;
    border-radius: 10px;
    background: white;
    box-shadow: 0 1px 2px rgb(15 27 51 / 0.06), 0 0 0 1px rgb(15 27 51 / 0.04);
  }
  .steps {
    position: relative;
    margin-top: 8px;
  }
  ol {
    position: relative;
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .rail {
    position: absolute;
    top: 11px;
    left: calc(100% / 14);
    right: calc(100% / 14);
    height: 2px;
    background: #dce6f5;
  }
  .rail span {
    display: block;
    height: 100%;
    background: var(--f-blue);
    transform-origin: 0 50%;
  }
  li {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 4px;
  }
  li button,
  li .num {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    padding: 0;
    border-radius: 50%;
    border: 1.5px solid #c5d4ec;
    background: white;
    color: #8a97ad;
    font: 600 10.5px var(--sans);
    transition:
      border-color 0.4s,
      color 0.4s,
      box-shadow 0.4s;
  }
  li button {
    cursor: pointer;
  }
  li.on button,
  li.on .num {
    border-color: var(--f-blue);
    color: var(--f-blue);
    box-shadow: 0 0 0 4px rgb(31 91 214 / 0.1);
  }
  li small {
    font-size: 9.5px;
    color: var(--f-ink-2);
    white-space: nowrap;
  }
  .kpis {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }
  .kpi {
    overflow: hidden;
    border-radius: 9px;
    background: white;
    box-shadow: 0 1px 2px rgb(15 27 51 / 0.06);
  }
  .kpi .top {
    display: grid;
    gap: 3px;
    padding: 8px 10px 9px;
    color: white;
    background: linear-gradient(120deg, #1f5bd6, #2d72e0);
  }
  .kpi:nth-child(2) .top {
    background: linear-gradient(120deg, #2a6ade, #4b8fe8);
  }
  .kpi:nth-child(3) .top {
    background: linear-gradient(120deg, #3f88e6, #63aaef);
  }
  .kpi .top span {
    font-size: 9.5px;
    opacity: 0.92;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .kpi b {
    font-size: 17px;
    font-weight: 600;
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  .foot {
    display: flex;
    justify-content: space-between;
    gap: 6px;
    padding: 6px 10px;
    font-size: 9.5px;
    color: var(--f-ink-2);
    white-space: nowrap;
  }
  .good {
    color: #2e7d32;
    font-weight: 600;
  }
  .bad {
    color: #c0392b;
    font-weight: 600;
  }
  .ind header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 4px;
  }
  .ind h3 small {
    margin-left: 4px;
    font-weight: 400;
    color: var(--f-mut);
  }
  .chip {
    padding: 3px 8px;
    border-radius: 6px;
    background: #e8f0fd;
    color: var(--f-blue);
    font-size: 9.5px;
    font-weight: 600;
  }
  .ind {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 22px;
    row-gap: 6px;
  }
  .ind header {
    grid-column: 1 / -1;
  }
  .row p {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    margin: 0 0 4px;
    font-size: 10px;
    color: var(--f-ink-2);
  }
  .val em {
    font-style: normal;
    color: var(--f-mut);
  }
  .track {
    position: relative;
    height: 6px;
    border-radius: 6px;
    background: #e8eff9;
  }
  .fill {
    position: absolute;
    inset: 0 auto 0 0;
    border-radius: 6px;
    background: linear-gradient(90deg, #1f5bd6, #5aa6ee);
  }
  .fill.bad {
    background: linear-gradient(90deg, #c0392b, #e8735f);
  }
  .mark {
    position: absolute;
    top: -3px;
    width: 2px;
    height: 12px;
    margin-left: -1px;
    border-radius: 1px;
    background: #0f1b33;
  }
  @container fincore (max-width: 700px) {
    .scr {
      padding: 12px;
      align-content: start;
    }
    .kpi b {
      font-size: 14px;
    }
    .foot {
      flex-direction: column;
      gap: 1px;
      font-size: 8.5px;
    }
    .ind {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  @container fincore (max-width: 820px) {
    li small {
      font-size: 8.5px;
    }
  }
  @container fincore (max-width: 480px) {
    .kpis {
      grid-template-columns: minmax(0, 1fr);
    }
    .kpi b {
      font-size: 17px;
    }
    .foot {
      flex-direction: row;
    }
    .kpi:nth-child(n + 2) .foot {
      display: none;
    }
    li small {
      display: none;
    }
  }
</style>
