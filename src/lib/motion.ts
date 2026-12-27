/**
 * Movimiento del sitio.
 *
 * - Scroll suavizado con Lenis, sincronizado con ScrollTrigger (sin Lenis con movimiento reducido).
 * - Cada sección entra con su fondo y, cuando ya está en pantalla, su contenido aparece en orden.
 * - Cada página registra su código con `onPage`; se limpia solo al navegar (ClientRouter de Astro).
 * - Los mockups avanzan solos y despacio cuando se ven, se pausan con el mouse encima
 *   y dejan de avanzar en cuanto el usuario hace clic en ellos.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { colocar, destino, hitoActual } from './escena';

gsap.registerPlugin(ScrollTrigger, SplitText);

let lenis: Lenis | null = null;
const raf = (t: number) => lenis?.raf(t * 1000);

/**
 * Lenis vive lo que dura una página: se crea al cargarla y se destruye antes del cambio de página.
 * Así nunca arrastra la posición de la página anterior ni pelea con el salto al nuevo destino.
 */
function smooth() {
  if (lenis || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  lenis = new Lenis({ lerp: 0.125 });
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

/**
 * Contenido por pasos. Primero tiene que haber llegado la sección: hasta que su fondo no ocupa algo más
 * de un cuarto de la pantalla, sus elementos [data-paso] esperan. Después aparecen en orden (--i es el
 * turno), cada uno una sola vez, a medida que entran en pantalla.
 */
function pasos() {
  if (reducedMotion()) return () => {};
  const espera = new Set<HTMLElement>();
  const llegadas = new WeakSet<Element>();
  const seccionDe = (el: Element) => el.closest('.seccion');

  const mostrar = (els: HTMLElement[]) =>
    els
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
      .forEach((el, i) => {
        espera.delete(el);
        porElemento.unobserve(el);
        el.style.setProperty('--i', String(Math.min(i, 10)));
        el.classList.add('visto');
      });

  const porElemento = new IntersectionObserver(
    (entradas) => {
      const listos: HTMLElement[] = [];
      for (const e of entradas) {
        const el = e.target as HTMLElement;
        const sec = seccionDe(el);
        if (!e.isIntersecting) espera.delete(el);
        else if (!sec || llegadas.has(sec)) listos.push(el);
        else espera.add(el);
      }
      mostrar(listos);
    },
    { rootMargin: '0px 0px -5% 0px' },
  );
  const porSeccion = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        llegadas.add(e.target);
        porSeccion.unobserve(e.target);
        mostrar([...espera].filter((el) => seccionDe(el) === e.target));
      }
    },
    { rootMargin: '0px 0px -28% 0px' },
  );
  document.querySelectorAll('.seccion').forEach((s) => porSeccion.observe(s));
  document.querySelectorAll<HTMLElement>('[data-paso]:not(.visto)').forEach((el) => porElemento.observe(el));
  return () => {
    porElemento.disconnect();
    porSeccion.disconnect();
  };
}

/**
 * Titulares [data-lineas]: cada renglón sube desde su línea base. El corte en renglones solo vive durante
 * la entrada; al terminar, el titular vuelve a ser texto normal y se acomoda si cambia la ventana.
 */
function lineas() {
  if (reducedMotion()) return () => {};
  const cortes: SplitText[] = [];
  const relojes: number[] = [];
  document.querySelectorAll<HTMLElement>('[data-lineas]:not(.visto)').forEach((el) => {
    const corte = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'renglon' });
    corte.lines.forEach((l, i) => (l as HTMLElement).style.setProperty('--l', String(i)));
    el.classList.add('cortado');
    cortes.push(corte);
    const mo = new MutationObserver(() => {
      if (!el.classList.contains('visto')) return;
      mo.disconnect();
      relojes.push(
        window.setTimeout(() => {
          corte.revert();
          el.classList.remove('cortado');
        }, 2600),
      );
    });
    mo.observe(el, { attributeFilter: ['class'] });
  });
  return () => {
    relojes.forEach((r) => window.clearTimeout(r));
    cortes.forEach((c) => c.revert());
  };
}

/** La cabecera se separa del contenido con un borde en cuanto se baja. */
function cabecera() {
  const poner = () => document.getElementById('cabecera')?.classList.toggle('bajo', scrollY > innerHeight * 0.6);
  poner();
  addEventListener('scroll', poner, { passive: true });
  return () => removeEventListener('scroll', poner);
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
const HEADER = 96;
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
    const aire = target.matches('section') ? 0 : HEADER;
    const top = target.id === 'inicio' ? 0 : (destino(target) ?? target.getBoundingClientRect().top + scrollY - aire);
    if (lenis) lenis.scrollTo(top, { duration: 1.2 });
    else window.scrollTo({ top, behavior: reducedMotion() ? 'auto' : 'smooth' });
    history.replaceState(history.state, '', url.hash === '#inicio' ? url.pathname : url.hash);
  },
  { capture: true },
);

/**
 * Lo que ya está en pantalla al llegar a una página se muestra tal cual: así la transición entre páginas
 * enseña el contenido final y no un hueco que luego se rellena.
 */
function mostrarVisible() {
  const h = innerHeight;
  document.querySelectorAll<HTMLElement>('[data-paso]').forEach((el) => {
    if (el.closest('.hero')) return; // la presentación tiene su propia entrada
    const r = el.getBoundingClientRect();
    if (r.top < h && r.bottom > 0) el.classList.add('visto');
  });
}

/**
 * La captura y el nombre del proyecto viajan entre la escena (o el enlace al siguiente) y su página. Solo se
 * nombra el proyecto implicado: el que se abre o, al volver, aquel de cuya página se viene.
 */
const proyectoDe = (url: URL) => url.pathname.match(/\/(?:trabajo|work)\/([^/]+)/)?.[1];
let desdeProyecto: string | undefined;
function nombrar(slug?: string) {
  let viaja = false;
  document.querySelectorAll<HTMLElement>('[data-proyecto]').forEach((el) => {
    const mini = el.querySelector<HTMLElement>('.mini')!;
    // Cada proyecto está dos veces en la escena, como fila y como captura: cuenta la que se ve.
    const r = mini.getBoundingClientRect();
    const suyo = el.dataset.proyecto === slug && r.height > 0 && r.top < innerHeight && r.bottom > 0;
    viaja ||= suyo;
    mini.style.viewTransitionName = suyo ? 'pantalla' : '';
    el.querySelector<HTMLElement>('[data-nombre]')!.style.viewTransitionName = suyo ? `titulo-${slug}` : '';
  });
  // En la página de un proyecto, al pasar al siguiente viaja su captura y no la demo actual.
  const demo = document.querySelector<HTMLElement>('.demo');
  if (demo) demo.style.viewTransitionName = viaja ? 'none' : '';
}

/** Un ancla dentro de la escena (#proyectos, #proyecto-fincore) no es un sitio de la página, sino un scroll. */
function irAlAncla() {
  const top = destino(document.getElementById(decodeURIComponent(location.hash.slice(1))));
  if (top !== null) scrollTo({ top, behavior: 'instant' });
}

// Al hacer clic en un enlace: se congela el scroll suave para que la página no se mueva durante la salida.
document.addEventListener('astro:before-preparation', (e) => {
  lenis?.stop();
  const ev = e as Event & { from: URL; to: URL };
  desdeProyecto = proyectoDe(ev.from);
  const hacia = proyectoDe(ev.to);
  // Si se abre un proyecto desde una fila que no es la marcada, la escena pasa a esa captura.
  const fila = hacia && document.getElementById(`proyecto-${hacia}`);
  const escena = document.querySelector<HTMLElement>('[data-escena]');
  if (fila && escena && hitoActual(escena) >= 0) colocar(Number(fila.dataset.n));
  nombrar(hacia);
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
  document.documentElement.classList.toggle('motion', !reducedMotion());
  irAlAncla();
  colocar();
  mostrarVisible();
  nombrar(desdeProyecto);
});

/**
 * Arranque de cada página. En la primera carga se hace en cuanto el HTML y los scripts están listos
 * (DOMContentLoaded), sin esperar a que bajen todas las imágenes: el evento astro:page-load de esa
 * primera carga llega con `load`, a veces segundos después, y mientras tanto el fondo no se
 * dibujaba y el inicio se mostraba, se ocultaba y volvía a entrar. En las navegaciones siguientes
 * se arranca con astro:page-load, como siempre.
 */
let booted = false;
let primera = true;
function boot() {
  booted = true;
  document.documentElement.classList.toggle('motion', !reducedMotion());
  if (primera) irAlAncla();
  smooth();
  cleanups.push(pasos(), cabecera());
  // Los renglones dependen del ancho de la letra: se cortan con la fuente ya cargada.
  let salio = false;
  cleanups.push(() => (salio = true));
  document.fonts?.ready.then(() => salio || cleanups.push(lineas()));
  ctx = gsap.context(() => {
    setups.forEach((fn) => {
      const done = fn();
      if (typeof done === 'function') cleanups.push(done);
    });
  });
  // Los mockups se hidratan como islas: esperamos un momento para que escuchen el evento.
  const t = window.setTimeout(() => cleanups.push(mockups()), 300);
  cleanups.push(() => window.clearTimeout(t));
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  primera = false;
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
// El navegador repite su propio salto al ancla cuando termina de cargar: se corrige después.
addEventListener(
  'load',
  () => {
    ScrollTrigger.refresh();
    irAlAncla();
  },
  { once: true },
);
