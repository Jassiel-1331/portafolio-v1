# Portafolio · Einer Mosquera

Sitio personal hecho con **Astro 7**, islas de **Svelte 5**, **GSAP + ScrollTrigger** y **Lenis**.

## Cómo está pensado

Azul marino con celeste claro, y cobalto y hueso como apoyo. Archivo para los textos y Geist Mono para etiquetas
y botones. Las láminas de vidrio son el hilo conductor: la persiana del inicio y del contacto, y el cambio de fondo de la trayectoria.

- **Presentación:** una persiana de vidrio delante de un arco de luz (WebGL, `src/lib/vidrio.ts`). Cada lámina refracta la luz, se mece despacio y gira cuando pasa el puntero. Delante, un panel de vidrio esmerilado con una frase y un botón. Al bajar, las láminas se ponen de canto y dejan paso a la sección siguiente; en el contacto se cierran al llegar.
- **Introducción y servicios:** quién soy y qué aporto, en tarjetas de distinto alto repartidas en columnas escalonadas (`Servicios.astro`).
- **Trayectoria y proyectos:** una escena fija (`Trayectoria.astro`). El título pasa por detrás y por delante de una ficha; al seguir bajando, la ficha marca cada hito y, con el primer proyecto, el fondo pasa de celeste a azul marino como una persiana que se cierra (`src/lib/telon.ts`). Cada proyecto es solo una línea que abre su página; al volver la escena queda en ese mismo proyecto. En pantallas pequeñas y con movimiento reducido es una lista normal.
- **Contacto:** vuelve la persiana de vidrio, con el formulario y el pie en un panel.
- **Entrada por pasos:** cada sección llega primero y su contenido aparece después, en orden (`pasos()` en `src/lib/motion.ts` y `[data-paso]` en `global.css`). Los titulares con `[data-lineas]` suben renglón por renglón.
- **Cambio de página:** lo anterior se apaga, el nombre del proyecto viaja hasta el título y luego aparece la página (View Transitions).
- **Mockups:** solo en la página de cada proyecto, nunca en el inicio. Llegan completos y quietos; cambian de pantalla con sus propios menús.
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
  lib/vidrio.ts      Persiana de vidrio de la presentación y del contacto (`Vidrio.astro` la monta)
  lib/telon.ts       Color que entra sobre el fondo con las mismas láminas
  lib/escena.ts      Posición de cada hito en la escena, para enlaces y para volver desde un proyecto
  pages/             Inicio, casos y 404
```

Para agregar un caso, crea un `.md` en `src/content/casos/` con el esquema de `src/content.config.ts`.
Las pantallas del ERP son una recreación con datos ficticios; no contienen código ni datos de la empresa.
