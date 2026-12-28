# Portafolio · Einer Mosquera

Sitio personal hecho con **Astro 7**, islas de **Svelte 5** y **Lenis**. Los dibujos y las luces son Canvas 2D propio, sin librerías.

## Cómo está pensado

Fondo grafito casi vacío, letra clara y aire. El color no decora: cada proyecto tiene el suyo y aparece en el borde de su marco y en la luz que sale de detrás.

- **Retícula:** la página mide 16 módulos de ancho (6 en el teléfono) y todo ocupa módulos enteros (`--n` y `--u` en `global.css`). Solo se ve donde le llega una luz, y nunca pasa por detrás de un texto.
- **Letra:** cinco tamaños (`.portada`, `.titulo`, `.subtitulo`, `.texto`, `.nota`), dos pesos y dos tintas. Nada más.
- **Marcos:** una luz recorre el borde, el borde queda trazado y luego aparece el contenido. Nada se rellena: todo es contorno (`src/lib/fondo/marco.ts`).
- **Luces:** pocas, detrás de algunos marcos. Se dibujan una vez y después solo se mueven y cambian de opacidad (`src/lib/fondo/luces.ts`). Se ponen con `data-luz="x,y,radioX,radioY,giro,fuerza"`.
- **Proyectos:** en el inicio solo hay un dibujo (`src/lib/dibujos.ts`), una línea de texto y sus tecnologías. El detalle está en la página de cada uno.
- **Trayectoria:** una sola línea que sube en escalones al bajar por la página (`src/lib/fondo/escalera.ts`). En el teléfono es una lista.
- **Contacto:** el borde del formulario se traza a medida que se completa.
- **Cambio de página:** lo anterior se apaga, el nombre del proyecto viaja a su sitio y luego aparece la página (View Transitions).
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
  lib/motion.ts      Scroll suave, entrada del contenido, cabecera y ciclo de vida por página
  lib/fondo/         Luces, marcos y escalera; index.ts los une
  lib/dibujos.ts     Dibujo de la presentación y de cada proyecto
  lib/trazo.ts       Utilidades de dibujo compartidas
  pages/             Inicio, casos y 404
```

Para agregar un caso, crea un `.md` en `src/content/casos/` con el esquema de `src/content.config.ts`.
Las pantallas del ERP son una recreación con datos ficticios; no contienen código ni datos de la empresa.
