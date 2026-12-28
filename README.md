# Portafolio · Einer Mosquera

Sitio personal hecho con **Astro 7**, islas de **Svelte 5** y **Lenis**. Las luces y los bordes son Canvas 2D propio, sin librerías.

## Cómo está pensado

La página responde, en este orden, a lo que busca quien contrata: qué hago, dónde trabajo y con qué, qué he construido, cómo llegué hasta aquí y cómo escribirme.

1. **Apertura:** etiqueta, titular, disponibilidad y dos botones. El marco cuenta el titular con el recorrido de un pedido.
2. **Trabajo actual:** CPT-SOFT, qué aporto (01 a 03) y un solo bloque con el perfil y las tecnologías. Va aparte de la trayectoria.
3. **Proyectos:** un índice con una fila por caso, en el mismo orden que el enlace «Siguiente» (`order` en cada `.md`).
4. **Trayectoria:** de 2023 a hoy, en una sola vista.
5. **Contacto:** GitHub y formulario para una vacante o un proyecto.

Las páginas de proyecto comparten plantilla: etiqueta, título, frase, entrada, puntos clave y tecnologías; muestra interactiva; ficha; por qué se hizo, cómo funciona, cómo se desarrolló y resultado; siguiente.

### Reglas visuales

- **Fondo:** grafito casi vacío, con dos tonos (`--fondo` y `--banda`) para separar secciones sin cajas, y un solo acento (`--acento`). El color propio de cada proyecto solo aparece en su página.
- **Retícula:** la página mide 16 módulos de ancho (6 en el teléfono), con `--n` y `--u` en `global.css`. Solo se ve donde le llega una luz, y nunca pasa por detrás de un texto.
- **Letra:** Google Sans, cinco tamaños (`.portada`, `.titulo`, `.subtitulo`, `.texto`, `.nota`), dos pesos y dos tintas.
- **Listas en vez de tarjetas:** las filas se separan con espacio, sin líneas ni enlaces subrayados; un enlace se reconoce por su flecha.
- **El texto siempre se ve:** al llegar a la pantalla solo termina de subir a su sitio; nada espera al scroll para aparecer.
- **Marcos:** una luz recorre el borde y queda trazado (`src/lib/fondo/marco.ts`). Solo hay en la apertura, el formulario y las muestras.
- **Luces:** pocas. Se dibujan una vez y después solo se mueven y cambian de opacidad (`src/lib/fondo/luces.ts`). Se ponen con `data-luz="x,y,radioX,radioY,giro,fuerza"`.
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
  lib/trazo.ts       Utilidades de dibujo compartidas
  pages/             Inicio, casos y 404
```

Para agregar un caso, crea un `.md` en `src/content/casos/` con el esquema de `src/content.config.ts`.
Las pantallas del ERP son una recreación con datos ficticios; no contienen código ni datos de la empresa.
