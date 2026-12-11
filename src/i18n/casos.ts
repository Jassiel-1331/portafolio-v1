import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from './index';

export type Caso = CollectionEntry<'casos'>;

/** Los casos en inglés viven en src/content/casos/en/, así que su id empieza por "en/". */
export const slugOf = (c: Caso) => c.id.replace(/^en\//, '');

/** Casos del idioma pedido, ordenados. */
export async function getCasos(locale: Locale): Promise<Caso[]> {
  const all = await getCollection('casos', (c) => c.id.startsWith('en/') === (locale === 'en'));
  return all.sort((a, b) => a.data.order - b.data.order);
}
