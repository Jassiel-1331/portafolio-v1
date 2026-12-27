# Portafolio · Einer Mosquera

Sitio personal hecho con **Astro 7**, islas de **Svelte 5**, **GSAP + ScrollTrigger** y **Lenis**.

## Cómo está pensado

Azul marino con celeste claro, y cobalto y hueso como apoyo. Archivo para los textos y Geist Mono para etiquetas
y botones. Los puntos son el hilo conductor: la luz del inicio y del contacto, y el cambio de fondo de la trayectoria.

- **Presentación:** una escalera de luz hecha con puntos, con peldaños que se mueven despacio y responden al puntero (WebGL, `src/lib/campo.ts`). Delante, un panel con una frase y un botón. Al bajar, los puntos se quedan quietos en la ventana y se disuelven en la sección siguiente.
- **Introducción y servicios:** quién soy y qué aporto, en tarjetas de distinto alto repartidas en columnas escalonadas (`Servicios.astro`).
- **Trayectoria y proyectos:** una escena fija (`Trayectoria.astro`). El título pasa por detrás y por delante de una ficha; al seguir bajando, la ficha marca cada hito y, con el primer proyecto, el fondo pasa de celeste a azul marino con columnas de puntos (`src/lib/telon.ts`). Cada proyecto es solo una línea que abre su página; al volver la escena queda en ese mismo proyecto. En pantallas pequeñas y con movimiento reducido es una lista normal.
- **Contacto:** vuelve la escalera de luz, con el formulario y el pie en un panel.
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
  lib/campo.ts       Escalera de luz de la presentación y del contacto (`Campo.astro` la monta)
  lib/telon.ts       Color que entra sobre el fondo con columnas de puntos
  lib/escena.ts      Posición de cada hito en la escena, para enlaces y para volver desde un proyecto
  pages/             Inicio, casos y 404
```

Para agregar un caso, crea un `.md` en `src/content/casos/` con el esquema de `src/content.config.ts`.
Las pantallas del ERP son una recreación con datos ficticios; no contienen código ni datos de la empresa.
