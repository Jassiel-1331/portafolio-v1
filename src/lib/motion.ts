/**
 * Movimiento del sitio.
 *
 * - Scroll suavizado con Lenis, sincronizado con ScrollTrigger (sin Lenis con movimiento reducido).
 * - Las secciones aparecen con un fundido corto al entrar en pantalla.
 * - Cada página registra su código con `onPage`; se limpia solo al navegar (ClientRouter de Astro).
 * - Los mockups avanzan solos y despacio cuando se ven, se pausan con el mouse encima
 *   y dejan de avanzar en cuanto el usuario hace clic en ellos.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
function smooth() {
  if (lenis || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: { offset: -72 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

export { gsap, ScrollTrigger };

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

type Cleanup = void | (() => void);
const setups: Array<() => Cleanup> = [];
let cleanups: Array<() => void> = [];
let ctx: gsap.Context | null = null;

/** Registra código de una página. Se ejecuta en cada carga y se revierte al salir. */
export function onPage(setup: () => Cleanup) {
  setups.push(setup);
}

/** Aparición leve: fundido y 16 px de desplazamiento, una sola vez. */
function reveals() {
  if (reducedMotion()) return;
  gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 16, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        ease: 'power2.out',
        delay: Number(el.dataset.delay ?? 0),
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      },
    );
  });
}

/**
 * Ritmo de color: cada sección declara su tono con `data-tone` y el fondo de la página
 * se funde hacia él a medida que la sección sube por la pantalla.
 */
function tones() {
  const secs = gsap.utils.toArray<HTMLElement>('[data-tone]');
  if (!secs.length) return () => {};
  const cols = secs.map((s) => s.dataset.tone!);
  const update = () => {
    const vh = innerHeight;
    let color = cols[0];
    for (let i = 1; i < secs.length; i++) {
      const top = secs[i].getBoundingClientRect().top;
      const f = gsap.utils.clamp(0, 1, (vh * 0.85 - top) / (vh * 0.6));
      if (f <= 0) break;
      color = gsap.utils.interpolate(color, cols[i], f);
    }
    document.body.style.backgroundColor = color;
  };
  const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: update, onRefresh: update });
  update();
  return () => {
    st.kill();
    document.body.style.backgroundColor = '';
  };
}

/** Mockups en autoplay lento: [data-mockup="<id>"] publica `panel:progress` para su componente. */
function mockups() {
  const send = (id: string, p: number) =>
    window.dispatchEvent(new CustomEvent('panel:progress', { detail: { id, p } }));

  const found = gsap.utils.toArray<HTMLElement>('[data-mockup]');
  if (reducedMotion()) {
    // Los componentes ya arrancan completos con movimiento reducido.
    return () => {};
  }
  const off: Array<() => void> = [];
  found.forEach((el) => {
    const id = el.dataset.mockup!;
    const secs = Number(el.dataset.duration ?? 16);
    const state = { p: 0 };
    const tween = gsap.to(state, {
      p: 1,
      duration: secs,
      ease: 'none',
      paused: true,
      onUpdate: () => send(id, Math.round(state.p * 1000) / 1000),
    });
    let stopped = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (stopped) return;
        if (e.isIntersecting) tween.play();
        else tween.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    const enter = (e: PointerEvent) => e.pointerType === 'mouse' && tween.pause();
    const leave = (e: PointerEvent) => e.pointerType === 'mouse' && !stopped && tween.play();
    const take = () => {
      stopped = true;
      tween.pause();
    };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('pointerdown', take);
    off.push(() => {
      io.disconnect();
      tween.kill();
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('pointerdown', take);
    });
  });
  return () => off.forEach((fn) => fn());
}

document.addEventListener('astro:before-swap', () => {
  cleanups.forEach((fn) => fn());
  cleanups = [];
  ctx?.revert();
  ctx = null;
  ScrollTrigger.getAll().forEach((t) => t.kill());
  lenis?.scrollTo(0, { immediate: true });
});

document.addEventListener('astro:page-load', () => {
  document.documentElement.classList.toggle('motion', !reducedMotion());
  smooth();
  lenis?.resize();
  ctx = gsap.context(() => {
    reveals();
    setups.forEach((fn) => {
      const done = fn();
      if (typeof done === 'function') cleanups.push(done);
    });
  });
  cleanups.push(tones());
  // Los mockups se hidratan como islas: esperamos un momento para que escuchen el evento.
  const t = window.setTimeout(() => cleanups.push(mockups()), 300);
  cleanups.push(() => window.clearTimeout(t));
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
});
