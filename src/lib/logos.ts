/**
 * Logos de tecnologías desde simple-icons (CC0). Se usan solo al compilar, en el frontmatter de Astro,
 * así que no suman peso al JavaScript del navegador.
 * Los logos negros o muy oscuros se pintan con el color de tinta para que se vean sobre el fondo oscuro.
 */
import * as si from 'simple-icons';

export interface Logo {
  title: string;
  path: string | null;
  color: string;
}

const KEYS: Record<string, string> = {
  next: 'siNextdotjs',
  angular: 'siAngular',
  react: 'siReact',
  svelte: 'siSvelte',
  typescript: 'siTypescript',
  springboot: 'siSpringboot',
  nestjs: 'siNestjs',
  go: 'siGo',
  mysql: 'siMysql',
  postgresql: 'siPostgresql',
  redis: 'siRedis',
  python: 'siPython',
  docker: 'siDocker',
  linux: 'siLinux',
  tomcat: 'siApachetomcat',
  caddy: 'siCaddy',
  ollama: 'siOllama',
  git: 'siGit',
  github: 'siGithub',
  mcp: 'siModelcontextprotocol',
  sqlite: 'siSqlite',
  wails: 'siWails',
  node: 'siNodedotjs',
};

// Marcas sin ícono en simple-icons: se muestran con un monograma sobrio.
const FALLBACK: Record<string, { title: string; color: string }> = {
  oracle: { title: 'Oracle', color: '#F80000' },
  bullmq: { title: 'BullMQ', color: '#E0234E' },
  powerbi: { title: 'Power BI', color: '#F2C811' },
  rag: { title: 'RAG', color: '#8FD3FF' },
};

function readable(hex: string) {
  const n = parseInt(hex, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum < 0.28 ? '#ECEBE6' : `#${hex}`;
}

export function logo(slug: string): Logo {
  const key = KEYS[slug];
  const icon = key ? (si as unknown as Record<string, { title: string; path: string; hex: string }>)[key] : undefined;
  if (icon) return { title: icon.title, path: icon.path, color: readable(icon.hex) };
  const f = FALLBACK[slug];
  if (f) return { title: f.title, path: null, color: f.color };
  throw new Error(`Logo desconocido: ${slug}`);
}
