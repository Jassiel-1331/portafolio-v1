import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';

// URL pública del sitio: SITE_URL en el entorno o en .env (p. ej. https://einermosquera.dev).
const { SITE_URL } = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const site = (SITE_URL || 'https://jassiel-1331.github.io').replace(/\/+$/, '');

/** Ruta equivalente en cada idioma (misma regla que src/i18n/index.ts: /trabajo/x ↔ /en/work/x). */
function alternates(url) {
  const path = new URL(url).pathname;
  const es = path.startsWith('/en/') ? path.slice(3).replace(/^\/work\//, '/trabajo/') : path;
  const en = `/en${es.replace(/^\/trabajo\//, '/work/')}`;
  return { es: site + es, en: site + en };
}

export default defineConfig({
  site,
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    svelte(),
    sitemap({
      filter: (page) => !page.includes('/404'),
      serialize(item) {
        const alt = alternates(item.url);
        item.links = [
          { lang: 'es', url: alt.es },
          { lang: 'en', url: alt.en },
          { lang: 'x-default', url: alt.es },
        ];
        return item;
      },
    }),
  ],
  prefetch: { prefetchAll: true },
});
