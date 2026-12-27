# Portafolio · Einer Mosquera

Sitio personal hecho con **Astro 7**, islas de **Svelte 5**, **GSAP + ScrollTrigger** y **Lenis**.

## Cómo está pensado

Fondo azul noche, un solo acento celeste claro y una sola tipografía, Archivo. La página es corta: quién es,
sus proyectos, su trayectoria, lo que aporta y el contacto.

- **Inicio y proyectos:** la lista de proyectos va a la izquierda y una ventana fija a la derecha muestra el que se señala. Al entrar, la ventana es una captura del ERP dibujada con puntos (WebGL, `src/lib/trama.ts`) que el puntero abre; al llegar a la lista se abre entera.
- **Entrada por pasos:** cada sección llega primero y su contenido aparece después, en orden (`pasos()` en `src/lib/motion.ts` y `[data-paso]` en `global.css`).
- **Cambio de página:** la ventana del inicio crece hasta ser la demo del caso y el título viaja con ella (View Transitions).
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
  lib/motion.ts      Lenis, ScrollTrigger, entrada por pasos y ciclo de vida de animaciones por página
  lib/trama.ts       Ventana del inicio dibujada con puntos
  lib/pantallas.ts   Captura de cada proyecto (assets/pantallas/)
  pages/             Inicio, casos y 404
```

Para agregar un caso, crea un `.md` en `src/content/casos/` con el esquema de `src/content.config.ts`
y su captura en `src/assets/pantallas/<slug>.webp` (1600 × 1018).
Las pantallas del ERP son una recreación con datos ficticios; no contienen código ni datos de la empresa.
