/**
 * Titulares que llenan el renglón cambiando el ancho de la letra, no su altura.
 *
 * Science Gothic tiene un eje de ancho de 50 a 200 %. Se mide cuánto ocupa el texto en varios puntos
 * del eje y, con eso, se sabe qué ancho de letra hace falta para llenar una distancia a cualquier tamaño.
 */
const PASOS = [50, 75, 100, 125, 150, 200];

export interface Ajuste {
  /** Ancho de letra (en %) para que el texto mida `px` con ese cuerpo. */
  letra(px: number, cuerpo: number): number;
  /** Cuerpo con el que el texto mide `px` usando ese ancho de letra. */
  cuerpo(px: number, letra: number): number;
}

/** `el` contiene el texto repartido en elementos en línea; se suman sus anchos. */
export function ajuste(el: HTMLElement): Ajuste {
  const antes = el.style.cssText;
  const ems = PASOS.map((s) => {
    el.style.fontSize = '100px';
    el.style.fontStretch = `${s}%`;
    return [...el.children].reduce((n, h) => n + h.getBoundingClientRect().width, 0) / 100;
  });
  el.style.cssText = antes;
  return {
    letra(px, cuerpo) {
      const em = px / cuerpo;
      if (em <= ems[0]) return PASOS[0];
      for (let i = 1; i < ems.length; i++)
        if (em <= ems[i]) return PASOS[i - 1] + ((em - ems[i - 1]) / (ems[i] - ems[i - 1])) * (PASOS[i] - PASOS[i - 1]);
      return PASOS[PASOS.length - 1];
    },
    cuerpo(px, letra) {
      let i = PASOS.findIndex((p) => p >= letra);
      if (i < 1) i = 1;
      const f = (letra - PASOS[i - 1]) / (PASOS[i] - PASOS[i - 1]);
      return px / (ems[i - 1] + f * (ems[i] - ems[i - 1]));
    },
  };
}
