<script lang="ts">
  /** Pantalla 1: los dos scrapers del proyecto corriendo, con el registro de archivos que llegan. */
  import { fly } from 'svelte/transition';
  import { flip } from 'svelte/animate';
  import { span } from '../../../lib/progress.svelte';

  let { t }: { t: number } = $props();

  type Fuente = 'inec' | 'bm';
  const fuentes = [
    {
      id: 'inec' as Fuente,
      nombre: 'INEC Panamá',
      clase: 'InecIpcScraper',
      archivo: 'scrapers/inec_ipc.py',
      origen: 'inec.gob.pa · cifras del IPC',
      extrae: ['IPC anual', 'IPC mensual total', 'IPC mensual por división', 'Bases 2013=100 y 2024=100'],
      nota: 'Descubre los recursos vigentes del portal y repara la codificación de los CSV.',
      total: 1840,
      a: 0.04,
      b: 0.56,
    },
    {
      id: 'bm' as Fuente,
      nombre: 'Banco Mundial',
      clase: 'BancoMundialScraper',
      archivo: 'scrapers/banco_mundial.py',
      origen: 'api.worldbank.org/v2/country/PA',
      extrae: [
        'Desempleo · SL.UEM.TOTL.ZS',
        'Inflación anual · FP.CPI.TOTL.ZG',
        'Crecimiento del PIB · NY.GDP.MKTP.KD.ZG',
        'PIB per cápita · NY.GDP.PCAP.CD',
      ],
      nota: 'GC.DOD.TOTL.GD.ZS no trae datos de Panamá: registra 0 observaciones y sigue.',
      total: 620,
      a: 0.18,
      b: 0.7,
    },
  ];

  const feed = [
    { at: 0.06, f: 'inec', file: 'inec_ipc_catalogo.csv', msg: 'catálogo de recursos' },
    { at: 0.14, f: 'inec', file: 'inec_ipc_anual.csv', msg: 'IPC anual' },
    { at: 0.22, f: 'bm', file: 'SL.UEM.TOTL.ZS', msg: 'Desempleo' },
    { at: 0.28, f: 'inec', file: 'inec_ipc_mensual_comparativo.csv', msg: 'IPC mensual total' },
    { at: 0.34, f: 'bm', file: 'FP.CPI.TOTL.ZG', msg: 'Inflación anual' },
    { at: 0.4, f: 'inec', file: 'inec_ipc_mensual_detalle.csv', msg: 'por división' },
    { at: 0.46, f: 'bm', file: 'NY.GDP.MKTP.KD.ZG', msg: 'Crecimiento del PIB' },
    { at: 0.52, f: 'inec', file: 'inec_ipc_mensual_extendido.csv', msg: 'anexo 2024=100' },
    { at: 0.58, f: 'bm', file: 'GC.DOD.TOTL.GD.ZS', msg: '0 observaciones · se omite', warn: true },
    { at: 0.65, f: 'bm', file: 'banco_mundial_indicadores.csv', msg: 'indicadores unidos' },
    { at: 0.72, f: 'run', file: 'manifest.json', msg: 'manifiesto escrito' },
  ];

  const nf = new Intl.NumberFormat('es-PA');
  const prog = $derived(fuentes.map((f) => span(t, f.a, f.b)));
  const total = $derived(fuentes.reduce((s, f, i) => s + Math.round(prog[i] * f.total), 0));
  const llegados = $derived(feed.filter((r) => t >= r.at).length);
  const visibles = $derived(feed.slice(Math.max(0, llegados - 4), llegados));
  const terminado = $derived(t >= 0.72);

  let foco = $state<Fuente | null>(null);
  let fijo = $state<Fuente | null>(null);
  // Sin foco ni clic del usuario, el detalle sigue a la fuente que está descargando.
  const activa = $derived<Fuente>(foco ?? fijo ?? (prog[0] < 1 || prog[1] === 0 ? 'inec' : 'bm'));
  const det = $derived(fuentes.find((f) => f.id === activa)!);

  const estado = (v: number) => (v === 0 ? 'En cola' : v < 1 ? 'Descargando' : 'Listo');
  const reloj = (at: number) => `00:${String(Math.round(at * 40)).padStart(2, '0')}`;
</script>

<div class="scr">
  <header class="head">
    <div>
      <h4>Ingesta de fuentes</h4>
      <p class="sub">Dos scrapers alimentan <code>datos/brutos/</code></p>
    </div>
    <div class="run" class:done={terminado}>
      <span class="dot" aria-hidden="true"></span>
      <span>{terminado ? 'Completado' : t > 0 ? 'Ejecutando' : 'Listo para correr'}</span>
    </div>
    <div class="count">
      <span class="num">{nf.format(total)}</span>
      <small>registros</small>
    </div>
  </header>

  <div class="grid">
    <div class="cards">
      {#each fuentes as f, i}
        <button
          class="card"
          class:sel={activa === f.id}
          onpointerenter={(e) => e.pointerType === 'mouse' && (foco = f.id)}
          onpointerleave={() => (foco = null)}
          onfocus={() => (foco = f.id)}
          onblur={() => (foco = null)}
          onclick={() => (fijo = fijo === f.id ? null : f.id)}
          aria-pressed={activa === f.id}
        >
          <span class="row1">
            <b>{f.nombre}</b>
            <span class="st" data-st={estado(prog[i])}>{estado(prog[i])}</span>
          </span>
          <code class="cls">{f.clase}</code>
          <span class="meter" aria-hidden="true"><i style={`transform:scaleX(${prog[i]})`}></i></span>
          <span class="row2">
            <span class="num">{nf.format(Math.round(prog[i] * f.total))}</span>
            <span class="of">de {nf.format(f.total)} filas</span>
          </span>
        </button>
      {/each}
    </div>

    <div class="detail" aria-live="polite">
      <p class="k">Qué extrae</p>
      <p class="org">{det.origen}</p>
      <ul>
        {#each det.extrae as e}
          <li>{e}</li>
        {/each}
      </ul>
      <p class="nota">{det.nota}</p>
      <code class="path">{det.archivo}</code>
    </div>
  </div>

  <div class="log" role="log" aria-label="Registro de archivos descargados">
    <p class="k">Registro <span>· {llegados}/{feed.length} archivos · conteos de ejemplo</span></p>
    <ol>
      {#each visibles as r (r.file)}
        <li animate:flip={{ duration: 300 }} in:fly={{ y: 10, duration: 350 }} class:warn={r.warn}>
          <span class="time">{reloj(r.at)}</span>
          <span class="src" data-f={r.f}>{r.f === 'inec' ? 'INEC' : r.f === 'bm' ? 'BM' : 'RUN'}</span>
          <code>{r.file}</code>
          <span class="msg">{r.msg}</span>
        </li>
      {/each}
    </ol>
  </div>
</div>

<style>
  .scr {
    container-type: inline-size;
    height: 100%;
    display: grid;
    grid-template-rows: auto auto minmax(0, 1fr);
    gap: 14px;
    padding: 16px 18px;
    box-sizing: border-box;
  }
  h4 {
    margin: 0;
    font-size: 15px;
    font-weight: 500;
    letter-spacing: -0.01em;
  }
  .sub {
    margin: 2px 0 0;
    color: var(--mut);
    font-size: 12px;
  }
  code {
    font-family: var(--mono);
    font-size: 11px;
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  .head {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .run {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 12px;
    color: var(--ink-2);
    white-space: nowrap;
  }
  .run .dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--ice);
    animation: pulse 1.4s ease-in-out infinite;
  }
  .run.done .dot {
    background: #5fd39a;
    animation: none;
  }
  @keyframes pulse {
    50% {
      opacity: 0.3;
    }
  }
  .count {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    line-height: 1.05;
  }
  .count .num {
    font-size: 24px;
    font-weight: 500;
    letter-spacing: -0.02em;
  }
  .count small {
    color: var(--mut);
    font-size: 11px;
  }

  .grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 12px;
  }
  .cards {
    display: grid;
    gap: 8px;
  }
  .card {
    display: grid;
    gap: 6px;
    padding: 11px 12px;
    border-radius: 10px;
    background: #15181c;
    text-align: left;
    font: inherit;
    color: inherit;
    border: 1px solid transparent;
    cursor: pointer;
    transition:
      background 0.3s,
      border-color 0.3s;
  }
  .card.sel {
    background: #181c22;
    border-color: rgb(143 211 255 / 0.25);
  }
  .card:focus-visible {
    outline: 2px solid var(--ice);
    outline-offset: 2px;
  }
  .row1,
  .row2 {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
  }
  .row1 b {
    font-weight: 500;
    font-size: 13px;
  }
  .cls {
    color: var(--mut);
    font-size: 10.5px;
  }
  .st {
    font-family: var(--mono);
    font-size: 10px;
    color: var(--mut);
  }
  .st[data-st='Descargando'] {
    color: var(--ice);
  }
  .st[data-st='Listo'] {
    color: #5fd39a;
  }
  .meter {
    height: 3px;
    border-radius: 3px;
    background: rgb(255 255 255 / 0.06);
    overflow: hidden;
  }
  .meter i {
    display: block;
    height: 100%;
    background: linear-gradient(90deg, var(--ice-2), var(--ice));
    transform-origin: left;
  }
  .row2 .num {
    font-size: 15px;
  }
  .of {
    color: var(--mut);
    font-size: 11px;
  }

  .detail {
    padding: 11px 14px;
    border-radius: 10px;
    background: #121418;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .k {
    margin: 0;
    font-family: var(--mono);
    font-size: 10px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--mut);
  }
  .k span {
    text-transform: none;
    letter-spacing: 0;
  }
  .org {
    margin: 0;
    font-family: var(--mono);
    font-size: 11px;
    color: var(--ice);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 3px;
    font-size: 12px;
    color: var(--ink-2);
  }
  li::before {
    content: '';
    display: inline-block;
    width: 4px;
    height: 4px;
    margin: 0 8px 2px 0;
    border-radius: 50%;
    background: var(--ice);
    vertical-align: middle;
  }
  .nota {
    margin: 2px 0 0;
    font-size: 11.5px;
    line-height: 1.4;
    color: var(--mut);
  }
  .path {
    margin-top: auto;
    color: var(--mut);
    font-size: 10.5px;
  }

  .log {
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
    overflow: hidden;
  }
  ol {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  ol li {
    display: grid;
    grid-template-columns: 40px 38px minmax(0, 1.3fr) minmax(0, 1fr);
    align-items: center;
    gap: 8px;
    padding: 4px 8px;
    border-radius: 6px;
    font-size: 11.5px;
    background: rgb(255 255 255 / 0.02);
  }
  ol li::before {
    display: none;
  }
  ol li:last-child {
    background: rgb(143 211 255 / 0.06);
  }
  ol li.warn .msg {
    color: var(--warm);
  }
  .time {
    font-family: var(--mono);
    font-size: 10.5px;
    color: var(--mut);
    font-variant-numeric: tabular-nums;
  }
  .src {
    font-family: var(--mono);
    font-size: 9.5px;
    text-align: center;
    padding: 1px 0;
    border-radius: 4px;
    color: var(--ice);
    background: rgb(143 211 255 / 0.08);
  }
  .src[data-f='bm'] {
    color: #b9a6ff;
    background: rgb(185 166 255 / 0.1);
  }
  .src[data-f='run'] {
    color: #5fd39a;
    background: rgb(95 211 154 / 0.1);
  }
  ol code {
    color: var(--ink-2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .msg {
    color: var(--mut);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  @media (max-width: 640px) {
    .scr {
      padding: 12px;
      gap: 10px;
    }
    .grid {
      grid-template-columns: 1fr;
      gap: 8px;
    }
    .cards {
      grid-template-columns: 1fr 1fr;
    }
    .card {
      padding: 9px 10px;
    }
    .cls {
      display: none;
    }
    .row1 {
      flex-direction: column;
      gap: 2px;
    }
    .detail {
      padding: 9px 12px;
    }
    .nota,
    .path {
      display: none;
    }
    .count .num {
      font-size: 20px;
    }
    .sub {
      display: none;
    }
    ol li {
      grid-template-columns: 34px minmax(0, 1fr) minmax(0, 0.8fr);
    }
    .time {
      display: none;
    }
  }
</style>
