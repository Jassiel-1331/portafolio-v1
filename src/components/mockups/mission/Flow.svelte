<script lang="ts">
  /**
   * Flujo de una tarea, como el lienzo de la app: carriles de agentes a la izquierda y tarjetas
   * que aparecen con el scroll. La revisión devuelve el trabajo (flecha roja) y Programa lo corrige.
   */
  import AgentIcon from './AgentIcon.svelte';
  import type { AgentId } from './data';
  import { span } from '../../../lib/progress.svelte';

  let { local, onreview }: { local: number; onreview: () => void } = $props();
  const uid = `mf${Math.random().toString(36).slice(2, 8)}`;

  const rows: Array<{ id: AgentId; name: string; y: number }> = [
    { id: 'planifica', name: 'Planifica', y: 13 },
    { id: 'programa', name: 'Programa', y: 38 },
    { id: 'revisa', name: 'Revisa', y: 63 },
    { id: 'decides', name: 'Tú decides', y: 87 },
  ];

  type Card = { k: string; x: number; row: number; at: number; label: string; chip: string; tone: 'ok' | 'bad' | 'warn'; body: string; foot?: string; bad?: boolean };
  const W = 15;
  const cards: Card[] = [
    { k: 'c1', x: 1, row: 1, at: 0.1, label: 'IMPLEMENTACIÓN', chip: '¡Listo!', tone: 'ok', body: 'Terminé los cambios de código, pero el entorno no me dejó validar nada.', foot: '.gitignore +18' },
    { k: 'c2', x: 20, row: 2, at: 0.28, label: 'REVISIÓN', chip: 'Lo devolvió', tone: 'bad', body: 'La migración a TypeScript, ESLint y los tokens de diseño…', foot: 'pide cambios', bad: true },
    { k: 'c3', x: 39, row: 1, at: 0.46, label: 'CORRECCIÓN 1 · 2', chip: '¡Listo!', tone: 'ok', body: 'Probé otra vez con dos variantes de npm install y corregí lo pedido.', foot: '.gitignore +18' },
    { k: 'c4', x: 58, row: 2, at: 0.62, label: 'REVISIÓN · 2ª', chip: 'Con avisos', tone: 'warn', body: 'Los tokens, la fuente y el .gitignore están bien hechos.' },
    { k: 'c5', x: 77, row: 3, at: 0.76, label: 'TU REVISIÓN', chip: '¡Listo!', tone: 'ok', body: 'Aprobado y fusionado en master.' },
  ];
  const edges = [
    { from: 0, to: 1, at: 0.2, label: '19 archivos', bad: false },
    { from: 1, to: 2, at: 0.38, label: 'pide 2 cambios', bad: true },
    { from: 2, to: 3, at: 0.55, label: '', bad: false },
    { from: 3, to: 4, at: 0.7, label: 'pide tu visto bueno', bad: false },
  ];
  const pt = (c: Card, side: 'l' | 'r') => ({ x: side === 'l' ? c.x : c.x + W, y: rows[c.row].y });
  const path = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    `M${a.x} ${a.y} C${a.x + 3.2} ${a.y} ${b.x - 3.2} ${b.y} ${b.x} ${b.y}`;

  const t = $derived(local);
  const vis = (at: number) => span(t, at, at + 0.07);
  // Estado de cada agente según el momento del flujo.
  const busy = $derived<Record<AgentId, boolean>>({
    planifica: t > 0.01 && t < 0.1,
    programa: (t >= 0.08 && t < 0.2) || (t >= 0.42 && t < 0.55),
    prueba: false,
    revisa: (t >= 0.24 && t < 0.38) || (t >= 0.58 && t < 0.7),
    decides: t >= 0.72 && t < 0.84,
  });
  const done = (r: AgentId) =>
    r === 'planifica' ? t >= 0.1 : r === 'programa' ? t >= 0.55 : r === 'revisa' ? t >= 0.7 : t >= 0.84;
  const statusOf = (r: AgentId) =>
    busy[r] ? 'Trabajando…' : done(r) ? (r === 'revisa' ? 'Listo, con avisos' : '¡Listo!') : 'En espera';
  const finished = $derived(t >= 0.88);
</script>

<div class="flow">
  <div class="bar">
    <span class="chk" class:on={finished}>✓</span>
    <b class="ttl">Base técnica: TypeScript, ESLint, tokens…</b>
    <span class="st" class:ok={finished}>{finished ? 'Terminada' : 'En curso'}</span>
    <span class="file">▯ prompt_multiagente_la…</span>
    <span class="banner" style={`opacity:${span(t, 0.88, 0.95)}`}>✓ Cambios aplicados a tu proyecto</span>
  </div>

  <div class="body">
    <ol class="lanes">
      {#each rows as r}
        <li class:busy={busy[r.id]} class:done={done(r.id)} style={`top:${r.y}%`}>
          <span class="ic">
            <AgentIcon id={r.id} size={24} spin={r.id === 'programa' && busy.programa} />
            {#if done(r.id)}<i>✓</i>{/if}
          </span>
          <span class="nm"><b>{r.name}</b><small>{statusOf(r.id)}</small></span>
        </li>
      {/each}
    </ol>

    <div class="canvas">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          {#each edges as e, i}
            <mask id={`${uid}-m${i}`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
              <path
                d={path(pt(cards[e.from], 'r'), pt(cards[e.to], 'l'))}
                pathLength="1"
                stroke="#fff"
                stroke-width="4"
                fill="none"
                stroke-dasharray="1"
                stroke-dashoffset={1 - span(t, e.at, e.at + 0.08)}
              />
            </mask>
          {/each}
        </defs>
        {#each edges as e, i}
          <path
            class="edge"
            class:bad={e.bad}
            d={path(pt(cards[e.from], 'r'), pt(cards[e.to], 'l'))}
            mask={`url(#${uid}-m${i})`}
            vector-effect="non-scaling-stroke"
          />
        {/each}
      </svg>

      {#each edges as e}
        {@const a = pt(cards[e.from], 'r')}
        {@const b = pt(cards[e.to], 'l')}
        {#if e.label}
          <span
            class="elabel"
            class:bad={e.bad}
            style={`left:${(a.x + b.x) / 2}%;top:${(a.y + b.y) / 2}%;opacity:${span(t, e.at + 0.05, e.at + 0.09)}`}>{e.bad ? '↩ ' : ''}{e.label}</span
          >
        {/if}
      {/each}

      {#each cards as c}
        {@const v = vis(c.at)}
        <button
          class="card"
          class:me={c.k === 'c5'}
          style={`left:${c.x}%;top:${rows[c.row].y}%;width:${W}%;opacity:${v};transform:translateY(-50%) scale(${0.9 + v * 0.1})`}
          onclick={() => c.k === 'c5' && onreview()}
          tabindex={c.k === 'c5' ? 0 : -1}
        >
          <span class="hd">
            <span class="lb">{c.label}</span>
            <span class={`chip ${c.tone}`}>{c.chip}</span>
          </span>
          <span class="tx">{c.body}</span>
          {#if c.foot}<span class="ft" class:bad={c.bad}>{c.foot}</span>{/if}
        </button>
      {/each}
    </div>
  </div>
</div>

<style>
  .flow {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 40px;
    flex: none;
    padding: 0 14px;
    border-bottom: 1px solid rgb(255 255 255 / 0.05);
    font-size: 11px;
    white-space: nowrap;
    overflow: hidden;
  }
  .chk {
    display: grid;
    place-items: center;
    width: 15px;
    height: 15px;
    flex: none;
    border-radius: 50%;
    border: 1.5px solid #5d5f63;
    color: transparent;
    font-size: 8.5px;
    font-weight: 800;
    transition: all 0.4s;
  }
  .chk.on {
    border-color: #2bd4a0;
    color: #2bd4a0;
  }
  .ttl {
    font-size: 13px;
    font-weight: 650;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }
  .st {
    padding: 2px 7px;
    border-radius: 5px;
    background: rgb(245 166 35 / 0.16);
    color: #f5a623;
    font-weight: 600;
    font-size: 10px;
  }
  .st.ok {
    background: rgb(34 197 94 / 0.14);
    color: #2bd4a0;
  }
  .file {
    padding: 2px 7px;
    border-radius: 5px;
    background: #1f2024;
    color: #b9bab5;
    font-size: 10px;
  }
  .banner {
    flex: 1;
    min-width: 0;
    padding: 5px 10px;
    border-radius: 99px;
    background: rgb(34 197 94 / 0.1);
    border: 1px solid rgb(34 197 94 / 0.35);
    color: #2bd4a0;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .body {
    position: relative;
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: 118px minmax(0, 1fr);
  }
  .lanes {
    position: relative;
    margin: 0;
    padding: 0;
    list-style: none;
    border-right: 1px solid rgb(255 255 255 / 0.05);
    background: #17181b;
  }
  .lanes li {
    position: absolute;
    left: 12px;
    right: 6px;
    display: flex;
    align-items: center;
    gap: 7px;
    transform: translateY(-50%);
  }
  .ic {
    position: relative;
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    transition: box-shadow 0.3s;
  }
  .busy .ic {
    box-shadow: 0 0 0 1px rgb(43 212 160 / 0.4), 0 0 18px rgb(43 212 160 / 0.35);
  }
  .ic i {
    position: absolute;
    right: -2px;
    top: -2px;
    display: grid;
    place-items: center;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    background: #22c55e;
    color: #0b1a10;
    font-size: 7px;
    font-style: normal;
    font-weight: 800;
  }
  .nm {
    display: grid;
    min-width: 0;
    line-height: 1.2;
  }
  .nm b {
    font-size: 11.5px;
    font-weight: 650;
  }
  .nm small {
    font-size: 9.5px;
    color: #6f7175;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .busy .nm small,
  .done .nm small {
    color: #2bd4a0;
  }
  .canvas {
    position: relative;
    background-image: radial-gradient(rgb(255 255 255 / 0.05) 1px, transparent 1px);
    background-size: 18px 18px;
  }
  .canvas::before {
    content: '';
    position: absolute;
    inset: 25% 0 auto;
    height: 25%;
    border-block: 1px solid rgb(255 255 255 / 0.035);
    pointer-events: none;
  }
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
  }
  .edge {
    fill: none;
    stroke: #6b6d72;
    stroke-width: 1.3;
  }
  .edge.bad {
    stroke: #f2566a;
    stroke-dasharray: 4 3;
  }
  .elabel {
    position: absolute;
    transform: translate(-50%, -50%);
    padding: 2px 7px;
    border-radius: 99px;
    background: #222327;
    border: 1px solid rgb(255 255 255 / 0.08);
    font-size: 9.5px;
    font-weight: 600;
    white-space: nowrap;
    color: #d0d0cb;
  }
  .elabel.bad {
    background: #3a1a1f;
    border-color: rgb(242 86 106 / 0.4);
    color: #ff7d8e;
  }
  .card {
    position: absolute;
    display: grid;
    gap: 5px;
    padding: 8px 9px;
    border-radius: 9px;
    background: #1e1f23;
    border: 1px solid rgb(255 255 255 / 0.07);
    box-shadow: 0 12px 30px -12px rgb(0 0 0 / 0.8);
    color: inherit;
    font: inherit;
    text-align: left;
    transform-origin: 0 50%;
    cursor: default;
  }
  .card.me {
    border-color: rgb(255 255 255 / 0.25);
    cursor: pointer;
  }
  .hd {
    display: flex;
    align-items: center;
    gap: 4px;
    justify-content: space-between;
  }
  .lb {
    font-family: var(--mono);
    font-size: 8.5px;
    letter-spacing: 0.06em;
    color: #8a8c90;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .chip {
    flex: none;
    padding: 1px 5px;
    border-radius: 4px;
    font-size: 8.5px;
    font-weight: 600;
  }
  .chip.ok {
    background: rgb(34 197 94 / 0.14);
    color: #2bd4a0;
  }
  .chip.bad {
    background: rgb(242 86 106 / 0.16);
    color: #ff7d8e;
  }
  .chip.warn {
    background: rgb(245 166 35 / 0.16);
    color: #f5a623;
  }
  .tx {
    font-size: 10px;
    line-height: 1.35;
    color: #d9d9d4;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .ft {
    justify-self: start;
    padding: 1px 5px;
    border-radius: 4px;
    background: #2a2b30;
    font-family: var(--mono);
    font-size: 8.5px;
    color: #b9bab5;
  }
  .ft.bad {
    background: #3a1a1f;
    color: #ff7d8e;
  }
  @container mc (max-width: 760px) {
    .file,
    .banner {
      display: none;
    }
    .body {
      grid-template-columns: 44px minmax(0, 1fr);
    }
    .lanes li {
      left: 7px;
    }
    .nm {
      display: none;
    }
    .tx {
      -webkit-line-clamp: 2;
      line-clamp: 2;
    }
    .ft {
      display: none;
    }
  }
  @container mc (max-width: 560px) {
    .tx,
    .lb {
      display: none;
    }
    .card {
      width: auto !important;
      padding: 4px 5px;
    }
    .chip {
      white-space: nowrap;
    }
    .elabel {
      font-size: 8px;
    }
  }
</style>
