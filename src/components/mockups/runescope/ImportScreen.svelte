<script lang="ts">
  import Icon from './Icon.svelte';
  import { services, REPO } from './data';
  import { span } from '../../../lib/progress.svelte';

  interface Props {
    /** Avance local de la pantalla (0..1). */
    t: number;
    onImport: () => void;
  }
  let { t, onImport }: Props = $props();

  const typed = $derived(REPO.slice(0, Math.round(span(t, 0.04, 0.42) * REPO.length)));
  const typing = $derived(t > 0.02 && t < 0.46);
  const pressed = $derived(t >= 0.46 && t < 0.54);
  const scanning = $derived(t >= 0.5 && t < 0.6);
  const found = $derived(services.filter((_, i) => t >= 0.6 + i * 0.06).length);
  const done = $derived(found === services.length);
</script>

<div class="ic">
<div class="imp">
  <header>
    <h3>Importar repositorio</h3>
    <p>Runescope lo construye, lo levanta aislado y dibuja cómo se comunican sus partes, sin tocar su código.</p>
  </header>

  <div class="field" class:focus={typing}>
    <span class="gh"><Icon name="github" /></span>
    <span class="val">
      {#if typed}{typed}{:else}<span class="ph">github.com/organización/repositorio</span>{/if}<span
        class="caret"
        class:on={typing}
      ></span>
    </span>
    <button class="go" class:pressed class:busy={scanning} onclick={onImport}>
      {#if scanning}<span class="spin" aria-hidden="true"></span>Analizando{:else}Importar{/if}
    </button>
  </div>
  <p class="app-note"><Icon name="lock" size={12} /><span>Acceso mediante la GitHub App · organización <b>acme</b></span></p>

  <div class="found">
    <div class="found-h">
      <span>Servicios detectados</span>
      <span class="count">{found} / {services.length}</span>
    </div>
    <ul>
      {#each services as s, i}
        <li class:in={i < found}>
          <span class="tag">{s.id}</span>
          <span class="tech">{s.tech}</span>
          <span class="role">{s.role}</span>
          <span class="ok"><Icon name="check" size={13} /></span>
        </li>
      {/each}
    </ul>
  </div>

  <footer class:in={done}>
    <span class="hint">Cada servicio irá en su propio contenedor, dentro de una red solo para este Lab.</span>
    <button class="cta" onclick={onImport} tabindex={done ? 0 : -1}>Construir Lab <Icon name="chev" size={13} /></button>
  </footer>
</div>
</div>

<style>
  .ic {
    height: 100%;
    container-type: size;
  }
  .imp {
    height: 100%;
    max-width: 680px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 20px clamp(16px, 3vw, 28px);
  }
  header h3 {
    margin: 0;
    font-size: 17px;
    font-weight: 500;
    letter-spacing: -0.01em;
  }
  header p {
    margin: 4px 0 0;
    font-size: 12.5px;
    line-height: 1.45;
    color: var(--mut);
    max-width: 46ch;
  }
  .field {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 42px;
    padding: 0 5px 0 12px;
    border-radius: 9px;
    background: #181b20;
    box-shadow: inset 0 0 0 1px rgb(236 235 230 / 0.08);
    transition: box-shadow 0.3s;
  }
  .field.focus {
    box-shadow:
      inset 0 0 0 1px rgb(143 211 255 / 0.55),
      0 0 0 4px rgb(143 211 255 / 0.08);
  }
  .gh {
    color: var(--mut);
    display: flex;
  }
  .val {
    flex: 1;
    min-width: 0;
    font-family: var(--mono);
    font-size: 12.5px;
    color: var(--ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .ph {
    color: rgb(154 156 159 / 0.55);
  }
  .caret {
    display: inline-block;
    width: 1.5px;
    height: 14px;
    margin-left: 1px;
    vertical-align: -2px;
    background: var(--ice);
    opacity: 0;
  }
  .caret.on {
    animation: blink 1s steps(1) infinite;
  }
  @keyframes blink {
    0%,
    49% {
      opacity: 1;
    }
    50%,
    100% {
      opacity: 0;
    }
  }
  .go {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    height: 32px;
    padding: 0 14px;
    border: 0;
    border-radius: 6px;
    background: var(--ink);
    color: #0b0c0e;
    font: 500 12.5px var(--sans);
    cursor: pointer;
    transition:
      transform 0.15s,
      background 0.2s;
  }
  .go:hover {
    background: #fff;
  }
  .go.pressed {
    transform: scale(0.94);
    background: #d6d5d0;
  }
  .go.busy {
    background: #2a2e34;
    color: var(--ink);
  }
  .spin {
    width: 11px;
    height: 11px;
    border-radius: 50%;
    border: 1.5px solid rgb(236 235 230 / 0.25);
    border-top-color: var(--ice);
    animation: spin 0.7s linear infinite;
  }
  @keyframes spin {
    to {
      rotate: 1turn;
    }
  }
  .app-note {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: -4px 0 0;
    font-family: var(--mono);
    font-size: 10.5px;
    color: var(--mut);
  }
  .app-note b {
    font-weight: 400;
    color: var(--ink-2);
  }

  .found {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    margin-top: 4px;
  }
  .found-h {
    display: flex;
    justify-content: space-between;
    padding: 0 2px 8px;
    font-family: var(--mono);
    font-size: 10.5px;
    color: var(--mut);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .count {
    font-variant-numeric: tabular-nums;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 2px;
  }
  li {
    display: grid;
    grid-template-columns: 62px minmax(0, 1fr) auto 18px;
    align-items: center;
    gap: 10px;
    height: 34px;
    padding: 0 10px;
    border-radius: 7px;
    font-size: 13px;
    opacity: 0;
    transform: translateY(6px);
    transition:
      opacity 0.35s,
      transform 0.5s var(--ease-out),
      background 0.2s;
  }
  li.in {
    opacity: 1;
    transform: none;
  }
  li:hover {
    background: rgb(236 235 230 / 0.04);
  }
  .tag {
    justify-self: start;
    padding: 2px 7px;
    border-radius: 4px;
    background: rgb(143 211 255 / 0.08);
    color: var(--ice);
    font-family: var(--mono);
    font-size: 10.5px;
  }
  .tech {
    color: var(--ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .role {
    color: var(--mut);
    font-size: 12px;
    white-space: nowrap;
  }
  .ok {
    display: flex;
    color: #7ee0a8;
  }

  footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding-top: 10px;
    border-top: 1px solid var(--line);
    opacity: 0;
    transform: translateY(6px);
    transition:
      opacity 0.4s,
      transform 0.5s var(--ease-out);
  }
  footer.in {
    opacity: 1;
    transform: none;
  }
  .hint {
    font-size: 11.5px;
    color: var(--mut);
    line-height: 1.4;
  }
  .cta {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 30px;
    padding: 0 10px 0 12px;
    border: 0;
    border-radius: 6px;
    background: rgb(143 211 255 / 0.12);
    color: var(--ice);
    font: 500 12.5px var(--sans);
    cursor: pointer;
    transition: background 0.2s;
  }
  .cta:hover {
    background: rgb(143 211 255 / 0.2);
  }
  button:focus-visible {
    outline: 2px solid var(--ice);
    outline-offset: 2px;
  }

  @container (max-height: 400px) {
    header p,
    .hint {
      display: none;
    }
    li {
      height: 29px;
    }
    footer {
      justify-content: flex-end;
    }
  }
  @container (max-width: 420px) {
    .role {
      display: none;
    }
    li {
      grid-template-columns: 58px minmax(0, 1fr) 18px;
    }
    .hint {
      display: none;
    }
    footer {
      justify-content: flex-end;
    }
  }
</style>