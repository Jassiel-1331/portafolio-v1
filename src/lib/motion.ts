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
const raf = (t: number) => lenis?.raf(t * 1000);

/**
 * Lenis vive lo que dura una página: se crea al cargarla y se destruye antes del cambio de página.
 * Así nunca arrastra la posición de la página anterior ni pelea con el salto al nuevo destino.
 */
function smooth() {
  if (lenis || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
}
function stopSmooth() {
  if (!lenis) return;
  gsap.ticker.remove(raf);
  lenis.destroy();
  lenis = null;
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
  gsap.utils.toArray<HTMLElement>('[data-reveal]:not([data-shown])').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 16, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        ease: 'power2.out',
        delay: Number(el.dataset.delay ?? 0),
        // Al terminar no deja estilos sueltos en el DOM; data-shown mantiene el elemento visible.
        onStart: () => el.setAttribute('data-shown', ''),
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      },
    );
  });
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

/**
 * Enlaces a una sección de la misma página (#inicio, /#servicios estando en el inicio, etc.):
 * se resuelven aquí, con un desplazamiento suave hasta la sección, en lugar de pasar por el
 * cambio de página de Astro, que con el scroll suave dejaba el desplazamiento a medias.
 */
const HEADER = 72;
window.addEventListener(
  'click',
  (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!a || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();
    const top = target.id === 'inicio' ? 0 : target.getBoundingClientRect().top + scrollY - HEADER;
    if (lenis) lenis.scrollTo(top, { duration: 1.1 });
    else window.scrollTo({ top, behavior: reducedMotion() ? 'auto' : 'smooth' });
    history.replaceState(history.state, '', url.hash === '#inicio' ? url.pathname : url.hash);
  },
  { capture: true },
);

/**
 * Lo que ya está en pantalla al llegar a una página se muestra tal cual, sin esperar al fundido:
 * así la transición entre páginas enseña el contenido final y no un hueco que luego se rellena.
 */
function showVisible() {
  const h = innerHeight;
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < h * 0.92 && r.bottom > 0) el.setAttribute('data-shown', '');
  });
}

/**
 * El nombre del proyecto viaja entre la lista y su página. Solo se nombra el proyecto implicado:
 * el que se abre, o al volver, aquel de cuya página se viene.
 */
const caseSlug = (url: URL) => url.pathname.match(/\/(?:trabajo|work)\/([^/]+)/)?.[1];
let fromCase: string | undefined;
const nameTitle = (slug?: string) => {
  // Solo un enlace lleva el nombre a la vez: los de visitas anteriores se limpian.
  document.querySelectorAll<HTMLElement>('#proyectos a.open').forEach((a) => (a.style.viewTransitionName = ''));
  if (!slug) return;
  const a = document.querySelector<HTMLElement>(`#proyectos a.open[data-slug="${slug}"]`);
  if (a) a.style.viewTransitionName = `titulo-${slug}`;
};

// Al hacer clic en un enlace: se congela el scroll suave para que la página no se mueva durante la salida.
document.addEventListener('astro:before-preparation', (e) => {
  lenis?.stop();
  const ev = e as Event & { from: URL; to: URL };
  fromCase = caseSlug(ev.from);
  nameTitle(caseSlug(ev.to));
});

document.addEventListener('astro:before-swap', () => {
  cleanups.forEach((fn) => fn());
  cleanups = [];
  ctx?.revert();
  ctx = null;
  ScrollTrigger.getAll().forEach((t) => t.kill());
  stopSmooth();
});

// Astro ya colocó la página nueva (arriba, en el ancla o donde estaba al volver atrás).
document.addEventListener('astro:after-swap', () => {
  showVisible();
  nameTitle(fromCase);
});

/**
 * Arranque de cada página. En la primera carga se hace en cuanto el HTML y los scripts están listos
 * (DOMContentLoaded), sin esperar a que bajen todas las imágenes: el evento astro:page-load de esa
 * primera carga llega con `load`, a veces segundos después, y mientras tanto la red del fondo no se
 * dibujaba y el inicio se mostraba, se ocultaba y volvía a entrar. En las navegaciones siguientes
 * se arranca con astro:page-load, como siempre.
 */
let booted = false;
function boot() {
  booted = true;
  document.documentElement.classList.toggle('motion', !reducedMotion());
  showVisible();
  smooth();
  ctx = gsap.context(() => {
    reveals();
    setups.forEach((fn) => {
      const done = fn();
      if (typeof done === 'function') cleanups.push(done);
    });
  });
  // Los mockups se hidratan como islas: esperamos un momento para que escuchen el evento.
  const t = window.setTimeout(() => cleanups.push(mockups()), 300);
  cleanups.push(() => window.clearTimeout(t));
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

document.addEventListener('astro:after-swap', () => {
  booted = false;
});
document.addEventListener('astro:page-load', () => {
  if (!booted) boot();
});
// Mientras se ejecutan los scripts de la página el estado ya es "interactive", pero aún faltan los
// de otros componentes por registrar su código: DOMContentLoaded llega justo después de todos.
// Si ya pasó, astro:page-load (con `load`) hace el arranque.
document.addEventListener('DOMContentLoaded', () => booted || boot(), { once: true });
// Las imágenes que llegan tarde cambian alturas: se recalculan los disparadores del scroll.
addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
