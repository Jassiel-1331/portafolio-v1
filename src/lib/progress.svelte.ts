/**
 * Pantalla visible de un mockup. Las apps de muestra llegan completas y quietas, como la app real recién
 * abierta: no se arman solas ni cambian de pantalla por su cuenta. Solo navega quien las usa, con sus menús.
 */
export function deckState(n: number, inicial = 0) {
  let index = $state(inicial);
  return {
    get index() {
      return index;
    },
    go(i: number) {
      index = Math.max(0, Math.min(n - 1, i));
    },
  };
}

/** Avance local de un tramo [a, b] dentro del progreso total, limitado a 0..1. */
export const span = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));
