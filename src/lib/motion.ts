/**
 * Movimiento del sitio.
 *
 * - Scroll suavizado con Lenis (sin él si se pide movimiento reducido).
 * - El contenido marcado con [data-paso] entra en orden cuando llega a la pantalla.
 * - Cada página registra su código con `onPage`; se limpia solo al navegar (ClientRouter de Astro).
 * - Las apps de muestra quedan fuera de todo esto: ningún efecto del sitio las toca.
 */
import Lenis from 'lenis';

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** La trayectoria y los proyectos se colocan en módulos a partir de este ancho (mismo corte que global.css). */
const AMPLIA = '(min-width: 1000px)';

/* ---------- Un solo reloj para todo lo que se anima ---------- */
type Cuadro = (ahora: number) => void;
const cuadros = new Set<Cuadro>();
let lenis: Lenis | null = null;
let reloj = 0;
const latido = (ahora: number) => {
  lenis?.raf(ahora);
  cuadros.forEach((fn) => fn(ahora));
  reloj = requestAnimationFrame(latido);
};
/** Ejecuta `fn` en cada cuadro. Devuelve la función que lo detiene. */
export function cadaCuadro(fn: Cuadro) {
  cuadros.add(fn);
  return () => void cuadros.delete(fn);
}

/**
 * Lenis vive lo que dura una página: se crea al cargarla y se destruye antes del cambio de página.
 * Así nunca arrastra la posición de la página anterior ni pelea con el salto al nuevo destino.
 */
function smooth() {
  if (!lenis && !reducedMotion()) lenis = new Lenis({ lerp: 0.1 });
  if (!reloj) reloj = requestAnimationFrame(latido);
}
function stopSmooth() {
  cancelAnimationFrame(reloj);
  reloj = 0;
  lenis?.destroy();
  lenis = null;
}

/* ---------- Código por página ---------- */
type Cleanup = void | (() => void);
const setups: Array<() => Cleanup> = [];
let cleanups: Array<() => void> = [];

/** Registra código de una página. Se ejecuta en cada carga y se limpia al salir. */
export function onPage(setup: () => Cleanup) {
  setups.push(setup);
}

/** Cada elemento [data-paso] aparece una sola vez; los que llegan juntos lo hacen por turnos (--i). */
function pasos() {
  if (reducedMotion()) return () => {};
  const io = new IntersectionObserver(
    (entradas) => {
      entradas
        .filter((e) => e.isIntersecting)
        .forEach((e, i) => {
          const el = e.target as HTMLElement;
          io.unobserve(el);
          el.style.setProperty('--i', String(Math.min(i, 8)));
          el.classList.add('visto');
        });
    },
    { rootMargin: '0px 0px -9% 0px', threshold: 0.12 },
  );
  // En la vista amplia, los textos de la trayectoria esperan a que la línea llegue a su peldaño.
  const conLinea = matchMedia(AMPLIA).matches;
  document.querySelectorAll<HTMLElement>('[data-paso]:not(.visto)').forEach((el) => {
    if (!(conLinea && el.matches('[data-peldano]'))) io.observe(el);
  });
  return () => io.disconnect();
}

/** La cabecera acompaña la portada, se aparta al bajar y vuelve al subir: el contacto siempre queda a un clic. */
function cabecera() {
  const top = document.getElementById('cabecera');
  if (!top) return () => {};
  let antes = scrollY;
  const poner = () => {
    const y = scrollY;
    if (y < 8) top.classList.remove('oculta', 'sobre');
    else if (Math.abs(y - antes) > 4) {
      top.classList.toggle('oculta', y > antes);
      top.classList.toggle('sobre', y < antes || top.classList.contains('sobre'));
    } else return;
    antes = y;
  };
  top.classList.remove('oculta');
  top.classList.toggle('sobre', antes >= 8);
  addEventListener('scroll', poner, { passive: true });
  return () => removeEventListener('scroll', poner);
}

/**
 * Enlaces a una sección de la misma página: se resuelven aquí, con un desplazamiento suave, en lugar de pasar por el
 * cambio de página de Astro, que con el scroll suave dejaba el desplazamiento a medias.
 */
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
    const aire = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const top = target.id === 'inicio' ? 0 : target.getBoundingClientRect().top + scrollY - aire;
    if (lenis) lenis.scrollTo(top, { duration: 1.5 });
    else window.scrollTo({ top });
    history.replaceState(history.state, '', url.hash === '#inicio' ? url.pathname : url.hash);
  },
  { capture: true },
);

/* ---------- Cambio de página ---------- */

/** Lo que ya está en pantalla al llegar se muestra tal cual: la transición enseña el contenido final y no un hueco. */
function mostrarVisible() {
  document.querySelectorAll<HTMLElement>('[data-paso]').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) el.classList.add('visto');
  });
}

/**
 * El nombre del proyecto viaja entre la lista (o el enlace al siguiente) y su página. Solo se nombra el proyecto
 * implicado: el que se abre o, al volver, aquel de cuya página se viene.
 */
const proyectoDe = (url: URL) => url.pathname.match(/\/(?:trabajo|work)\/([^/]+)/)?.[1];
let desdeProyecto: string | undefined;
function nombrar(slug?: string) {
  document.querySelectorAll<HTMLElement>('[data-proyecto] [data-nombre]').forEach((n) => {
    const r = n.getBoundingClientRect();
    const suyo = n.closest<HTMLElement>('[data-proyecto]')!.dataset.proyecto === slug && r.top < innerHeight && r.bottom > 0;
    n.style.viewTransitionName = suyo ? `titulo-${slug}` : '';
  });
}

// Al hacer clic en un enlace se detiene el scroll suave para que la página no se mueva durante la salida.
document.addEventListener('astro:before-preparation', (e) => {
  lenis?.stop();
  const ev = e as Event & { from: URL; to: URL };
  desdeProyecto = proyectoDe(ev.from);
  nombrar(proyectoDe(ev.to));
});

const espera = (ms: number) => new Promise<void>((listo) => setTimeout(listo, ms));

/** Se cumple cuando el navegador vuelve a dar cuadros seguidos: la primera pintura de una app de muestra lo ocupa. */
const calma = () =>
  new Promise<void>((listo) => {
    const limite = performance.now() + 1200;
    let antes = 0;
    let seguidos = 0;
    const cuadro = (t: number) => {
      seguidos = antes && t - antes < 40 ? seguidos + 1 : 0;
      antes = t;
      if (seguidos >= 5 || t > limite) listo();
      else requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
  });

/** Termina cuando la página nueva ya se ve entera; en la primera carga no hay espera. */
let transicion: Promise<unknown> = Promise.resolve();
let visita = 0;

document.addEventListener('astro:before-swap', (e) => {
  visita++;
  const cambio = (e as Event & { viewTransition?: { finished: Promise<unknown> } }).viewTransition?.finished.catch(() => {});
  transicion = Promise.race([cambio, espera(1500)]);
  cleanups.forEach((fn) => fn());
  cleanups = [];
  stopSmooth();
});

// Astro ya colocó la página nueva (arriba, en el ancla o donde estaba al volver atrás).
document.addEventListener('astro:after-swap', () => {
  document.documentElement.classList.toggle('motion', !reducedMotion());
  document.documentElement.classList.toggle('llegando', !reducedMotion() && !!document.querySelector('[data-app]'));
  booted = false;
  mostrarVisible();
  nombrar(desdeProyecto);
});

/**
 * Arranque de cada página. En la primera carga se hace en cuanto el HTML y los scripts están listos (DOMContentLoaded),
 * sin esperar a las imágenes: el evento astro:page-load de esa carga llega con `load`, a veces segundos después.
 * En las navegaciones siguientes se arranca con astro:page-load.
 */
let booted = false;
function boot() {
  booted = true;
  document.documentElement.classList.toggle('motion', !reducedMotion());
  smooth();
  cleanups.push(pasos(), cabecera());
  // Las luces y los trazos se preparan cuando termina el cambio de página: así no le quitan cuadros.
  const esta = visita;
  void transicion.then(async () => {
    if (esta !== visita) return;
    if (document.documentElement.classList.contains('llegando')) {
      document.documentElement.classList.remove('llegando');
      await calma();
      if (esta !== visita) return;
    }
    for (const fn of setups) {
      const done = fn();
      if (typeof done === 'function') cleanups.push(done);
    }
  });
}
document.addEventListener('astro:page-load', () => booted || boot());
// DOMContentLoaded llega justo después de que todos los componentes registran su código.
document.addEventListener('DOMContentLoaded', () => booted || boot(), { once: true });
