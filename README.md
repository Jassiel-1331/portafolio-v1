# Portafolio · Einer Mosquera

Sitio personal hecho con **Astro 7**, islas de **Svelte 5**, **GSAP + ScrollTrigger** y **Lenis**.

## Qué tiene

- Precarga con el monograma iluminado (una vez por sesión) y transición entre páginas con cortina por columnas.
- Inicio con retícula tipo plano, tarjetas del stack con paralaje y luz que sigue al puntero.
- Sección de trabajo con pantallas que entran de lado al hacer scroll. Cada mockup (Svelte) se arma con el progreso del scroll y responde al cursor.
- Páginas de caso generadas desde `src/content/casos/*.md`.
- Formulario de contacto con validación, que envía JSON a un servicio como Formspree.
- Respeta `prefers-reduced-motion`: sin animaciones y con todo visible.

## Desarrollo

```bash
npm install
cp .env.example .env   # completa el endpoint del formulario y tu correo
npm run dev
npm run build          # astro check + build estático en dist/
```

## Estructura

```
src/
  components/        Secciones (.astro) y mockups interactivos (mockups/*.svelte)
  content/casos/     Un .md por caso: ficha, pasos, decisiones y texto
  layouts/Base.astro Fuentes, cortina de transición, precarga y cabecera
  lib/motion.ts      Lenis, ScrollTrigger y ciclo de vida de animaciones por página
  pages/             Inicio, casos y 404
```

Para agregar un caso, crea un `.md` en `src/content/casos/` con el esquema de `src/content.config.ts`.
Las pantallas del ERP son una recreación con datos ficticios; no contienen código ni datos de la empresa.
