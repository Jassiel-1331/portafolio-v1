import type { Caso } from '../i18n/casos';

export type Fondo = 'celeste' | 'vino' | 'bermellon' | 'claro';

/** Color de fondo de cada proyecto, en el inicio y en su página. */
const FONDOS: Record<Caso['data']['mockup'], Fondo> = {
  runescope: 'celeste',
  fincore: 'bermellon',
  mission: 'claro',
  erp: 'vino',
  datos: 'celeste',
};
export const fondoDe = (c: Caso) => FONDOS[c.data.mockup];
