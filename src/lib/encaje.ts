/**
 * Encaja una demo en el espacio libre. Las demos tienen un alto fijo y se reordenan según su ancho:
 * se montan con un ancho de escritorio y se escalan enteras, para que nunca salgan recortadas ni
 * cambien a su versión de móvil en una pantalla grande.
 */
const MIN = 760;
const MAX = 1040;

export function encajar(caja: HTMLElement, ancho: number, alto: number) {
  const demo = caja.firstElementChild as HTMLElement;
  demo.style.width = `${MIN}px`;
  const h = demo.offsetHeight;
  const w = Math.max(MIN, Math.min(MAX, (ancho / alto) * h));
  const k = Math.min(ancho / w, alto / h);
  demo.style.width = `${w}px`;
  demo.style.transform = `scale(${k})`;
  demo.style.transformOrigin = '0 0';
  caja.style.width = `${w * k}px`;
  caja.style.height = `${h * k}px`;
}

/** Deja la demo como en el flujo normal (pantallas pequeñas). */
export function soltar(caja: HTMLElement) {
  const demo = caja.firstElementChild as HTMLElement;
  demo.style.width = demo.style.transform = caja.style.width = caja.style.height = '';
}

/** Hay sitio para poner el texto y la demo lado a lado (mismo corte que en el CSS). */
export const amplia = () => matchMedia('(min-width: 900px) and (min-height: 560px)').matches;
