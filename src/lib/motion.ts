/**
 * Motor de movimiento del sitio.
 *
 * - Lenis da el scroll suave y alimenta a ScrollTrigger.
 * - Cada página registra sus animaciones con `onPage`, y se limpian solas al navegar.
 * - Las transiciones entre páginas usan el ClientRouter de Astro: una cortina en escalera
 *   tapa la pantalla antes de cargar la nueva página y se retira cuando ya está montada.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis: Lenis | null = null;
let ctx: gsap.Context | null = null;
type Cleanup = void | (() => void);
const setups: Array<() => Cleanup> = [];
let cleanups: Array<() => void> = [];

export const getLenis = () => lenis;

/** Registra animaciones de una página. Se ejecutan en cada carga y se revierten al salir. */
export function onPage(setup: () => Cleanup) {
  setups.push(setup);
}

function startLenis() {
  if (reducedMotion()) return;
  lenis = new Lenis({ lerp: 0.09, anchors: { offset: -72 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
}

function raf(time: number) {
  lenis?.raf(time * 1000);
}

function stopLenis() {
  gsap.ticker.remove(raf);
  lenis?.destroy();
  lenis = null;
}

/* ---------- utilidades reutilizables ---------- */

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789[]·/';

/** Texto que se "descifra" letra por letra hasta quedar en su valor final. */
export function decode(el: HTMLElement) {
  const final = el.dataset.decode ?? el.textContent ?? '';
  if (reducedMotion()) {
    el.textContent = final;
    return;
  }
  let frame = 0;
  const total = final.length * 2;
  const id = window.setInterval(() => {
    el.textContent = final
      .split('')
      .map((c, i) => (c === ' ' || i < frame / 2 ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
      .join('');
    if (++frame > total) {
      window.clearInterval(id);
      el.textContent = final;
    }
  }, 28);
}

/** Animaciones comunes por atributo, para no repetir código en cada sección. */
function commonReveals() {
  gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 48, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 1.1,
        ease: 'expo.out',
        delay: Number(el.dataset.delay ?? 0),
        scrollTrigger: { trigger: el, start: 'top 88%' },
      },
    );
  });
  gsap.utils.toArray<HTMLElement>('[data-decode]').forEach((el) => {
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => decode(el) });
  });
}

/** Botones magnéticos: se inclinan hacia el puntero y vuelven con un rebote suave. */
function magnetic() {
  if (!matchMedia('(pointer: fine)').matches) return;
  gsap.utils.toArray<HTMLElement>('.btn').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.3);
      y((e.clientY - r.top - r.height / 2) * 0.4);
    });
    el.addEventListener('pointerleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    });
  });
}

/** Cursor propio: un punto que sigue al puntero y muestra una etiqueta sobre las zonas con data-cursor. */
function initCursor() {
  const el = document.getElementById('cursor');
  if (!el || !matchMedia('(pointer: fine)').matches || reducedMotion()) return;
  const label = el.querySelector<HTMLElement>('.lbl')!;
  const x = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
  const y = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });
  let current: string | null = null;
  window.addEventListener('pointermove', (e) => {
    el.classList.add('on');
    x(e.clientX);
    y(e.clientY);
    const zone = (e.target as Element | null)?.closest<HTMLElement>('[data-cursor]');
    const text = zone?.dataset.cursor ?? null;
    if (text !== current) {
      current = text;
      if (text) label.textContent = text;
      el.classList.toggle('big', !!text);
    }
    el.classList.toggle('link', !text && !!(e.target as Element | null)?.closest('a, button'));
  });
  document.addEventListener('pointerleave', () => el.classList.remove('on'));
  document.addEventListener('astro:before-swap', () => {
    current = null;
    el.classList.remove('big', 'link');
  });
}
initCursor();

/* ---------- transición entre páginas ---------- */

function wipe() {
  const cols = gsap.utils.toArray<HTMLElement>('#wipe .col');
  const mark = document.querySelector('#wipe .mark');
  return { cols, mark };
}

function cover(): Promise<void> {
  const { cols, mark } = wipe();
  return new Promise((resolve) => {
    gsap
      .timeline({ onComplete: resolve })
      .set('#wipe', { visibility: 'visible' })
      .set(cols, { transformOrigin: '50% 100%' })
      .to(cols, { scaleY: 1, duration: 0.55, ease: 'power3.inOut', stagger: 0.045 })
      .to(mark, { opacity: 1, duration: 0.25 }, '-=0.2');
  });
}

function uncover() {
  const { cols, mark } = wipe();
  gsap
    .timeline()
    .to(mark, { opacity: 0, duration: 0.25, delay: 0.15 })
    .set(cols, { transformOrigin: '50% 0%' })
    .to(cols, { scaleY: 0, duration: 0.6, ease: 'power3.inOut', stagger: { each: 0.045, from: 'end' } })
    .set('#wipe', { visibility: 'hidden' });
}

let navigating = false;

document.addEventListener('astro:before-preparation', (event) => {
  if (reducedMotion()) return;
  const original = event.loader;
  event.loader = async () => {
    navigating = true;
    lenis?.stop();
    await Promise.all([cover(), original()]);
  };
});

document.addEventListener('astro:before-swap', () => {
  cleanups.forEach((fn) => fn());
  cleanups = [];
  ctx?.revert();
  ctx = null;
  ScrollTrigger.getAll().forEach((t) => t.kill());
  stopLenis();
});

document.addEventListener('astro:page-load', () => {
  document.documentElement.classList.toggle('motion', !reducedMotion());
  window.scrollTo(0, 0);
  startLenis();
  ctx = gsap.context(() => {
    commonReveals();
    magnetic();
    setups.forEach((fn) => {
      const done = fn();
      if (typeof done === 'function') cleanups.push(done);
    });
  });
  requestAnimationFrame(() => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  if (navigating) {
    navigating = false;
    uncover();
  }
});
