/**
 * Progreso de un panel de trabajo (0 a 1), publicado por Work.astro con el evento `panel:progress`.
 * Los mockups lo leen para armarse con el scroll. Con movimiento reducido arrancan completos.
 */
export function panelProgress(id: string) {
  let p = $state(0);

  $effect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      p = 1;
      return;
    }
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ id: string; p: number }>).detail;
      if (d.id === id) p = d.p;
    };
    window.addEventListener('panel:progress', on);
    return () => window.removeEventListener('panel:progress', on);
  });

  return {
    get value() {
      return p;
    },
  };
}

/** Avance local de un tramo [a, b] dentro del progreso total, limitado a 0..1. */
export const span = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));

/**
 * Pantalla que toca según el progreso, repartiendo 0..1 en `n` tramos iguales.
 * Devuelve también el avance local dentro de esa pantalla (0..1), útil para animar su contenido.
 */
export function screenAt(p: number, n: number) {
  const x = Math.min(0.9999, Math.max(0, p)) * n;
  const i = Math.floor(x);
  return { i, local: x - i };
}

/**
 * Índice de pantalla con control manual: el clic del usuario manda hasta que el scroll
 * cambie a otro tramo; entonces vuelve a mandar el scroll.
 */
export function deckState(getP: () => number, n: number) {
  let manual = $state<number | null>(null);
  let lastAuto = -1;
  const auto = $derived(screenAt(getP(), n));
  $effect(() => {
    const i = auto.i;
    if (i !== lastAuto) {
      lastAuto = i;
      manual = null;
    }
  });
  return {
    get index() {
      return manual ?? auto.i;
    },
    get local() {
      return manual !== null && manual !== auto.i ? 1 : auto.local;
    },
    go(i: number) {
      manual = Math.max(0, Math.min(n - 1, i));
    },
  };
}
