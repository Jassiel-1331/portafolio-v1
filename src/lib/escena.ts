/**
 * Geometría de la escena de trayectoria y proyectos (components/Trayectoria.astro).
 *
 * La escena queda fija mientras se recorre: primero pasa el título y después, uno por uno, los hitos. Aquí se
 * convierte la posición del scroll en hito y al revés, para que un enlace a un proyecto o la vuelta desde su
 * página lleguen al punto exacto.
 */

/** Cuándo la escena es fija. Es la misma condición que usa su CSS. */
export const FIJA = '(min-width: 960px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)';
/** Scroll que ocupan el título y cada hito, en alturas de ventana. */
export const TITULO = 0.8;
export const HITO = 0.32;
/** Alto total de la escena para `n` hitos, en alturas de ventana. */
export const altoEscena = (n: number) => TITULO + HITO * n + 1;

const buscar = () => (matchMedia(FIJA).matches ? document.querySelector<HTMLElement>('[data-escena]') : null);

/** Hito que toca según el scroll; -1 mientras pasa el título. */
export function hitoActual(escena: HTMLElement) {
  const total = escena.querySelectorAll('[data-hito]').length;
  const avance = -escena.getBoundingClientRect().top / innerHeight - TITULO;
  return avance < 0 ? -1 : Math.min(total - 1, Math.floor(avance / HITO));
}

/** Pone la escena en un hito: ficha marcada, detalle a la vista y fondo que le corresponde. */
export function marcar(escena: HTMLElement, n: number) {
  escena.querySelectorAll('[data-hito]').forEach((h, i) => h.classList.toggle('on', i === n));
  escena.querySelectorAll('[data-detalle]').forEach((d, i) => {
    d.classList.toggle('on', i === n);
    d.classList.toggle('antes', i < n);
  });
  escena.classList.toggle('abierta', n >= 0);
  escena.classList.toggle('oscura', n >= 1);
  if (n >= 0) escena.style.setProperty('--n', String(n));
}

/** Scroll al que hay que ir para ver un elemento de la escena ([data-n]); `null` si no es de la escena. */
export function destino(el: Element | null) {
  const escena = buscar();
  const n = (el as HTMLElement | null)?.dataset.n;
  if (!escena || n === undefined || !escena.contains(el)) return null;
  return escena.getBoundingClientRect().top + scrollY + innerHeight * (TITULO + HITO * (Number(n) + 0.5));
}

/** Deja la escena lista para el scroll actual, sin animar. Con `n` se fuerza un hito. */
export function colocar(n?: number) {
  const escena = buscar();
  if (!escena) return;
  escena.classList.add('quieta');
  marcar(escena, n ?? hitoActual(escena));
  // Con el estado ya pintado, los siguientes cambios vuelven a animarse.
  requestAnimationFrame(() => requestAnimationFrame(() => escena.classList.remove('quieta')));
}
