import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const casos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/casos' }),
  schema: z.object({
    title: z.string(),
    /** Nombre corto en dos partes: en el inicio una pasa por detrás de la demo y la otra por delante. */
    nombre: z.tuple([z.string(), z.string()]),
    order: z.number(),
    kicker: z.string(),
    headline: z.string(),
    lead: z.string(),
    mockup: z.enum(['runescope', 'mission', 'erp', 'datos', 'fincore']),
    steps: z.array(z.string()).default([]),
    puntos: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    resumen: z.string(),
    porque: z.string(),
    como: z.string(),
    resultado: z.string(),
    ficha: z.array(z.object({ label: z.string(), value: z.string() })),
    decisiones: z
      .array(
        z.object({
          n: z.string(),
          title: z.string(),
          contexto: z.string(),
          decision: z.string(),
          costo: z.string(),
        }),
      )
      .default([]),
    repo: z.url().optional(),
    demo: z.url().optional(),
    nota: z.string().optional(),
  }),
});

export const collections = { casos };
