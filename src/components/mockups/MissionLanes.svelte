<script lang="ts">
  import BrowserFrame from './BrowserFrame.svelte';
  import { panelProgress } from '../../lib/progress.svelte';

  const lanes = [
    { name: 'Planificador', does: 'Divide la tarea en pasos y define criterios de aceptación.' },
    { name: 'Programador', does: 'Escribe el cambio en su propia copia del repositorio (git worktree).' },
    { name: 'Pruebas', does: 'Corre las pruebas. Si algo falla, la tarea vuelve al programador.' },
    { name: 'Revisor', does: 'Lee el diff contra los criterios y deja observaciones.' },
    { name: 'Tú', does: 'Ves el diff final y decides: aprobar, devolver o descartar.' },
  ];

  // Recorrido de la tarea: [progreso, carril, avance horizontal 0..1]. Incluye una devolución.
  const path: Array<[number, number, number]> = [
    [0.0, 0, 0.02],
    [0.12, 0, 0.3],
    [0.2, 1, 0.34],
    [0.32, 2, 0.5],
    [0.4, 2, 0.56],
    [0.48, 1, 0.44],
    [0.58, 2, 0.62],
    [0.7, 3, 0.74],
    [0.82, 4, 0.86],
    [1.0, 4, 0.86],
  ];

  const progress = panelProgress('mission');
  const p = $derived(progress.value);

  const pos = $derived.by(() => {
    for (let i = 1; i < path.length; i++) {
      const [p0, l0, x0] = path[i - 1];
      const [p1, l1, x1] = path[i];
      if (p <= p1) {
        const t = p1 === p0 ? 1 : (p - p0) / (p1 - p0);
        const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        return { lane: l0 + (l1 - l0) * e, x: x0 + (x1 - x0) * e };
      }
    }
    return { lane: 4, x: 0.86 };
  });

  const returned = $derived(p > 0.4 && p < 0.56);
  const atYou = $derived(p >= 0.82);
  let hover = $state<number | null>(null);
  let decision = $state<string | null>(null);

  const LANE = 52;
  const GAP = 8;
  const active = $derived(Math.round(pos.lane));
</script>

<BrowserFrame url="Mission Control · Tarea 14">
  <div class="wrap-lanes">
    <div class="lanes" style={`--lane:${LANE}px;--gap:${GAP}px`}>
      {#each lanes as l, i}
        <div
          class="lane"
          class:you={i === 4}
          class:active={active === i}
          role="presentation"
          onpointerenter={() => (hover = i)}
          onpointerleave={() => (hover = null)}
        >
          <span>{l.name}</span>
        </div>
      {/each}

      <span
        class="chip"
        class:back={returned}
        class:done={atYou}
        style={`top:${pos.lane * (LANE + GAP) + LANE / 2}px;left:calc(118px + (100% - 118px - 230px) * ${pos.x})`}
      >
        Agregar filtro por categoría
      </span>
    </div>

    <div class="foot">
      {#if hover !== null}
        <p><b>{lanes[hover].name}.</b> {lanes[hover].does}</p>
      {:else if decision}
        <p class="ok">{decision}</p>
      {:else if atYou}
        <div class="actions">
          <span class="hud">Tu turno</span>
          <button class="a" onclick={() => (decision = 'Aprobada. Se integra a la rama principal.')}>Aprobar</button>
          <button onclick={() => (decision = 'Devuelta al programador con tus comentarios.')}>Devolver</button>
          <button onclick={() => (decision = 'Descartada. Su copia del repositorio se elimina.')}>Descartar</button>
        </div>
      {:else if returned}
        <p class="warn">↺ Falló una prueba. La tarea vuelve al programador.</p>
      {:else}
        <p class="hud">Pasa el cursor por un carril para ver qué hace cada agente.</p>
      {/if}
    </div>
  </div>
</BrowserFrame>

<style>
  .wrap-lanes {
    padding: 18px;
  }
  .lanes {
    position: relative;
    display: grid;
    gap: var(--gap);
  }
  .lane {
    display: flex;
    align-items: center;
    height: var(--lane);
    border-radius: 6px;
    background: #14171b;
    font-size: 13px;
    transition: background 0.3s;
  }
  .lane span {
    padding-left: 14px;
    color: var(--mut);
    transition: color 0.3s;
  }
  .lane:hover,
  .lane.active {
    background: #191d22;
  }
  .lane.active span,
  .lane:hover span {
    color: var(--ink);
  }
  .lane.you {
    background: #1a2230;
  }
  .lane.you span {
    color: var(--ink);
  }
  .chip {
    position: absolute;
    translate: 0 -50%;
    padding: 6px 12px;
    border-radius: 999px;
    background: var(--ice);
    color: #06121c;
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
    pointer-events: none;
    transition: background 0.4s;
  }
  .chip.back {
    background: var(--warm);
  }
  .chip.done {
    background: var(--ink);
  }
  .foot {
    min-height: 56px;
    display: flex;
    align-items: center;
    padding-top: 14px;
    font-size: 14px;
    color: var(--ink-2);
  }
  .foot p {
    margin: 0;
  }
  .foot b {
    font-weight: 500;
    color: var(--ink);
  }
  .warn {
    color: var(--warm);
  }
  .ok {
    color: var(--ice);
  }
  .actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .actions .hud {
    margin-right: 6px;
  }
  .actions button {
    min-height: 36px;
    padding: 0 14px;
    border-radius: 999px;
    border: 1px solid rgb(236 235 230 / 0.2);
    background: transparent;
    color: var(--ink);
    font-size: 13px;
    transition: background 0.2s, color 0.2s;
  }
  .actions button:hover {
    background: rgb(236 235 230 / 0.08);
  }
  .actions button.a {
    border-color: transparent;
    background: var(--ink);
    color: var(--bg);
  }

  @media (max-width: 640px) {
    .lane {
      font-size: 12px;
    }
    .chip {
      font-size: 11px;
      padding: 5px 10px;
      left: 96px !important;
      max-width: calc(100% - 100px);
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
</style>
