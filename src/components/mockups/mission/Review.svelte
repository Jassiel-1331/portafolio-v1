<script lang="ts">
  /** "Tú decides": el diff se escribe línea a línea y, al aprobar, los cambios llegan al proyecto. */
  import AgentIcon from './AgentIcon.svelte';
  import { diff } from './data';
  import { span } from '../../../lib/progress.svelte';

  let { local, onboard }: { local: number; onboard: () => void } = $props();
  let manual = $state(false);
  const lines = $derived(Math.round(diff.length * span(local, 0.05, 0.6)));
  const approved = $derived(manual || local > 0.7);
  const tabs = ['Qué hizo', 'Paso a paso', 'Cambios'];
  let tab = $state(2);
</script>

<div class="rev">
  <section class="left">
    <div class="who">
      <AgentIcon id="decides" size={30} />
      <div>
        <p class="eyebrow">TÚ DECIDES</p>
        <b>Tu revisión</b>
      </div>
      <span class="chip" class:ok={approved}>{approved ? '¡Listo!' : 'Te toca'}</span>
    </div>
    <p class="sum">
      La migración a TypeScript, ESLint, los tokens de diseño y el <code>.gitignore</code> están hechos. La revisión dejó dos
      avisos menores.
    </p>

    {#if !approved}
      <div class="actions">
        <button class="cta" onclick={() => (manual = true)}>✓ Aprobar y fusionar</button>
        <button class="ghost">↩ Devolver</button>
        <button class="ghost">Descartar</button>
      </div>
    {:else}
      <div class="result">
        <span class="orb" aria-hidden="true">✓</span>
        <div>
          <p class="eyebrow">RESULTADO</p>
          <b>Ya está en tu proyecto</b>
          <small>19 archivos · fusionado en master</small>
        </div>
        <div class="ra">
          <span class="cta sm">▷ Ver en el navegador</span>
          <button class="link" onclick={onboard}>Qué cambió</button>
        </div>
      </div>
    {/if}
  </section>

  <section class="panel">
    <div class="tabs" role="tablist">
      {#each tabs as t, i}
        <button role="tab" aria-selected={tab === i} class:on={tab === i} onclick={() => (tab = i)}>
          {t}{#if i === 1}<i>1</i>{/if}
        </button>
      {/each}
    </div>
    <p class="files"><span>19 ARCHIVOS</span><b>Actualizar</b></p>
    <div class="diff">
      {#if tab === 2}
        {#each diff.slice(0, lines) as l}
          <span class={l.k}>{l.t}</span>
        {/each}
        {#if lines < diff.length}<span class="caret"></span>{/if}
      {:else if tab === 0}
        <p class="what">Configuró TypeScript estricto, ESLint con reglas de React, tokens de color y tipografía, y ordenó el .gitignore.</p>
      {:else}
        <p class="what">1. Planifica · 2. Programa · 3. Revisión devuelta · 4. Corrección · 5. Revisión con avisos · 6. Tu visto bueno.</p>
      {/if}
    </div>
  </section>
</div>

<style>
  .rev {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 0.95fr);
    height: 100%;
  }
  .left {
    padding: 22px 20px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .who {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .who > div {
    flex: 1;
  }
  .eyebrow {
    margin: 0;
    font-family: var(--mono);
    font-size: 9.5px;
    letter-spacing: 0.1em;
    color: #8a8c90;
  }
  .who b {
    font-size: 17px;
  }
  .chip {
    padding: 2px 8px;
    border-radius: 5px;
    background: rgb(245 166 35 / 0.16);
    color: #f5a623;
    font-size: 10px;
    font-weight: 600;
  }
  .chip.ok {
    background: rgb(34 197 94 / 0.14);
    color: #2bd4a0;
  }
  .sum {
    margin: 0;
    font-size: 12px;
    line-height: 1.5;
    color: #cfcfca;
  }
  code {
    font-family: var(--mono);
    font-size: 11px;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .cta {
    padding: 7px 12px;
    border: 0;
    border-radius: 6px;
    background: #f25f73;
    color: #1a0b0e;
    font: inherit;
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
  }
  .cta.sm {
    padding: 5px 9px;
    font-size: 10.5px;
  }
  .ghost {
    padding: 7px 12px;
    border: 1px solid rgb(255 255 255 / 0.12);
    border-radius: 6px;
    background: transparent;
    color: #e6e6e2;
    font: inherit;
    font-size: 11.5px;
  }
  .result {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 10px 12px;
    align-items: center;
    padding: 14px;
    border-radius: 12px;
    background: #1e1f23;
    border: 1px solid rgb(34 197 94 / 0.35);
    box-shadow: 0 0 0 4px rgb(34 197 94 / 0.06);
    animation: rise 0.6s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .result > div {
    display: grid;
    line-height: 1.3;
  }
  .result b {
    font-size: 15px;
  }
  .result small {
    font-size: 10.5px;
    color: #a9aaa6;
  }
  .orb {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #a6f3cf, #2bc48a);
    color: #0b1a10;
    font-weight: 800;
  }
  .ra {
    grid-column: 1 / -1;
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .link {
    border: 0;
    background: none;
    color: #e6e6e2;
    font: inherit;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
  }
  .panel {
    display: flex;
    flex-direction: column;
    min-height: 0;
    border-left: 1px solid rgb(255 255 255 / 0.06);
    background: #17181b;
  }
  .tabs {
    display: flex;
    gap: 14px;
    padding: 12px 14px 0;
    border-bottom: 1px solid rgb(255 255 255 / 0.06);
  }
  .tabs button {
    padding: 0 0 8px;
    border: 0;
    border-bottom: 2px solid transparent;
    background: none;
    color: #8a8c90;
    font: inherit;
    font-size: 11.5px;
    cursor: pointer;
  }
  .tabs button.on {
    color: #f4f4f1;
    font-weight: 600;
    border-bottom-color: #f25f73;
  }
  .tabs i {
    margin-left: 5px;
    font-style: normal;
    font-size: 9.5px;
    color: #8a8c90;
  }
  .files {
    display: flex;
    justify-content: space-between;
    margin: 0;
    padding: 9px 14px;
    font-family: var(--mono);
    font-size: 9.5px;
    letter-spacing: 0.08em;
    color: #8a8c90;
  }
  .files b {
    font-family: var(--sans);
    letter-spacing: 0;
    color: #e6e6e2;
  }
  .diff {
    flex: 1;
    min-height: 0;
    margin: 0 10px 10px;
    padding: 6px 0;
    border-radius: 8px;
    background: #121316;
    font-family: var(--mono);
    font-size: 10px;
    line-height: 1.65;
    overflow: hidden;
  }
  .diff span {
    display: block;
    padding: 0 10px;
    white-space: pre;
    overflow: hidden;
    text-overflow: ellipsis;
    animation: in 0.25s ease-out;
  }
  .file {
    margin-top: 4px;
    font-weight: 700;
    color: #f4f4f1;
    background: #1c1d21;
  }
  .hunk {
    color: #a78bfa;
  }
  .add {
    color: #4ade80;
    background: rgb(34 197 94 / 0.1);
  }
  .del {
    color: #ff7d8e;
    background: rgb(242 86 106 / 0.12);
  }
  .ctx {
    color: #cfcfca;
  }
  .caret {
    width: 7px;
    height: 12px;
    margin-left: 10px;
    padding: 0 !important;
    background: #4ade80;
    animation: blink 1s steps(1) infinite !important;
  }
  .what {
    margin: 0;
    padding: 6px 12px;
    font-family: var(--sans);
    font-size: 11.5px;
    line-height: 1.5;
    color: #cfcfca;
  }
  @keyframes in {
    from {
      opacity: 0;
      transform: translateX(-4px);
    }
  }
  @keyframes blink {
    50% {
      opacity: 0;
    }
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .diff span,
    .result {
      animation: none;
    }
  }
  @container mc (max-width: 560px) {
    .rev {
      grid-template-columns: 1fr;
      grid-template-rows: auto minmax(0, 1fr);
    }
    .left {
      padding: 14px;
      gap: 10px;
    }
    .sum {
      display: none;
    }
    .panel {
      border-left: 0;
      border-top: 1px solid rgb(255 255 255 / 0.06);
    }
  }
</style>
