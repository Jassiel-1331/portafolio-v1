<script lang="ts">
  import { flip } from 'svelte/animate';
  import { crossfade } from 'svelte/transition';
  import { cubicInOut } from 'svelte/easing';
  import { Tween } from 'svelte/motion';
  import ErpIcon from './ErpIcon.svelte';
  import { MOVING_DEAL, STAGES, deals, money0, pct } from './data';

  interface Props {
    local: number;
  }
  let { local }: Props = $props();

  // La oportunidad destacada avanza con el scroll; las demás solo cambian si el usuario las mueve.
  const autoStage = $derived(local < 0.34 ? 1 : local < 0.68 ? 2 : 3);
  let moved = $state<Record<string, number>>({});
  let openId = $state<string | null>(null);
  let touched = $state(false);
  // Mientras nadie toca el tablero, la oportunidad que avanza muestra su contacto y próxima acción.
  const shownId = $derived(touched ? openId : local > 0.12 ? MOVING_DEAL : null);

  const stageOf = (id: string, base: number) => moved[id] ?? (id === MOVING_DEAL ? autoStage : base);
  const placed = $derived(deals.map((d) => ({ ...d, stage: stageOf(d.id, d.stage) })));
  const columns = $derived(STAGES.map((s, i) => ({ ...s, items: placed.filter((d) => d.stage === i) })));

  const weightedTarget = $derived(placed.reduce((s, d) => s + d.amount * STAGES[d.stage].prob, 0));
  const openPipe = $derived(placed.filter((d) => d.stage < 3).reduce((s, d) => s + d.amount, 0));
  const weighted = Tween.of(() => weightedTarget, { duration: 700, easing: cubicInOut });

  const [send, receive] = crossfade({
    duration: 650,
    easing: cubicInOut,
    fallback: () => ({ duration: 300, css: (t) => `opacity:${t}` }),
  });

  function advance(id: string, stage: number) {
    touched = true;
    if (stage >= STAGES.length - 1) return;
    moved[id] = stage + 1;
  }
  const initials = (n: string) =>
    n
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2);
</script>

<div class="pipe">
  <header class="head">
    <div>
      <h4>Oportunidades</h4>
      <p class="sub">Pipeline de ventas · diciembre</p>
    </div>
    <dl class="stats">
      <div>
        <dt>Pipeline abierto</dt>
        <dd class="num">{money0.format(openPipe)}</dd>
      </div>
      <div class="hl">
        <dt>Total ponderado</dt>
        <dd class="num">{money0.format(weighted.current)}</dd>
      </div>
    </dl>
  </header>

  <div class="board">
    {#each columns as col, ci}
      <section class="col" data-stage={ci} aria-label={`${col.name}, ${col.items.length} oportunidades`}>
        <div class="c-head">
          <span class="c-name">{col.name}</span>
          <span class="c-prob num">{pct.format(col.prob)}</span>
        </div>
        <p class="c-sum num">
          {money0.format(col.items.reduce((s, d) => s + d.amount, 0))}<span>&nbsp;· {col.items.length}</span>
        </p>
        <div class="cards">
          {#each col.items as d (d.id)}
            <article
              class="deal"
              class:open={shownId === d.id}
              class:auto={!touched}
              class:star={d.id === MOVING_DEAL}
              animate:flip={{ duration: 500, easing: cubicInOut }}
              in:receive={{ key: d.id }}
              out:send={{ key: d.id }}
            >
              <button
                class="d-main"
                aria-expanded={shownId === d.id}
                onclick={() => {
                  touched = true;
                  openId = shownId === d.id ? null : d.id;
                }}
              >
                <span class="d-client">{d.client}</span>
                <span class="d-row">
                  <b class="num">{money0.format(d.amount)}</b>
                  <span class="avatar" aria-hidden="true">{initials(d.contact)}</span>
                </span>
              </button>
              <div class="more">
                <div class="more-in">
                  <p class="m-contact">
                    <ErpIcon name="user" size={12} />
                    <span>{d.contact}<span class="role">&nbsp;· {d.role}</span></span>
                  </p>
                  <p class="m-next">
                    <ErpIcon name="clock" size={12} />
                    <span>{d.next} · <em>{d.when}</em></span>
                  </p>
                  {#if d.stage < 3}
                    <button class="adv" onclick={() => advance(d.id, d.stage)}>
                      Mover a {STAGES[d.stage + 1].name}
                      <ErpIcon name="arrow" size={12} />
                    </button>
                  {:else}
                    <p class="won"><ErpIcon name="check" size={12} /> Cliente ganado</p>
                  {/if}
                </div>
              </div>
            </article>
          {/each}
        </div>
      </section>
    {/each}
  </div>
</div>

<style>
  .pipe {
    height: 100%;
    display: flex;
    flex-direction: column;
    padding: 16px 18px 12px;
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 12px;
    margin-bottom: 14px;
  }
  h4 {
    margin: 0;
    font-size: 17px;
    font-weight: 500;
    letter-spacing: -0.01em;
  }
  .sub {
    margin: 2px 0 0;
    font-size: 12px;
    color: var(--mut);
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  .stats {
    display: flex;
    gap: 22px;
    margin: 0;
  }
  .stats div {
    text-align: right;
  }
  dt {
    font-family: var(--mono);
    font-size: 10.5px;
    color: #6d7075;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  dd {
    margin: 2px 0 0;
    font-size: 15px;
    color: var(--ink-2);
  }
  .hl dd {
    font-size: 22px;
    font-weight: 500;
    color: var(--ink);
    letter-spacing: -0.02em;
  }

  .board {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
  }
  .col {
    --c: #6d7075;
    display: flex;
    flex-direction: column;
    min-height: 0;
    padding: 10px 8px 8px;
    border-radius: 10px;
    background: linear-gradient(#14171b, #111317 60%);
    box-shadow: inset 0 2px 0 -1px var(--c);
  }
  .col[data-stage='1'] {
    --c: #e9c46a;
  }
  .col[data-stage='2'] {
    --c: var(--ice);
  }
  .col[data-stage='3'] {
    --c: #7ee2a8;
  }
  .c-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 0 4px;
  }
  .c-name {
    font-size: 12.5px;
    font-weight: 500;
  }
  .c-prob {
    font-family: var(--mono);
    font-size: 10.5px;
    color: var(--c);
  }
  .c-sum {
    margin: 2px 4px 10px;
    font-size: 11.5px;
    color: var(--mut);
  }
  .c-sum span {
    color: #6d7075;
  }
  .cards {
    display: flex;
    flex-direction: column;
    gap: 6px;
    overflow-y: auto;
    scrollbar-width: none;
  }
  .deal {
    border-radius: 8px;
    background: #1b1f25;
    transition:
      background 0.25s,
      box-shadow 0.4s;
  }
  .deal:hover,
  .deal.open,
  .deal:focus-within {
    background: #20252c;
  }
  .deal.star {
    box-shadow: 0 0 0 1px rgb(143 211 255 / 0.35);
  }
  .d-main {
    display: grid;
    gap: 6px;
    width: 100%;
    padding: 9px 10px;
    border: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .d-client {
    font-size: 12.5px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .d-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .d-row b {
    font-size: 12px;
    font-weight: 450;
    color: var(--ink-2);
  }
  .avatar {
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #2a3038;
    font-size: 9px;
    font-weight: 600;
    color: var(--ink-2);
  }
  .star .avatar {
    background: rgb(143 211 255 / 0.2);
    color: var(--ice);
  }
  .more {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 0.35s var(--ease-out);
  }
  .more-in {
    overflow: hidden;
    padding: 0 10px;
    font-size: 11px;
    color: var(--mut);
  }
  .deal:hover .more,
  .deal.open .more,
  .deal:focus-within .more {
    grid-template-rows: 1fr;
  }
  .more p {
    display: grid;
    grid-template-columns: 12px minmax(0, 1fr);
    align-items: start;
    gap: 6px;
    margin: 0 0 5px;
    line-height: 1.35;
  }
  .more p :global(svg) {
    margin-top: 1px;
  }
  .m-contact {
    padding-top: 7px;
    border-top: 1px solid var(--line);
  }
  .m-next em {
    font-style: normal;
    color: var(--ink-2);
  }
  .adv {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin: 2px 0 10px;
    padding: 5px 9px;
    border: 0;
    border-radius: 6px;
    background: rgb(143 211 255 / 0.12);
    color: var(--ice);
    font: inherit;
    font-size: 11px;
    cursor: pointer;
  }
  .adv:hover {
    background: rgb(143 211 255 / 0.2);
  }
  .won {
    color: #7ee2a8;
    padding-bottom: 6px;
  }
  button:focus-visible {
    outline: 2px solid var(--ice-2);
    outline-offset: 2px;
  }

  @container erp (max-width: 760px) {
    .board {
      gap: 6px;
    }
    .col {
      padding: 8px 5px 6px;
    }
    .c-head {
      flex-wrap: wrap;
      column-gap: 4px;
    }
    .c-name {
      font-size: 12px;
    }
    .role {
      display: none;
    }
    .adv {
      padding: 5px 7px;
    }
    .stats {
      gap: 14px;
    }
  }
  @container erp (max-width: 560px) {
    .pipe {
      padding: 12px;
    }
    .head {
      flex-direction: column;
      align-items: stretch;
      gap: 8px;
      margin-bottom: 10px;
    }
    .stats {
      justify-content: space-between;
    }
    .stats div {
      text-align: left;
    }
    .stats .hl {
      text-align: right;
    }
    .hl dd {
      font-size: 19px;
    }
    .board {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      grid-template-rows: repeat(2, minmax(0, 1fr));
      gap: 6px;
    }
    .deal.auto .more {
      grid-template-rows: 0fr;
    }
    .c-sum {
      margin-bottom: 6px;
    }
    .d-main {
      padding: 7px 8px;
      gap: 3px;
    }
    .avatar {
      width: 18px;
      height: 18px;
    }
  }
</style>
