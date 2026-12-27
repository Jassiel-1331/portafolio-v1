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
import { frentes } from './columnas';
import './cortina';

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

/** Dónde se montan las escenas fijas con scroll. Fuera de aquí la página va seguida (mismo corte que en el CSS). */
export const ESCENA = '(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)';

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

/**
 * Secciones del inicio (.seccion): se numeran para que cada una tape a la anterior, se calcula dónde
 * se queda quieta cada una (al ver su final) y la cabecera toma el color de la que tiene debajo.
 */
function secciones() {
  const lista = gsap.utils.toArray<HTMLElement>('.seccion');
  if (!lista.length) return () => {};
  const medir = () =>
    lista.forEach((s) => {
      const fijo = s.querySelector<HTMLElement>(':scope > .fijo');
      if (fijo) s.style.setProperty('--tope', `${Math.min(0, innerHeight - fijo.offsetHeight)}px`);
    });
  lista.forEach((s, i) => s.style.setProperty('--z', String(i)));
  medir();
  ScrollTrigger.addEventListener('refreshInit', medir);

  const FONDOS = ['f-celeste', 'f-vino', 'f-bermellon', 'f-claro'];
  const fondo = (el: HTMLElement) => FONDOS.find((f) => el.classList.contains(f))!;
  const poner = (el: HTMLElement, f: string) => {
    if (el.classList.contains(f)) return;
    el.classList.remove(...FONDOS);
    el.classList.add(f);
  };
  // Cada elemento de la cabecera cambia de tinta cuando la columna de puntos que tiene debajo lo alcanza.
  const vestir = () => {
    cuadro = 0;
    const cab = document.getElementById('cabecera');
    if (!cab) return;
    cab.classList.toggle('bajo', scrollY > innerHeight * 0.2);
    const y = 30;
    const debajo = (x?: number) => {
      let f = lista[0];
      for (const s of lista) {
        const tope = (x !== undefined && frentes.get(s)?.(x)) || s.getBoundingClientRect().top;
        if (tope <= y) f = s;
      }
      return fondo(f);
    };
    poner(cab, debajo());
    const escena = matchMedia(ESCENA).matches;
    cab.querySelectorAll<HTMLElement>('[data-tinta]').forEach((el) => {
      const r = el.getBoundingClientRect();
      poner(el, escena ? debajo(r.left + r.width / 2) : debajo());
    });
  };
  let cuadro = 0;
  const pedir = () => (cuadro ||= requestAnimationFrame(vestir));
  // Las demos se cargan al acercarse y pueden cambiar el alto de la página: se recalculan las escenas.
  let alto = document.body.offsetHeight;
  let espera = 0;
  const ro = new ResizeObserver(() => {
    if (document.body.offsetHeight === alto) return;
    alto = document.body.offsetHeight;
    clearTimeout(espera);
    espera = window.setTimeout(() => ScrollTrigger.refresh(), 200);
  });
  ro.observe(document.body);
  gsap.delayedCall(0, vestir);
  addEventListener('scroll', pedir, { passive: true });
  ScrollTrigger.addEventListener('refresh', pedir);
  return () => {
    cancelAnimationFrame(cuadro);
    clearTimeout(espera);
    ro.disconnect();
    ScrollTrigger.removeEventListener('refreshInit', medir);
    ScrollTrigger.removeEventListener('refresh', pedir);
    removeEventListener('scroll', pedir);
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

/**
 * Enlaces a una sección de la misma página (#inicio, /#servicios estando en el inicio, etc.):
 * se resuelven aquí, con un desplazamiento suave hasta la sección, en lugar de pasar por el
 * cambio de página de Astro, que con el scroll suave dejaba el desplazamiento a medias.
 */
const HEADER = 72;
/** Dónde parar para ver un ancla. Las escenas con `data-llegada` paran cuando su animación ya terminó. */
function llegada(target: HTMLElement) {
  if (target.id === 'inicio') return 0;
  const top = target.getBoundingClientRect().top + scrollY;
  if (!target.classList.contains('seccion')) return top - HEADER;
  return top + (matchMedia(ESCENA).matches ? Number(target.dataset.llegada ?? 0) * innerHeight : 0);
}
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
    const top = llegada(target);
    if (lenis) lenis.scrollTo(top, { duration: 1.6 });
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

// Al hacer clic en un enlace: se congela el scroll suave para que la página no se mueva durante la salida.
document.addEventListener('astro:before-preparation', () => lenis?.stop());

document.addEventListener('astro:before-swap', () => {
  cleanups.forEach((fn) => fn());
  cleanups = [];
  ctx?.revert();
  ctx = null;
  ScrollTrigger.getAll().forEach((t) => t.kill());
  stopSmooth();
});

// Astro ya colocó la página nueva (arriba, en el ancla o donde estaba al volver atrás).
document.addEventListener('astro:after-swap', showVisible);

/**
 * Arranque de cada página. En la primera carga se hace en cuanto el HTML y los scripts están listos
 * (DOMContentLoaded), sin esperar a que bajen todas las imágenes: el evento astro:page-load de esa
 * primera carga llega con `load`, a veces segundos después, y mientras tanto la trama no se
 * dibujaba y el inicio se mostraba, se ocultaba y volvía a entrar. En las navegaciones siguientes
 * se arranca con astro:page-load, como siempre.
 */
let booted = false;
function boot() {
  booted = true;
  document.documentElement.classList.toggle('motion', !reducedMotion());
  showVisible();
  smooth();
  cleanups.push(secciones());
  // Se llega con un ancla desde otra página: la escena se muestra ya montada.
  const ancla = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (ancla && ancla.dataset.llegada) {
    if (lenis) lenis.scrollTo(llegada(ancla), { immediate: true, force: true });
    else window.scrollTo(0, llegada(ancla));
  }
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
