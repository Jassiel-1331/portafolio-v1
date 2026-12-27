<script lang="ts">
  /**
   * Portada real de Runescope (recorte de una captura de la app) con el flujo de datos animado encima,
   * y debajo los cuatro pasos del producto, que se encienden con el avance.
   */
  import landing from '../../../assets/real/runescope-landing.webp';
  import { seg } from './data';

  interface Props {
    t: number;
    onEnter: () => void;
  }
  let { t, onEnter }: Props = $props();

  const steps = ['Importa el repo', 'Lo construye aislado', 'Dibuja el mapa', 'Prueba la carga'];
</script>

<div class="land">
  <div class="shot">
   <div class="pic" style={`--z:${1 + seg(t, 0, 1) * 0.04}`}>
    <img src={landing.src} width={landing.width} height={landing.height} alt="Portada de Runescope: Observa tu sistema como un mapa vivo." loading="lazy" decoding="async" />
    <!-- Paquetes que viajan por las líneas HTTP y JDBC del dibujo original -->
    <span class="pk http" aria-hidden="true"></span>
    <span class="pk jdbc" aria-hidden="true"></span>
    <button class="hot" onclick={onEnter} aria-label="Ingresar con GitHub y abrir el Lab de ejemplo"></button>
   </div>
    <span class="real">Captura real</span>
  </div>
  <ol class="steps">
    {#each steps as s, i}
      <li class:on={seg(t, 0.1 + i * 0.18, 0.2 + i * 0.18) > 0.5}><b>{i + 1}</b>{s}</li>
    {/each}
  </ol>
</div>

<style>
  .land {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: #080e14;
  }
  .shot {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    container-type: size;
    display: grid;
    place-items: center;
  }
  /* El recorte se mantiene en 2:1 para que los paquetes animados caigan sobre las líneas del dibujo. */
  .pic {
    position: relative;
    width: min(100cqw, 200cqh);
    aspect-ratio: 2 / 1;
    transform: scale(var(--z));
    transform-origin: 30% 20%;
    transition: transform 0.4s linear;
  }
  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .pk {
    position: absolute;
    left: var(--a);
    top: 60.2%;
    opacity: 0;
    width: 6px;
    height: 6px;
    margin: -3px 0 0 -3px;
    border-radius: 1px;
    background: #75f2c0;
    box-shadow: 0 0 10px #4fdea7;
    animation: run 1.8s linear infinite;
  }
  .pk.http {
    --a: 57.8%;
    --b: 65.8%;
  }
  .pk.jdbc {
    --a: 75.4%;
    --b: 84%;
    background: #8fd3ff;
    box-shadow: 0 0 10px #3e7bff;
    animation-delay: 0.9s;
  }
  @keyframes run {
    from {
      left: var(--a);
      opacity: 0;
    }
    15%,
    85% {
      opacity: 1;
    }
    to {
      left: var(--b);
      opacity: 0;
    }
  }
  .hot {
    position: absolute;
    left: 4%;
    top: 82%;
    width: 24.5%;
    height: 10%;
    border: 0;
    border-radius: 4px;
    background: transparent;
    cursor: pointer;
  }
  .hot:hover,
  .hot:focus-visible {
    outline: 2px solid #4fdea7;
    outline-offset: 2px;
  }
  .real {
    position: absolute;
    right: 10px;
    bottom: 10px;
    padding: 3px 8px;
    border-radius: 99px;
    background: rgb(8 14 20 / 0.8);
    box-shadow: inset 0 0 0 1px rgb(79 222 167 / 0.35);
    color: #75f2c0;
    font-family: var(--mono);
    font-size: 10px;
  }
  .steps {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 1px;
    margin: 0;
    padding: 0;
    list-style: none;
    background: rgb(120 170 160 / 0.12);
    border-top: 1px solid rgb(120 170 160 / 0.14);
  }
  .steps li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    background: #0b1218;
    color: #6f7f88;
    font-size: 11.5px;
    transition:
      color 0.4s,
      background 0.4s;
  }
  .steps b {
    display: grid;
    place-items: center;
    width: 18px;
    height: 18px;
    flex: none;
    border-radius: 50%;
    box-shadow: inset 0 0 0 1px currentColor;
    font-family: var(--mono);
    font-size: 10px;
    font-weight: 500;
  }
  .steps li.on {
    color: #e6edf0;
    background: #0f1a1f;
  }
  .steps li.on b {
    color: #08110e;
    background: #4fdea7;
    box-shadow: none;
  }
  @container rs (max-width: 560px) {
    .steps {
      flex: 1;
      grid-template-columns: 1fr;
    }
    .steps li {
      gap: 12px;
      padding: 10px 18px;
      font-size: 15px;
    }
    .steps b {
      width: 24px;
      height: 24px;
      font-size: 12px;
    }
    .shot {
      flex: none;
      aspect-ratio: 2 / 1;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pk {
      display: none;
    }
    .pic {
      transition: none;
    }
  }
</style>
