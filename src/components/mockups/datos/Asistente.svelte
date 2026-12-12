<script lang="ts">
  /**
   * Pantalla 4: asistente RAG local (ChromaDB + nomic-embed-text + Ollama phi3:mini, como en el repo).
   * Las respuestas solo dicen lo que documenta el proyecto y citan la tabla o el archivo de donde salen.
   */
  import { Tween } from 'svelte/motion';
  import { linear } from 'svelte/easing';
  import { span } from '../../../lib/progress.svelte';

  let { t, active }: { t: number; active: boolean } = $props();

  interface Evidencia {
    tabla: string;
    fuente: string;
    antes: string;
    marca: string;
    despues: string;
  }
  interface Caso {
    q: string;
    corta: string;
    a: Array<string | number>;
    ev: Evidencia[];
  }

  const casos: Caso[] = [
    {
      q: '¿De dónde salen los datos del IPC por división?',
      corta: 'IPC por división',
      a: [
        'Salen del INEC: el scraper descarga el IPC mensual por división y se carga en fact_ipc, con una fila por mes, división y base',
        1,
        '. Las bases 2013=100 y 2024=100 se separan en dim_base_ipc para no mezclar escalas',
        2,
        '.',
      ],
      ev: [
        { tabla: 'fact_ipc', fuente: 'INEC', antes: 'IPC total y ', marca: 'detalle mensual por división', despues: ' (Alimentos, Transporte, Salud…). Grano: mes × división × base.' },
        { tabla: 'dim_base_ipc', fuente: 'INEC', antes: 'Base metodológica del índice. ', marca: 'Las escalas 2013=100 y 2024=100 no se comparan', despues: ' directamente.' },
        { tabla: 'dim_tiempo', fuente: 'INEC, Banco Mundial', antes: 'Fechas anuales y mensuales. ', marca: 'Única dimensión compartida', despues: ' por las dos estrellas.' },
      ],
    },
    {
      q: '¿Cómo se proyecta el desempleo?',
      corta: 'Proyección',
      a: [
        'Con una regresión lineal que usa el año como variable y proyecta tres años; el resultado vive en fact_indicadores con el escenario Proyectado',
        1,
        '. Es una línea base interpretable, no un pronóstico de alta precisión, y se evalúa con R² y MAE',
        2,
        '.',
      ],
      ev: [
        { tabla: 'fact_indicadores', fuente: 'modelos/prediccion.py', antes: 'Escenarios Real, Ajustado y Proyectado. ', marca: 'Tres proyecciones por indicador modelado', despues: '.' },
        { tabla: 'metricas_modelo.csv', fuente: 'docs/informe-modelo-ml.md', antes: 'R² de entrenamiento y ', marca: 'MAE sobre los dos últimos años', despues: ' reservados cronológicamente.' },
        { tabla: 'dim_escenario', fuente: 'pipeline', antes: '', marca: 'Real, Ajustado y Proyectado', despues: ', en ese orden.' },
      ],
    },
    {
      q: '¿Qué fuente tiene el desempleo?',
      corta: 'Fuente del desempleo',
      a: ['Viene de la API del Banco Mundial, con el código SL.UEM.TOTL.ZS', 1, '. El informe aclara que es una estimación modelada, no una medición directa', 2, '.'],
      ev: [
        { tabla: 'dim_indicador', fuente: 'Banco Mundial', antes: 'Desempleo · ', marca: 'SL.UEM.TOTL.ZS', despues: ' · categoría Laboral · unidad %.' },
        { tabla: 'Limitaciones', fuente: 'documentación', antes: 'El desempleo del Banco Mundial ', marca: 'es una estimación modelada', despues: '.' },
        { tabla: 'fact_indicadores', fuente: 'Banco Mundial', antes: 'Una fila por ', marca: 'año, indicador y escenario', despues: '.' },
      ],
    },
  ];

  let qi = $state(0);
  // Cuando el usuario elige otra pregunta, la escena corre sola en el tiempo; si no, sigue al scroll.
  let manual = $state(false);
  const run = new Tween(1, { duration: 4200, easing: linear });
  const tt = $derived(manual ? run.current : t);

  function preguntar(i: number) {
    qi = i;
    manual = true;
    run.set(0, { duration: 0 });
    run.set(1);
    cita = null;
  }

  const caso = $derived(casos[qi]);
  const largo = $derived(caso.a.reduce<number>((s, x) => s + (typeof x === 'string' ? x.length : 0), 0));
  const escribe = $derived(Math.round(span(tt, 0.05, 0.2) * caso.q.length));
  const enviada = $derived(tt >= 0.22);
  const recupera = $derived(span(tt, 0.24, 0.38));
  const n = $derived(Math.round(span(tt, 0.4, 0.92) * largo));
  const lista = $derived(tt >= 0.94);

  const partes = $derived.by(() => {
    let acc = 0;
    return caso.a.map((x) => {
      if (typeof x === 'number') return { cita: x, ver: n >= acc };
      const take = Math.max(0, Math.min(x.length, n - acc));
      acc += x.length;
      return { txt: x.slice(0, take) };
    });
  });

  let cita = $state<number | null>(null);
  const tocar = (k: number) => (cita = cita === k ? null : k);

  // Si el scroll vuelve al inicio, la escena vuelve a seguirlo.
  $effect(() => {
    if (t === 0) manual = false;
  });

  // En móvil la evidencia es una fila deslizable: lleva a la vista la tarjeta citada.
  let lista_ev = $state<HTMLOListElement>();
  $effect(() => {
    if (cita === null || !lista_ev) return;
    const li = lista_ev.children[cita - 1] as HTMLElement | undefined;
    if (li && lista_ev.scrollWidth > lista_ev.clientWidth) {
      lista_ev.scrollTo({ left: li.offsetLeft - lista_ev.offsetLeft, behavior: 'smooth' });
    }
  });
</script>

<div class="scr">
  <section class="chat">
    <header class="head">
      <div>
        <h4>Asistente</h4>
        <p class="sub"><span class="ok" aria-hidden="true"></span>RAG local con Ollama<span class="xtra"> · sin enviar datos fuera</span></p>
      </div>
      <div class="chips" aria-label="Componentes">
        <span>phi3:mini</span><span>nomic-embed-text</span><span>ChromaDB</span>
      </div>
    </header>

    <div class="msgs">
      {#if enviada}
        <p class="q">{caso.q}</p>
      {/if}

      {#if recupera > 0}
        <div class="steps" class:done={recupera >= 1}>
          <span class:ok={recupera > 0.3}>Embeddings de la pregunta</span>
          <span class:ok={recupera > 0.65}>ChromaDB · 351 documentos</span>
          <span class:ok={recupera >= 1}>3 fragmentos recuperados</span>
        </div>
      {/if}

      {#if n > 0}
        <div class="a">
          <p>
            {#each partes as pt}
              {#if 'txt' in pt}{pt.txt}{:else if pt.ver}<button
                  class="ref"
                  class:on={cita === pt.cita}
                  onclick={() => tocar(pt.cita!)}
                  aria-label={`Ver la fuente ${pt.cita}`}>{pt.cita}</button
                >{/if}
            {/each}
            {#if !lista}<span class="caret" aria-hidden="true"></span>{/if}
          </p>
          {#if lista}
            <div class="cites">
              {#each [0, 1] as k}
                <button class="cite" class:on={cita === k + 1} onclick={() => tocar(k + 1)}>
                  <span class="nmb">{k + 1}</span>
                  <code>{caso.ev[k].tabla}</code>
                  <span class="src">{caso.ev[k].fuente}</span>
                </button>
              {/each}
            </div>
          {/if}
        </div>
      {/if}
    </div>

    <div class="composer">
      {#if lista}
        <div class="sug" aria-label="Preguntas sugeridas">
          {#each casos as c, i}
            {#if i !== qi}
              <button onclick={() => preguntar(i)}>{c.corta}</button>
            {/if}
          {/each}
        </div>
      {/if}
      <div class="input" aria-hidden="true">
        {#if !enviada && escribe > 0}
          <span class="typed">{caso.q.slice(0, escribe)}<span class="caret"></span></span>
        {:else}
          <span class="ph">Pregunta sobre la economía de Panamá…</span>
        {/if}
        <span class="send" class:hot={!enviada && escribe === caso.q.length}>
          <svg viewBox="0 0 16 16"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></svg>
        </span>
      </div>
    </div>
  </section>

  <aside class="ev" class:shown={recupera > 0}>
    <p class="k">Contexto recuperado</p>
    <ol bind:this={lista_ev}>
      {#each caso.ev as e, i (qi + '-' + i)}
        <li
          class:on={cita === i + 1}
          class:off={cita !== null && cita !== i + 1}
          class:cited={i < 2}
          style={`--d:${span(recupera, i * 0.25, i * 0.25 + 0.5)}`}
        >
          <span class="top">
            <span class="nmb">{i < 2 ? i + 1 : '·'}</span>
            <code>{e.tabla}</code>
          </span>
          <span class="txt">{e.antes}<mark class:hl={cita === i + 1}>{e.marca}</mark>{e.despues}</span>
          <span class="src">{e.fuente}</span>
        </li>
      {/each}
    </ol>
    <p class="hint">{active && lista && cita === null ? 'Toca una cita para ver de dónde salió.' : ' '}</p>
  </aside>
</div>

<style>
  .scr {
    container-type: inline-size;
    height: 100%;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 210px;
    box-sizing: border-box;
  }
  button {
    font: inherit;
    color: inherit;
    border: 0;
    background: none;
    cursor: pointer;
  }
  button:focus-visible {
    outline: 2px solid var(--ice);
    outline-offset: 2px;
  }
  code {
    font-family: var(--mono);
    font-size: 11px;
  }
  .chat {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    gap: 10px;
    padding: 14px 18px 14px;
    min-width: 0;
    min-height: 0;
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
  }
  h4 {
    margin: 0;
    font-size: 15px;
    font-weight: 500;
    letter-spacing: -0.01em;
  }
  .sub {
    margin: 2px 0 0;
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--mut);
    font-size: 12px;
  }
  .sub .ok {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #5fd39a;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 4px;
  }
  .chips span {
    font-family: var(--mono);
    font-size: 10px;
    padding: 3px 7px;
    border-radius: 99px;
    background: #181b20;
    color: var(--ink-2);
    white-space: nowrap;
  }
  .msgs {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: 10px;
    min-height: 0;
    overflow: hidden;
  }
  .q {
    align-self: flex-end;
    max-width: 82%;
    margin: 0;
    padding: 9px 12px;
    border-radius: 14px 14px 4px 14px;
    background: #1b2635;
    font-size: 13px;
    animation: pop 0.35s var(--ease-out);
  }
  @keyframes pop {
    from {
      opacity: 0;
      transform: translateY(8px) scale(0.98);
    }
  }
  .steps {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    font-family: var(--mono);
    font-size: 10.5px;
    color: var(--mut);
  }
  .steps span::before {
    content: '';
    display: inline-block;
    width: 6px;
    height: 6px;
    margin-right: 6px;
    border-radius: 50%;
    border: 1px solid var(--mut);
    vertical-align: 1px;
  }
  .steps span.ok {
    color: var(--ink-2);
  }
  .steps span.ok::before {
    background: var(--ice);
    border-color: var(--ice);
  }
  .a {
    max-width: 94%;
    display: flex;
    flex-direction: column;
    gap: 9px;
    padding: 11px 13px;
    border-radius: 14px 14px 14px 4px;
    background: #15181c;
  }
  .a p {
    margin: 0;
    font-size: 13px;
    line-height: 1.55;
    color: var(--ink-2);
  }
  .ref {
    display: inline-grid;
    place-items: center;
    min-width: 16px;
    height: 16px;
    margin: 0 2px;
    padding: 0 4px;
    border-radius: 5px;
    vertical-align: 2px;
    font-family: var(--mono);
    font-size: 9.5px;
    background: rgb(143 211 255 / 0.14);
    color: var(--ice);
    transition: background 0.2s;
  }
  .ref:hover,
  .ref.on {
    background: var(--ice);
    color: #0f1114;
  }
  .caret {
    display: inline-block;
    width: 6px;
    height: 13px;
    margin-left: 2px;
    vertical-align: -2px;
    background: var(--ice);
    animation: blink 1s steps(1) infinite;
  }
  @keyframes blink {
    50% {
      opacity: 0;
    }
  }
  .cites {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    animation: pop 0.35s var(--ease-out);
  }
  .cite {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 9px 4px 4px;
    border-radius: 99px;
    background: #1c2026;
    font-size: 11px;
    transition: background 0.2s;
    max-width: 100%;
  }
  .cite:hover {
    background: #232830;
  }
  .cite.on {
    background: rgb(143 211 255 / 0.16);
  }
  .cite code {
    color: var(--ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .cite .src {
    color: var(--mut);
    white-space: nowrap;
  }
  .nmb {
    display: inline-grid;
    place-items: center;
    width: 17px;
    height: 17px;
    border-radius: 50%;
    background: rgb(143 211 255 / 0.14);
    color: var(--ice);
    font-family: var(--mono);
    font-size: 9.5px;
    flex: none;
  }
  .composer {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .sug {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    animation: pop 0.35s var(--ease-out);
  }
  .sug button {
    padding: 4px 10px;
    border-radius: 99px;
    border: 1px solid var(--line-2);
    font-size: 11.5px;
    color: var(--ink-2);
    transition:
      border-color 0.2s,
      color 0.2s;
  }
  .sug button:hover {
    border-color: var(--ice);
    color: var(--ink);
  }
  .input {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 38px;
    padding: 0 6px 0 13px;
    border-radius: 11px;
    background: #15181c;
    font-size: 12.5px;
  }
  .typed {
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .ph {
    flex: 1;
    color: var(--mut);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .send {
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    border-radius: 8px;
    background: #22262d;
    color: var(--mut);
    flex: none;
    transition: background 0.2s;
  }
  .send.hot {
    background: var(--ice);
    color: #0f1114;
  }
  .send svg {
    width: 13px;
    height: 13px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .ev {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 14px 12px;
    background: #121418;
    border-left: 1px solid var(--line);
    min-height: 0;
    overflow: hidden;
  }
  .k {
    margin: 0;
    font-family: var(--mono);
    font-size: 10px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--mut);
  }
  .ev ol {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .ev li {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 8px 9px;
    border-radius: 9px;
    background: #171a1f;
    border: 1px solid transparent;
    opacity: calc(var(--d) * 0.9);
    transform: translateX(calc((1 - var(--d)) * 12px));
    transition:
      border-color 0.3s,
      background 0.3s,
      filter 0.3s;
  }
  .ev li:not(.cited) {
    opacity: calc(var(--d) * 0.55);
  }
  .ev li.on {
    border-color: rgb(143 211 255 / 0.5);
    background: #172130;
    opacity: 1;
  }
  .ev li.off {
    filter: brightness(0.55);
  }
  .top {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .top code {
    color: var(--ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .txt {
    font-size: 11px;
    line-height: 1.45;
    color: var(--mut);
  }
  mark {
    background: none;
    color: var(--ink-2);
    border-radius: 3px;
    transition:
      background 0.3s,
      color 0.3s;
  }
  mark.hl {
    background: rgb(143 211 255 / 0.22);
    color: var(--ink);
    box-shadow: 0 0 0 2px rgb(143 211 255 / 0.22);
  }
  .ev .src {
    font-family: var(--mono);
    font-size: 9.5px;
    color: var(--mut);
  }
  .hint {
    margin: auto 0 0;
    font-size: 11px;
    color: var(--mut);
    min-height: 1.4em;
  }

  @container (max-width: 700px) {
    .scr {
      grid-template-columns: minmax(0, 1fr) 184px;
    }
    .chips span:not(:first-child),
    .xtra,
    .steps.done,
    .cite .src {
      display: none;
    }
    .a p {
      font-size: 12.5px;
    }
  }

  @media (max-width: 640px) {
    .scr {
      grid-template-columns: 1fr;
      grid-template-rows: minmax(0, 1fr) auto;
    }
    .chat {
      padding: 12px;
      gap: 8px;
    }
    .chips span:not(:first-child) {
      display: none;
    }
    .a p {
      font-size: 12.5px;
      line-height: 1.5;
    }
    .q {
      font-size: 12.5px;
    }
    .cite .src,
    .xtra,
    .steps.done {
      display: none;
    }
    .ev {
      border-left: 0;
      border-top: 1px solid var(--line);
      padding: 10px 12px;
    }
    .ev ol {
      flex-direction: row;
      overflow-x: auto;
      scroll-snap-type: x mandatory;
    }
    .ev li {
      flex: 0 0 78%;
      scroll-snap-align: start;
    }
    .hint {
      display: none;
    }
  }
</style>
