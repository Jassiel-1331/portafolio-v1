<script lang="ts">
  /** Login de vuelta: usuario recordado, contraseña que se escribe y botón Entrar. */
  import Glyph from './Glyph.svelte';
  import Mark from './Mark.svelte';
  import { user } from './data';
  import { span } from './util';

  let { local = 0, onenter }: { local?: number; onenter?: () => void } = $props();
  const dots = $derived(Math.floor(span(local, 0.15, 0.55) * 8));
  const pressed = $derived(local > 0.66 && local < 0.8);
  const tiles = ['clipboard', 'chart', 'users', 'wallet', 'mark', 'doc', 'truck', 'scan', 'cart'];
</script>

<div class="login">
  <header class="hero">
    <div class="grid">
      {#each tiles as t, i}
        <span class="tile" class:center={t === 'mark'} style={`--d:${i * 60}ms`}>
          {#if t === 'mark'}
            <Mark size={22} />
          {:else}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              {#if t === 'clipboard'}<rect x="5" y="4.5" width="14" height="16" rx="2.5" /><path d="m9 13 2 2 4-4" />
              {:else if t === 'chart'}<path d="M5 20V10M12 20V5M19 20v-7" />
              {:else if t === 'users'}<circle cx="9" cy="9" r="3" /><path d="M3.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5" /><path d="M16 6.5a3 3 0 0 1 0 5.5M18 14.8c1.4.7 2.3 2 2.6 4.2" />
              {:else if t === 'wallet'}<rect x="3.5" y="6" width="17" height="13" rx="2.5" /><path d="M16 12.5h2" /><path d="M6 6l9-2.5 1 2.5" />
              {:else if t === 'doc'}<path d="M7 3.5h7l4 4V20H7z" /><path d="M14 3.5V8h4M10 13h5M10 16h5" />
              {:else if t === 'truck'}<path d="M3.5 6.5h10v9h-10zM13.5 10h4l3 3v2.5h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" />
              {:else if t === 'scan'}<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M7 12h10" />
              {:else}<circle cx="9" cy="19" r="1.4" /><circle cx="17" cy="19" r="1.4" /><path d="M3 4h2.5l2.2 10.5h10L20 8H7" />{/if}
            </svg>
          {/if}
        </span>
      {/each}
    </div>
    <p class="brand">Nodo Activos</p>
    <p class="sub">MÓVIL</p>
    <svg class="wave" viewBox="0 0 390 60" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 30 C 90 70 170 -6 260 26 S 360 40 390 18 V60 H0Z" fill="#F1F3F6" />
      <path d="M0 30 C 90 70 170 -6 260 26 S 360 40 390 18" fill="none" stroke="#60A5FA" stroke-width="2" opacity=".7" />
    </svg>
  </header>

  <div class="form">
    <div class="me card">
      <span class="av">{user.initials}<i><Glyph name="scan" size="0.9em" /></i></span>
      <span class="who"><b>Hola de nuevo, {user.name.split(' ')[0]}</b><small>{user.login}</small></span>
      <span class="link">Cambiar</span>
    </div>
    <label class="lab" for="pw-demo">Contraseña</label>
    <div class="input">
      <Glyph name="lock" size="1.7em" />
      <span id="pw-demo" class="pw" class:ph={dots === 0}>
        {#if dots === 0}Ingrese su contraseña{:else}{'•'.repeat(dots)}<span class="caret"></span>{/if}
      </span>
      <Glyph name="eye" size="1.7em" />
    </div>
    <button class="go" class:pressed onclick={onenter}>Entrar <Glyph name="arrow" size="1.5em" /></button>
    <p class="foot">
      <span><i class="ok"></i>Servidor conectado</span>
      <span class="link"><Glyph name="qr" size="1.2em" /> Escanear QR</span>
    </p>
  </div>
</div>

<style>
  .login {
    height: 100%;
    background: #f1f3f6;
    display: flex;
    flex-direction: column;
  }
  .hero {
    position: relative;
    flex: none;
    height: 40%;
    padding: 6.2em 2.4em 0;
    background: radial-gradient(120% 80% at 50% 0%, #1e3a8a, #0b1530 70%);
    color: #fff;
    text-align: center;
    overflow: hidden;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, 5.2em);
    gap: 0.9em;
    justify-content: center;
  }
  .tile {
    display: grid;
    place-items: center;
    height: 5.2em;
    border-radius: 1.4em;
    background: rgb(255 255 255 / 0.08);
    box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.1);
    color: #93c5fd;
    animation: float 4s ease-in-out infinite;
    animation-delay: var(--d);
  }
  .tile svg {
    width: 2.2em;
    height: 2.2em;
  }
  .tile.center {
    background: #fff;
  }
  @keyframes float {
    50% {
      translate: 0 -0.3em;
    }
  }
  .brand {
    margin: 1.4em 0 0;
    font-size: 2.4em;
    font-weight: 700;
    letter-spacing: -0.01em;
  }
  .sub {
    margin: 0.3em 0 0;
    font-size: 1.1em;
    font-weight: 600;
    letter-spacing: 0.4em;
    color: #60a5fa;
  }
  .wave {
    position: absolute;
    left: 0;
    right: 0;
    bottom: -1px;
    width: 100%;
    height: 4em;
  }
  .form {
    padding: 1.2em 2.2em 0;
    display: flex;
    flex-direction: column;
  }
  .card {
    background: #fff;
    border-radius: 2.4em;
    box-shadow: 0 0.3em 1.2em -0.5em rgb(15 23 42 / 0.15);
  }
  .me {
    display: flex;
    align-items: center;
    gap: 1.2em;
    padding: 1.4em 1.6em;
  }
  .av {
    position: relative;
    display: grid;
    place-items: center;
    width: 4.6em;
    height: 4.6em;
    flex: none;
    border-radius: 50%;
    background: linear-gradient(135deg, #dbeafe, #93c5fd);
    color: #1e3a8a;
    font-size: 1.3em;
    font-weight: 700;
  }
  .av i {
    position: absolute;
    right: -0.2em;
    bottom: -0.2em;
    display: grid;
    place-items: center;
    width: 1.7em;
    height: 1.7em;
    border-radius: 50%;
    background: #2563eb;
    color: #fff;
    font-size: 0.8em;
    box-shadow: 0 0 0 0.2em #fff;
  }
  .who {
    display: grid;
    flex: 1;
    min-width: 0;
  }
  .who b {
    font-size: 1.55em;
    color: #0f172a;
  }
  .who small {
    font-size: 1.25em;
    color: #6b7280;
  }
  .link {
    display: inline-flex;
    align-items: center;
    gap: 0.3em;
    color: #2563eb;
    font-size: 1.3em;
    font-weight: 600;
  }
  .lab {
    margin: 2em 0 0.7em 0.4em;
    font-size: 1.35em;
    font-weight: 600;
    color: #0f172a;
  }
  .input {
    display: flex;
    align-items: center;
    gap: 1em;
    height: 5.4em;
    padding: 0 1.6em;
    border-radius: 1.8em;
    background: #fff;
    box-shadow: inset 0 0 0 1px #e2e8f0;
    color: #94a3b8;
  }
  .pw {
    flex: 1;
    font-size: 1.6em;
    letter-spacing: 0.12em;
    color: #0f172a;
  }
  .pw.ph {
    letter-spacing: 0;
    font-size: 1.4em;
    color: #94a3b8;
  }
  .caret {
    display: inline-block;
    width: 0.08em;
    height: 1em;
    margin-left: 0.1em;
    vertical-align: -0.12em;
    background: #2563eb;
    animation: blink 1s steps(1) infinite;
  }
  @keyframes blink {
    50% {
      opacity: 0;
    }
  }
  .go {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.6em;
    height: 5.4em;
    margin-top: 1.8em;
    border: 0;
    border-radius: 1.8em;
    background: #0f172a;
    color: #fff;
    font: 600 1.6em/1 var(--sans);
    font-size: 1.6em;
    height: 3.4em;
    cursor: pointer;
    transition:
      transform 0.2s,
      background 0.2s;
  }
  .go.pressed {
    transform: scale(0.96);
    background: #1e3a8a;
  }
  .foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 2em 0.4em 0;
    font-size: 1.2em;
    color: #6b7280;
  }
  .foot > span {
    display: inline-flex;
    align-items: center;
    gap: 0.5em;
  }
  .foot .link {
    font-size: 1em;
  }
  .ok {
    width: 0.7em;
    height: 0.7em;
    border-radius: 50%;
    background: #22c55e;
    box-shadow: 0 0 0 0.25em rgb(34 197 94 / 0.2);
  }
  @media (prefers-reduced-motion: reduce) {
    .tile,
    .caret {
      animation: none;
    }
  }
</style>
