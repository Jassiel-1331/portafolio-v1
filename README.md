# Portafolio · Einer Mosquera

Sitio personal hecho con **Astro 7**, islas de **Svelte 5**, **GSAP + ScrollTrigger** y **Lenis**.

## Cómo está pensado

Cuatro fondos planos (celeste, vino, bermellón y claro) que se relevan al bajar. Cada sección llega precedida
por columnas de puntos de su color, y una sola tipografía, Science Gothic, cambia de ancho según lo que hace.

- **Inicio:** una pantalla real del ERP dibujada con puntos (WebGL, `src/lib/trama.ts`). El puntero los abre y deja ver la captura; el scroll los abre todos.
- **Proyectos:** uno por pantalla. El nombre llena siempre el renglón (`src/lib/ajuste.ts`) y cruza la demo viva, mitad por detrás y mitad por delante.
- **Trayectoria:** cada hito es una columna que sube; la última escalera se convierte en la sección siguiente.
- **Cambio de página:** las mismas columnas cubren y despejan la pantalla (`src/lib/cortina.ts`).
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
  layouts/Base.astro Fuentes, metadatos y cabecera
  lib/motion.ts      Lenis, ScrollTrigger, secciones y ciclo de vida de animaciones por página
  lib/columnas.ts    Pintor de las columnas de puntos
  pages/             Inicio, casos y 404
```

Para agregar un caso, crea un `.md` en `src/content/casos/` con el esquema de `src/content.config.ts`
y, si su demo es nueva, dale un color en `src/lib/proyectos.ts`.
Las pantallas del ERP son una recreación con datos ficticios; no contienen código ni datos de la empresa.
