<script lang="ts">
  /** Proyecto "Pomodoro (demo)": tareas, botón para ver el proyecto y el equipo de agentes. */
  import { equipo, tareas } from './data';
  import AgentIcon from './AgentIcon.svelte';
  import { span } from '../../../lib/progress.svelte';

  let { local, onopen }: { local: number; onopen: () => void } = $props();
  let manualOn = $state<boolean | null>(null);
  const on = $derived(manualOn ?? local > 0.45);
  const agent = (i: number) => span(local, 0.12 + i * 0.09, 0.28 + i * 0.09);
</script>

<div class="proj">
  <div class="left">
    <header>
      <div>
        <p class="eyebrow">PROYECTO</p>
        <h3>Pomodoro (demo)</h3>
      </div>
      <span class="ghost">⚙ Ajustes</span>
      <span class="cta">+ Nueva tarea</span>
    </header>

    <p class="sec">Te toca a ti <span>1</span></p>
    {#each tareas.toca as t}
      <button class="task" class:hl={local > 0.72} onclick={onopen}>
        <span class="spin" aria-hidden="true"></span>
        <span class="tx"><b>{t.t}</b><small>{t.d}</small></span>
        <span class="chip warn">Te toca revisar</span>
        <span class="date">{t.fecha}</span>
      </button>
    {/each}

    <p class="sec">Terminadas <span>2</span></p>
    {#each tareas.hechas as t}
      <div class="task">
        <span class="ok" aria-hidden="true">✓</span>
        <span class="tx"><b>{t.t}</b><small>{t.d}</small></span>
        <span class="chip">Terminada</span>
        <span class="date">{t.fecha}</span>
      </div>
    {/each}
  </div>

  <aside>
    <div class="box">
      <p class="eyebrow">VER TU PROYECTO</p>
      <div class="run">
        <span class="st" class:live={on}>{on ? 'Encendido' : 'Apagado'}</span>
        {#if on}<code>localhost:5173</code>{/if}
        <button class="cta sm" onclick={() => (manualOn = !on)}>{on ? '■ Apagar' : '▷ Encender'}</button>
      </div>
    </div>
    <div class="box team">
      <p class="eyebrow">TU EQUIPO</p>
      <ol>
        {#each equipo as a, i}
          <li style={`opacity:${0.25 + agent(i) * 0.75}`}>
            <AgentIcon id={a.id} size={22} spin={a.id === 'programa'} />
            <span><b>{a.name}</b><small>{a.d}</small></span>
          </li>
        {/each}
      </ol>
      <p class="foot">Hasta 2 correcciones automáticas antes de pedirte ayuda.</p>
    </div>
  </aside>
</div>

<style>
  .proj {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 210px;
    gap: 14px;
    grid-template-rows: minmax(0, 1fr);
    height: 100%;
    padding: 18px 20px;
    overflow: hidden;
  }
  /* Si la ventana es baja, cada columna se desplaza por dentro en vez de cortarse. */
  .left,
  aside {
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: #34363b transparent;
  }
  header {
    display: flex;
    align-items: flex-end;
    gap: 10px;
    margin-bottom: 8px;
  }
  header > div {
    flex: 1;
    min-width: 0;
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
  }
  .ghost {
    font-size: 11.5px;
    color: #e6e6e2;
    white-space: nowrap;
  }
  .cta {
    padding: 6px 11px;
    border: 0;
    border-radius: 6px;
    background: #f25f73;
    color: #1a0b0e;
    font: inherit;
    font-size: 11.5px;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
  }
  .cta.sm {
    padding: 4px 9px;
    font-size: 10.5px;
  }
  .sec {
    margin: 12px 0 6px;
    font-size: 11.5px;
    font-weight: 600;
  }
  .sec span {
    color: #8a8c90;
    font-weight: 400;
  }
  .task {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto auto;
    align-items: center;
    gap: 10px;
    width: 100%;
    margin-bottom: 6px;
    padding: 9px 12px;
    border-radius: 10px;
    background: #1c1d21;
    border: 1px solid rgb(255 255 255 / 0.06);
    color: inherit;
    font: inherit;
    text-align: left;
    transition:
      border-color 0.3s,
      box-shadow 0.3s;
  }
  button.task {
    cursor: pointer;
  }
  .task.hl,
  button.task:hover {
    border-color: rgb(245 166 35 / 0.5);
    box-shadow: 0 0 0 3px rgb(245 166 35 / 0.1);
  }
  .tx {
    display: grid;
    min-width: 0;
    line-height: 1.3;
  }
  .tx b {
    font-size: 12px;
    font-weight: 600;
  }
  .tx small {
    font-size: 10.5px;
    color: #a9aaa6;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .spin {
    width: 13px;
    height: 13px;
    border-radius: 50%;
    border: 2px solid #f5a623;
    border-right-color: transparent;
    animation: rot 1s linear infinite;
  }
  .ok {
    display: grid;
    place-items: center;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    border: 1.5px solid #2bd4a0;
    color: #2bd4a0;
    font-size: 8.5px;
    font-weight: 800;
  }
  .chip {
    padding: 2px 8px;
    border-radius: 5px;
    background: rgb(34 197 94 / 0.14);
    color: #2bd4a0;
    font-size: 10px;
    font-weight: 600;
    white-space: nowrap;
  }
  .chip.warn {
    background: rgb(245 166 35 / 0.16);
    color: #f5a623;
  }
  .date {
    font-size: 10px;
    color: #8a8c90;
  }
  aside {
    display: grid;
    align-content: start;
    gap: 10px;
  }
  .box {
    padding: 11px 12px;
    border-radius: 12px;
    background: #1c1d21;
    border: 1px solid rgb(255 255 255 / 0.06);
  }
  .run {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin-top: 8px;
  }
  .st {
    flex: 1;
    font-size: 11.5px;
    font-weight: 600;
  }
  .st::before {
    content: '';
    display: inline-block;
    width: 8px;
    height: 8px;
    margin-right: 6px;
    border-radius: 50%;
    border: 1.5px dashed #8a8c90;
  }
  .st.live::before {
    border: 0;
    background: #22c55e;
    box-shadow: 0 0 8px #22c55e;
  }
  code {
    order: 3;
    width: 100%;
    font-family: var(--mono);
    font-size: 10px;
    color: #2bd4a0;
  }
  ol {
    list-style: none;
    margin: 8px 0 0;
    padding: 0;
    display: grid;
    gap: 8px;
  }
  li {
    display: flex;
    gap: 8px;
    transition: opacity 0.3s;
  }
  li span {
    display: grid;
    line-height: 1.25;
  }
  li b {
    font-size: 11.5px;
  }
  li small {
    font-size: 9.5px;
    color: #a9aaa6;
  }
  .foot {
    margin: 10px 0 0;
    font-size: 9.5px;
    color: #8a8c90;
  }
  @keyframes rot {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .spin {
      animation: none;
    }
  }
  @container mc (max-width: 760px) {
    .proj {
      grid-template-columns: 1fr;
    }
    aside .team {
      display: none;
    }
    .date,
    .ghost {
      display: none;
    }
  }
</style>
