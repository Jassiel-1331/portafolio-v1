# Portafolio · Einer Mosquera

Sitio personal hecho con **Astro 7**, islas de **Svelte 5**, **GSAP + ScrollTrigger** y **Lenis**.

## Cómo está pensado

Fondo azul noche con celeste claro. Archivo para los textos y Geist Mono para etiquetas y botones. El campo de
puntos abre y cierra la página; en medio todo es plano, con líneas finas y una escena central.

- **Presentación:** un campo de luz hecho con puntos, en franjas escalonadas que se mueven despacio y responden al puntero (WebGL, `src/lib/campo.ts`). Delante, un panel con una frase y un botón. Al bajar, los puntos se disuelven en la sección siguiente.
- **Proyectos:** una línea por proyecto con una captura pequeña. Al hacer clic se abre su página, con la demo, el detalle, la vuelta a la lista y el siguiente proyecto.
- **Trayectoria:** una escena fija sobre fondo celeste. El título pasa por detrás y por delante de una ficha y, al seguir bajando, la ficha marca cada hito (`SobreMi.astro`). En pantallas pequeñas y con movimiento reducido es una lista normal.
- **Servicios:** el título se queda a la izquierda y la lista se despliega a la derecha, uno a la vez (`<details name>`).
- **Contacto:** vuelve el campo de puntos, con el formulario y el pie en un panel.
- **Entrada por pasos:** cada sección llega primero y su contenido aparece después, en orden (`pasos()` en `src/lib/motion.ts` y `[data-paso]` en `global.css`). Los titulares con `[data-lineas]` suben renglón por renglón.
- **Cambio de página:** la captura de la lista, o la del siguiente proyecto, crece hasta ser la demo y el título viaja con ella (View Transitions).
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
  lib/campo.ts       Fondo de puntos de la presentación y del contacto (`Campo.astro` lo monta)
  lib/pantallas.ts   Captura de cada proyecto (assets/pantallas/)
  pages/             Inicio, casos y 404
```

Para agregar un caso, crea un `.md` en `src/content/casos/` con el esquema de `src/content.config.ts`
y su captura en `src/assets/pantallas/<slug>.webp` (1600 × 1018).
Las pantallas del ERP son una recreación con datos ficticios; no contienen código ni datos de la empresa.
