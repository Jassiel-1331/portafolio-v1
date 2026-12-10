<script lang="ts">
  import { files, totals, tokens } from './data';

  interface Props {
    /** Avance de la pantalla, 0..1: recorre los archivos solo. */
    local: number;
    active: boolean;
  }
  let { local, active }: Props = $props();

  // Tokens calculados una vez; el resaltado no cambia con el scroll.
  const toks = files.map((f) => f.lines.map((l) => tokens(l.s)));

  let manual = $state<number | null>(null);
  let pw = $state(400);
  const auto = $derived(local < 0.38 ? 0 : local < 0.72 ? 1 : 2);
  const sel = $derived(manual ?? auto);
  const file = $derived(files[sel]);

  const blocks = (a: number, d: number) => {
    const g = Math.round((a / (a + d || 1)) * 5);
    return Array.from({ length: 5 }, (_, i) => (i < g ? 'a' : 'd'));
  };
</script>

<div class="diff" class:on={active}>
  <header class="head">
    <div>
      <h4>Cambios de T-14</h4>
      <p>
        {files.length} archivos · <span class="plus">+{totals.add}</span>
        <span class="minus">−{totals.del}</span> · tarea/14-filtro-categoria → main
      </p>
    </div>
    <span class="res">2 observaciones · resueltas</span>
  </header>

  <div class="body">
    <nav class="files" aria-label="Archivos cambiados">
      {#each files as f, i}
        <button class:sel={i === sel} aria-current={i === sel} onclick={() => (manual = i)}>
          <span class="fname">{f.name}</span>
          <span class="fpath">{f.path}</span>
          <span class="fstat">
            <span class="plus">+{f.add}</span>{#if f.del}<span class="minus">−{f.del}</span>{/if}
            <span class="bl" aria-hidden="true">
              {#each blocks(f.add, f.del) as b}<i class={b}></i>{/each}
            </span>
            {#if f.comment}<span class="cm" title="Tiene una observación del revisor">1 obs.</span>{/if}
          </span>
        </button>
      {/each}
    </nav>

    <div class="pane">
      <div class="ph">
        <span>{file.path}<b>{file.name}</b></span>
        <span class="mut">{file.del === 0 ? 'archivo nuevo' : 'modificado'}</span>
      </div>
      <div
        class="code"
        role="region"
        aria-label={`Diff de ${file.name}`}
        tabindex="-1"
        bind:clientWidth={pw}
        style={`--pw:${pw}px`}
      >
        {#key sel}
          <div class="lines">
            {#each file.lines as l, i}
              <div class={`ln k${l.k === '+' ? 'a' : l.k === '-' ? 'd' : 'c'}`} style={`--i:${i}`}>
                <span class="no">{l.o ?? ''}</span>
                <span class="no">{l.n ?? ''}</span>
                <span class="sg">{l.k === ' ' ? '' : l.k === '-' ? '−' : '+'}</span>
                <code
                  >{#each toks[sel][i] as t}{#if t.c}<span class={t.c}>{t.s}</span>{:else}{t.s}{/if}{/each}</code
                >
              </div>
              {#if file.comment && file.comment.after === i}
                <div class="note" style={`--i:${i + 2}`}>
                  <span class="av">Rv</span>
                  <div>
                    <p><b>Revisor</b> {file.comment.text}</p>
                    <p class="fix"><span aria-hidden="true">✓</span> {file.comment.fix}</p>
                  </div>
                </div>
              {/if}
            {/each}
          </div>
        {/key}
      </div>
    </div>
  </div>
</div>

<style>
  .diff {
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: 14px 16px 12px;
    gap: 12px;
  }
  .head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
  }
  h4 {
    margin: 0;
    font-size: 15px;
    font-weight: 500;
    letter-spacing: -0.01em;
  }
  .head p {
    margin: 2px 0 0;
    font-size: 11px;
    color: var(--mut);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .plus {
    color: #7fdcae;
  }
  .minus {
    color: #ff8f73;
    margin-left: 4px;
  }
  .res {
    flex: none;
    font-size: 10.5px;
    color: #9fe3c4;
    padding: 3px 8px;
    border-radius: 999px;
    background: rgb(127 220 174 / 0.08);
    white-space: nowrap;
  }
  .body {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: 148px 1fr;
    gap: 10px;
  }
  .files {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .files button {
    display: grid;
    gap: 1px;
    padding: 7px 9px;
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: var(--ink-2);
    text-align: left;
    transition: background 0.2s;
  }
  .files button:hover {
    background: #171a1f;
  }
  .files button.sel {
    background: #1c2027;
    color: var(--ink);
    box-shadow: inset 2px 0 0 var(--ice);
  }
  .fname {
    font-family: var(--mono);
    font-size: 11px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .fpath {
    font-size: 10px;
    color: var(--mut);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .fstat {
    display: flex;
    align-items: center;
    gap: 2px;
    margin-top: 3px;
    font-family: var(--mono);
    font-size: 10px;
    font-variant-numeric: tabular-nums;
  }
  .bl {
    display: inline-flex;
    gap: 2px;
    margin-left: 6px;
  }
  .bl i {
    width: 6px;
    height: 6px;
    border-radius: 1.5px;
    background: #2a2e34;
  }
  .bl i.a {
    background: #4fbf8a;
  }
  .bl i.d {
    background: #e0684d;
  }
  .cm {
    margin-left: auto;
    font-family: var(--sans);
    font-size: 9.5px;
    color: #ffb08a;
  }

  .pane {
    display: flex;
    flex-direction: column;
    min-height: 0;
    border-radius: 8px;
    background: #0c0e11;
    overflow: hidden;
  }
  .ph {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    padding: 7px 12px;
    border-bottom: 1px solid var(--line);
    font-family: var(--mono);
    font-size: 10.5px;
    color: var(--mut);
    white-space: nowrap;
  }
  .ph > span:first-child {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .ph b {
    font-weight: 400;
    color: var(--ink);
  }
  .code {
    flex: 1;
    min-height: 0;
    overflow: auto;
    scrollbar-width: thin;
    scrollbar-color: #2a2e34 transparent;
    outline: none;
  }
  .lines {
    min-width: max-content;
    padding: 4px 0 10px;
    font-family: var(--mono);
    font-size: 10.5px;
    line-height: 1.7;
  }
  .ln {
    display: grid;
    grid-template-columns: 24px 24px 14px auto;
    padding-right: 14px;
  }
  .no {
    text-align: right;
    padding-right: 6px;
    color: #4a4e55;
    font-variant-numeric: tabular-nums;
    user-select: none;
  }
  .sg {
    text-align: center;
    color: var(--mut);
    user-select: none;
  }
  .ln code {
    font: inherit;
    white-space: pre;
    color: var(--ink-2);
  }
  .ka {
    background: rgb(79 191 138 / 0.1);
  }
  .ka .sg {
    color: #7fdcae;
  }
  .ka .no {
    color: #4f8f70;
  }
  .kd {
    background: rgb(224 104 77 / 0.1);
  }
  .kd .sg {
    color: #ff8f73;
  }
  .kd code {
    color: #c9a59b;
  }
  code :global(.kw) {
    color: #c9b2ff;
  }
  code :global(.str) {
    color: #9fe3c4;
  }
  code :global(.fn) {
    color: var(--ice);
  }
  code :global(.tag) {
    color: #ffb08a;
  }
  code :global(.num) {
    color: #ffd58a;
  }
  .note {
    display: flex;
    gap: 8px;
    position: sticky;
    left: 30px;
    margin: 6px 12px 6px 30px;
    padding: 8px 10px;
    border-radius: 7px;
    background: #171a20;
    box-shadow: inset 2px 0 0 #ffb08a;
    font-family: var(--sans);
    font-size: 11px;
    line-height: 1.4;
    width: min(320px, calc(var(--pw, 400px) - 44px));
    white-space: normal;
  }
  .note p {
    margin: 0;
    color: var(--ink-2);
  }
  .note b {
    font-weight: 500;
    color: var(--ink);
    margin-right: 4px;
  }
  .note .fix {
    margin-top: 4px;
    color: #9fe3c4;
    font-size: 10.5px;
  }
  .av {
    flex: none;
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    border-radius: 5px;
    background: rgb(255 176 138 / 0.15);
    color: #ffb08a;
    font-family: var(--mono);
    font-size: 9.5px;
  }

  .on .ln,
  .on .note {
    animation: rise 0.42s var(--ease-out) both;
    animation-delay: calc(var(--i) * 18ms);
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(4px);
    }
  }

  @container mc (max-width: 560px) {
    .diff {
      padding: 12px 14px 10px;
    }
    .res {
      display: none;
    }
    .body {
      grid-template-columns: 1fr;
      grid-template-rows: auto 1fr;
    }
    .files {
      flex-direction: row;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .files button {
      flex: none;
    }
    .fpath,
    .bl {
      display: none;
    }
    .cm {
      margin-left: 6px;
    }
    .note {
      margin-left: 16px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .on .ln,
    .on .note {
      animation: none;
    }
  }
</style>
