import { es, type Dict } from './es';
import { en } from './en';

export type Locale = 'es' | 'en';
export const locales: Locale[] = ['es', 'en'];
export const defaultLocale: Locale = 'es';

const dicts: Record<Locale, Dict> = { es, en };

/** Normaliza lo que devuelve Astro.currentLocale. */
export function getLocale(value: string | undefined): Locale {
  return value === 'en' ? 'en' : 'es';
}

/** Diccionario del idioma. */
export function useT(locale: Locale): Dict {
  return dicts[locale];
}

/** Segmento de la ruta de casos en cada idioma. */
const caseSegment: Record<Locale, string> = { es: 'trabajo', en: 'work' };

/**
 * Convierte una ruta escrita en español ('/', '/#proyectos', '/trabajo/fincore')
 * en la ruta equivalente del idioma pedido.
 */
export function localizePath(path: string, locale: Locale): string {
  if (locale === 'es') return path;
  const [pathname, hash] = path.split('#');
  let out = pathname.replace(/^\/trabajo\//, `/${caseSegment.en}/`);
  out = out === '/' ? '/en/' : `/en${out}`;
  return hash !== undefined ? `${out}#${hash}` : out;
}

/** URL de un caso en el idioma pedido. */
export function caseHref(slug: string, locale: Locale): string {
  return localizePath(`/trabajo/${slug}/`, locale);
}

/** Para una ruta cualquiera del sitio, su equivalente en cada idioma (con barra final). */
export function alternates(pathname: string): Record<Locale, string> {
  const clean = pathname.replace(/\/+$/, '') || '/';
  let esPath = clean;
  if (clean === '/en' || clean.startsWith('/en/')) {
    esPath = clean.slice(3) || '/';
    esPath = esPath.replace(/^\/work\//, '/trabajo/');
  }
  const slash = (p: string) => (p.endsWith('/') ? p : `${p}/`);
  return { es: slash(esPath), en: slash(localizePath(esPath, 'en')) };
}
