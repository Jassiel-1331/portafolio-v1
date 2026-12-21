<script lang="ts">
  // Tarjeta del inicio: un cambio que recorre el camino completo, del requerimiento a producción.
  // Avanza un paso cada poco tiempo hasta completarse y queda así. Con movimiento reducido se muestra completa.
  interface Props {
    /** Textos de la tarjeta en el idioma de la página. */
    t: {
      label: string;
      live: string;
      running: string;
      tag: string;
      steps: Array<{ k: string; v: string; t: string }>;
    };
    /**
     * Consulta de medios en la que la tarjeta la mueve el scroll del inicio (evento `hero:progress`, 0 a 1)
     * en vez de avanzar sola.
     */
    scene?: string;
  }
  let { t, scene }: Props = $props();
  const steps = $derived(t.steps);

  let shown = $state(0);
  let paused = $state(false);

  $effect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shown = steps.length;
      return;
    }
    if (scene && matchMedia(scene).matches) {
      // El scroll decide cuántos pasos se ven: subir y bajar los enciende y apaga.
      shown = 1;
      const onProgress = (e: Event) => {
        const p = (e as CustomEvent<number>).detail;
        shown = Math.max(1, Math.min(steps.length, Math.ceil(p * steps.length)));
      };
      window.addEventListener('hero:progress', onProgress);
      return () => window.removeEventListener('hero:progress', onProgress);
    }
    // Recorre los pasos una sola vez y se queda completa: no vuelve a vaciarse.
    shown = 1;
    const id = window.setInterval(() => {
      if (paused) return;
      if (shown >= steps.length) {
        window.clearInterval(id);
        return;
      }
      shown += 1;
    }, 900);
    return () => window.clearInterval(id);
  });

  const done = $derived(shown >= steps.length);
</script>

<div
  class="card"
  role="img"
  aria-label={t.label}
  onpointerenter={() => (paused = true)}
  onpointerleave={() => (paused = false)}
>
  <div class="head">
    <span class="dot" class:ok={done}></span>
    <span>{done ? t.live : t.running}</span>
    <span class="tag">{t.tag}</span>
  </div>
  <ol>
    {#each steps as s, i}
      <li class:on={i < shown} class:now={i === shown - 1 && !done}>
        <span class="mark" aria-hidden="true">{i < shown - 1 || done ? '✓' : ''}</span>
        <div>
          <b>{s.k}</b>
          <span>{s.v}</span>
        </div>
        <time>{s.t}</time>
      </li>
    {/each}
  </ol>
</div>

<style>
  .card {
    border-radius: 16px;
    background: linear-gradient(180deg, #14171b, #101215);
    box-shadow:
      0 0 0 1px rgb(236 235 230 / 0.08),
      0 40px 80px -30px rgb(0 0 0 / 0.8);
    padding: 18px 20px 8px;
  }
  .head {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--ink-2);
    padding-bottom: 14px;
    border-bottom: 1px solid var(--line);
  }
  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--warm);
    box-shadow: 0 0 0 4px rgb(255 122 69 / 0.15);
    transition:
      background 0.4s,
      box-shadow 0.4s;
  }
  .dot.ok {
    background: #4ade80;
    box-shadow: 0 0 0 4px rgb(74 222 128 / 0.15);
  }
  .tag {
    margin-left: auto;
    font-family: var(--mono);
    font-size: 11px;
    color: var(--mut);
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 6px 0 0;
  }
  li {
    display: grid;
    grid-template-columns: 22px 1fr auto;
    gap: 12px;
    align-items: start;
    padding: 12px 0;
    opacity: 0.28;
    transition: opacity 0.5s;
  }
  li + li {
    border-top: 1px solid rgb(236 235 230 / 0.05);
  }
  li.on {
    opacity: 1;
  }
  .mark {
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    margin-top: 1px;
    border-radius: 50%;
    background: rgb(143 211 255 / 0.12);
    color: var(--ice);
    font-size: 11px;
  }
  li.now .mark {
    background: transparent;
    box-shadow: inset 0 0 0 1.5px var(--ice);
    animation: pulse 1.2s ease-in-out infinite;
  }
  @keyframes pulse {
    50% {
      box-shadow: inset 0 0 0 1.5px rgb(143 211 255 / 0.3);
    }
  }
  b {
    display: block;
    font-weight: 500;
    font-size: 14px;
  }
  li span:not(.mark) {
    display: block;
    font-size: 13px;
    color: var(--mut);
  }
  time {
    font-family: var(--mono);
    font-size: 11px;
    color: var(--mut);
    padding-top: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    li,
    .dot {
      transition: none;
    }
    li.now .mark {
      animation: none;
    }
  }
</style>
