/** Captura de la demo de cada proyecto, para la ventana del inicio. Todas miden lo mismo (1600x1018). */
import type { ImageMetadata } from 'astro';

const archivos = import.meta.glob<{ default: ImageMetadata }>('../assets/pantallas/*.webp', { eager: true });

export function pantalla(slug: string): ImageMetadata {
  const m = archivos[`../assets/pantallas/${slug}.webp`];
  if (!m) throw new Error(`Falta la captura src/assets/pantallas/${slug}.webp`);
  return m.default;
}
