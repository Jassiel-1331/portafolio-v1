<script lang="ts">
  /**
   * Razones financieras: cada fila aparece con su semáforo y su tendencia; la conclusión se escribe sola
   * y luego la vista baja al bloque de utilización de los activos.
   */
  import { razonesA, razonesB, conclusionA, type Razon } from './data';
  import { span, ease } from './util';

  let { local = 0 }: { local?: number } = $props();

  const all = [...razonesA, ...razonesB];
  const shown = $derived(all.map((_, i) => local > 0.05 + (i < 3 ? i * 0.07 : 0.27 + i * 0.06)));
  const typed = $derived(Math.round(conclusionA.length * ease(span(local, 0.24, 0.48))));
  const shift = $derived(ease(span(local, 0.5, 0.66)));
  const idx = (r: Razon) => all.indexOf(r);
</script>

{#snippet table(rows: Razon[], title: string, total: number)}
  <section class="card" aria-label={title}>
    <header>
      <h3>{title}</h3>
      <span class="cnt">0 de {total} en o mejor que la industria en 2025</span>
    </header>
    <div class="scroll">
      <table>
        <thead>
          <tr>
            <th>N.º</th><th>Razón y fórmula</th><th class="r">2024</th><th class="r">2025</th><th class="r">Industria</th>
            <th>Semáforo 2025</th><th>Tendencia</th><th>Conclusión</th>
          </tr>
        </thead>
        <tbody>
          {#each rows as r}
            <tr class:on={shown[idx(r)]}>
              <td class="n">{r.n}</td>
              <td><span class="nm">{r.name}</span><code>{r.f}</code></td>
              <td class="r">{r.a}</td>
              <td class="r b">{r.b}</td>
              <td class="r">{r.ind}</td>
              <td><span class={`sem ${r.s}`}><i></i>{r.s === 'debajo' ? 'Por debajo' : 'Cerca (≤ 10 %)'}</span></td>
              <td class="down">▼ Empeora</td>
              <td class="c">{r.c}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </section>
{/snippet}

<div class="scr">
  <header class="head">
    <h2>5. Razones financieras</h2>
    <span class="sel">Año analizado <b>2025 vs. 2024</b></span>
  </header>
  <div class="view">
    <div class="list" style={`transform:translateY(${-shift * 52}%)`}>
      <p class="ref">
        Referencia del 29/11/2026: <b>ninguna razón cambió</b>
        <span>Fijar valores actuales como referencia</span>
      </p>
      {@render table(razonesA, 'A. Razones de rentabilidad', 3)}
      <p class="concl" class:on={typed > 0}>{conclusionA.slice(0, typed)}<span class="caret" class:off={typed >= conclusionA.length}></span></p>
      {@render table(razonesB, 'B. Razones de utilización de los activos', 5)}
    </div>
  </div>
</div>

<style>
  .scr {
    display: flex;
    flex-direction: column;
    gap: 8px;
    height: 100%;
    padding: 12px 16px 0;
    overflow: hidden;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  h2 {
    margin: 0;
    font-size: 17px;
    font-weight: 600;
    white-space: nowrap;
  }
  .sel {
    padding: 4px 8px;
    border-radius: 6px;
    background: white;
    box-shadow: 0 0 0 1px #dfe6f1;
    font-size: 9.5px;
    color: var(--f-ink-2);
    white-space: nowrap;
  }
  .sel b {
    margin-left: 4px;
    font-weight: 500;
    color: var(--f-ink);
  }
  .view {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    mask-image: linear-gradient(180deg, black 92%, transparent);
  }
  .list {
    display: grid;
    gap: 8px;
    transition: transform 0.5s cubic-bezier(0.32, 0.72, 0, 1);
  }
  .ref {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin: 0;
    padding: 7px 10px;
    border-radius: 8px;
    background: white;
    box-shadow: 0 0 0 1px #e4eaf3;
    font-size: 9.5px;
    color: var(--f-ink-2);
  }
  .ref b {
    color: var(--f-ink);
  }
  .ref span {
    padding: 3px 7px;
    border-radius: 5px;
    background: #e3ebf8;
    color: #1b3f8a;
    font-weight: 600;
    white-space: nowrap;
  }
  .card {
    border-radius: 10px;
    background: white;
    box-shadow: 0 0 0 1px #e4eaf3;
    overflow: hidden;
  }
  .card header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 12px 6px;
  }
  h3 {
    margin: 0;
    font-size: 11px;
    font-weight: 600;
    white-space: nowrap;
  }
  .cnt {
    font-size: 9px;
    color: var(--f-mut);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .scroll {
    overflow-x: auto;
  }
  table {
    width: 100%;
    min-width: 600px;
    border-collapse: collapse;
    font-size: 9px;
  }
  th {
    padding: 4px 8px;
    background: #eef3fb;
    color: #1b3f8a;
    font-size: 7.5px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-align: left;
    text-transform: uppercase;
    white-space: nowrap;
  }
  td {
    padding: 4px 8px;
    border-top: 1px solid #f0f3f8;
    vertical-align: top;
    white-space: nowrap;
  }
  tbody tr {
    opacity: 0;
    transform: translateX(-8px);
    transition:
      opacity 0.4s,
      transform 0.4s;
  }
  tbody tr.on {
    opacity: 1;
    transform: none;
  }
  .r {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .r.b {
    font-weight: 600;
  }
  .n {
    color: var(--f-ink-2);
  }
  .nm {
    display: block;
  }
  code {
    font-family: var(--mono);
    font-size: 8px;
    color: var(--f-ink-2);
  }
  .sem {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-weight: 600;
  }
  .sem i {
    width: 8px;
    height: 8px;
    border-radius: 2px;
    background: #c0392b;
    transform: scale(0);
    transition: transform 0.4s 0.15s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  .sem.cerca i {
    background: #b07d12;
  }
  tr.on .sem i {
    transform: none;
  }
  .down {
    color: #c0392b;
  }
  .c {
    color: var(--f-ink-2);
  }
  .concl {
    margin: -4px 0 0;
    padding: 8px 12px;
    border-radius: 8px;
    background: #e9f1fc;
    color: #1d3a6e;
    font-size: 9.5px;
    line-height: 1.45;
    min-height: 3.2em;
    opacity: 0;
    transition: opacity 0.3s;
  }
  .concl.on {
    opacity: 1;
  }
  .caret {
    display: inline-block;
    width: 1px;
    height: 1em;
    margin-left: 1px;
    vertical-align: -2px;
    background: currentColor;
    animation: blink 1s steps(2) infinite;
  }
  .caret.off {
    display: none;
  }
  @keyframes blink {
    50% {
      opacity: 0;
    }
  }
  @container fincore (max-width: 820px) {
    .sel,
    .ref span {
      display: none;
    }
  }
  @container fincore (max-width: 700px) {
    .scr {
      padding: 12px 12px 0;
    }
    .cnt {
      display: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .list,
    tbody tr,
    .sem i {
      transition: none;
    }
  }
</style>
