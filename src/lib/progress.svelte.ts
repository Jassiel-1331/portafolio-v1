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
