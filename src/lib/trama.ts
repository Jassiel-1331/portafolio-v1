/**
 * La ventana del inicio (OGL): una pantalla dibujada con puntos finos que se abre en la captura real.
 *
 * - En reposo la captura se ve como una trama de puntos claros sobre fondo oscuro.
 * - Donde pasa el puntero los puntos se abren y se ve la pantalla a todo color; luego se cierran solos.
 * - `abrir` (0 a 1) abre todos los puntos desde el centro hacia afuera.
 * - `mostrar(i)` cambia de captura: la nueva entra con la misma apertura de puntos sobre la anterior.
 */
import { Flowmap, Mesh, Program, Renderer, Texture, Triangle, Vec2 } from 'ogl';

const vertex = /* glsl */ `#version 300 es
in vec2 uv;
in vec2 position;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragment = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D tA;
uniform sampler2D tB;
uniform sampler2D tFlow;
uniform vec2 uRes;
uniform float uCelda;
uniform float uAbrir;
uniform float uMezcla;
uniform float uEntrada;
uniform float uTiempo;
uniform float uLod;
uniform vec3 uPunto;
uniform vec3 uFondo;
uniform vec3 uGuia; // x, y, fuerza
out vec4 color;

// Cuánto se ha abierto una celda: la onda sale del centro y cada punto crece despacio.
float onda(float avance, vec2 uv) {
  float d = length((uv - 0.5) * vec2(1.0, 0.7)) * 1.55;
  return smoothstep(0.0, 1.0, clamp((avance * 1.75 - d) / 0.75, 0.0, 1.0));
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 c = (floor(px / uCelda) + 0.5) * uCelda;
  vec2 uvc = c / uRes;
  vec2 uvp = px / uRes;
  float dist = length(px - c);

  // Tono de la celda: qué tan oscura o viva es la captura en ese punto.
  vec3 media = textureLod(tA, vec2(uvc.x, 1.0 - uvc.y), uLod).rgb;
  float luz = dot(media, vec3(0.299, 0.587, 0.114));
  float croma = max(media.r, max(media.g, media.b)) - min(media.r, min(media.g, media.b));
  float dibujo = clamp((1.0 - luz) * 1.25 + croma * 0.9, 0.0, 1.0);
  float brillo = 0.5 + 0.5 * sin(uvc.x * 5.0 + uvc.y * 3.0 - uTiempo * 0.5);
  float tono = 0.05 + 0.02 * brillo + 0.8 * dibujo;

  float flujo = texture(tFlow, vec2(uvc.x, 1.0 - uvc.y)).b;
  float dg = length((uvc - uGuia.xy) * vec2(uRes.x / uRes.y, 1.0));
  float guia = uGuia.z * smoothstep(0.34, 0.08, dg);
  float abre = clamp(max(max(smoothstep(0.02, 0.7, flujo), guia), onda(uAbrir, uvc)), 0.0, 1.0);

  // Trama de puntos.
  float r = uCelda * 0.6 * sqrt(tono) * onda(uEntrada, uvc);
  float punto = (1.0 - smoothstep(r - 0.6, r + 0.6, dist)) * step(0.4, r);
  vec3 trama = mix(uFondo, uPunto, punto * (0.45 + 0.55 * tono));

  // Captura real; al cambiar, la nueva entra por los mismos puntos.
  vec3 a = texture(tA, vec2(uvp.x, 1.0 - uvp.y)).rgb;
  vec3 b = texture(tB, vec2(uvp.x, 1.0 - uvp.y)).rgb;
  float rb = uCelda * 0.8 * onda(uMezcla, uvc);
  vec3 real = mix(a, b, 1.0 - smoothstep(rb - 0.7, rb + 0.7, dist));

  float ra = uCelda * 0.8 * abre;
  color = vec4(mix(trama, real, 1.0 - smoothstep(ra - 0.7, ra + 0.7, dist)), 1.0);
}
`;

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export interface Trama {
  /** 0 = puntos, 1 = captura completa. */
  abrir: number;
  /** Aparición de los puntos al cargar, 0 a 1. */
  entrada: number;
  /** Cambia de captura. */
  mostrar(i: number): void;
  destroy(): void;
}

interface Opciones {
  capturas: string[];
  punto: string;
  fondo: string;
  /** Captura con la que empieza. */
  inicial?: number;
  /** Tamaño de la celda, en px de la página. */
  celda?: number;
  /** Se llama cuando ya se puede dibujar la primera captura. */
  lista?: () => void;
}

export function trama(canvas: HTMLCanvasElement, { capturas, punto, fondo, inicial = 0, celda = 5, lista }: Opciones): Trama | null {
  let renderer: Renderer;
  try {
    renderer = new Renderer({ canvas, alpha: false, depth: false, dpr: Math.min(devicePixelRatio || 1, 2) });
  } catch {
    return null;
  }
  const gl = renderer.gl;
  if (!gl || !renderer.isWebgl2) return null;

  const texturas: Array<Texture | undefined> = [];
  const cargadas = new Set<number>();
  let sucio = true;
  const cargar = (i: number) => {
    if (texturas[i]) return texturas[i]!;
    const t = new Texture(gl, { generateMipmaps: true, minFilter: gl.LINEAR_MIPMAP_LINEAR, anisotropy: 4 });
    texturas[i] = t;
    const img = new Image();
    img.src = capturas[i];
    img
      .decode()
      .then(() => {
        t.image = img;
        cargadas.add(i);
        sucio = true;
        if (i === inicial) {
          lista?.();
          // El resto se prepara cuando el navegador está libre, para que el primer cambio no dé un tirón.
          const resto = () => capturas.forEach((_, n) => cargar(n));
          if ('requestIdleCallback' in window) requestIdleCallback(resto);
          else setTimeout(resto, 800);
        }
      })
      .catch(() => {});
    return t;
  };
  const primera = cargar(inicial);

  const flow = new Flowmap(gl, { falloff: 0.3, dissipation: 0.955, size: 128 });
  const program = new Program(gl, {
    vertex,
    fragment,
    depthTest: false,
    uniforms: {
      tA: { value: primera },
      tB: { value: primera },
      tFlow: flow.uniform,
      uRes: { value: new Vec2() },
      uCelda: { value: 6 },
      uLod: { value: 3 },
      uAbrir: { value: 0 },
      uMezcla: { value: 0 },
      uEntrada: { value: 0 },
      uTiempo: { value: 0 },
      uPunto: { value: rgb(punto) },
      uFondo: { value: rgb(fondo) },
      uGuia: { value: [0.5, 0.5, 0] },
    },
  });
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

  // OGL fija el tamaño del lienzo en línea; se mide el contenedor y el CSS sigue mandando.
  const caja = canvas.parentElement ?? canvas;
  const resize = () => {
    const w = caja.clientWidth;
    const h = caja.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    canvas.style.removeProperty('width');
    canvas.style.removeProperty('height');
    flow.aspect = w / h;
    const u = program.uniforms;
    u.uRes.value.set(gl.drawingBufferWidth, gl.drawingBufferHeight);
    u.uCelda.value = celda * renderer.dpr;
    // Nivel de detalle con el que una celda cubre su trozo de captura (1600 px de ancho).
    u.uLod.value = Math.max(0, Math.log2((1600 / w) * celda) - 0.6);
    sucio = true;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(caja);
  resize();

  // Puntero sobre la ventana.
  const mouse = new Vec2(-1, -1);
  const vel = new Vec2();
  const antes = new Vec2();
  let tAntes = 0;
  let movido = false;
  let ultimo = -1e4;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const r = canvas.getBoundingClientRect();
    const ahora = performance.now();
    const dt = Math.max(14, ahora - tAntes);
    mouse.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
    if (tAntes) vel.set((e.clientX - antes.x) / dt || 0.01, (e.clientY - antes.y) / dt || 0.01);
    // Un movimiento lento también abre los puntos.
    const l = vel.len();
    if (l > 0 && l < 0.7) vel.scale(0.7 / l);
    antes.set(e.clientX, e.clientY);
    tAntes = ultimo = ahora;
    movido = true;
  };
  canvas.addEventListener('pointermove', onMove, { passive: true });

  // Cambio de captura: si llega otro pedido a mitad, espera a que termine el actual.
  let actual = inicial;
  let destino = inicial;
  let entrando = -1;
  let desde = 0;
  const DURACION = 620;

  const estado: Trama = {
    abrir: 0,
    entrada: 0,
    mostrar(i) {
      destino = i;
    },
    destroy,
  };

  let visible = true;
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(canvas);

  const t0 = performance.now();
  let fuerza = 0;
  let cuadro = 0;
  let previo = '';
  const loop = () => {
    cuadro = requestAnimationFrame(loop);
    if (!visible || document.hidden || !cargadas.has(inicial)) return;
    const ahora = performance.now();
    const t = (ahora - t0) / 1000;
    const u = program.uniforms;

    if (entrando < 0 && destino !== actual && cargadas.has(destino)) {
      entrando = destino;
      desde = ahora;
      u.tB.value = texturas[entrando];
    }
    if (entrando >= 0) {
      const p = Math.min(1, (ahora - desde) / DURACION);
      u.uMezcla.value = 1 - (1 - p) ** 2;
      if (p === 1) {
        actual = entrando;
        entrando = -1;
        u.tA.value = texturas[actual];
        u.uMezcla.value = 0;
      }
    }

    // Abierta del todo y sin cambios no hay nada que animar: no se dibuja de nuevo.
    const quieta = estado.abrir >= 1 && entrando < 0;
    const firma = `${actual}|${estado.abrir}`;
    if (quieta && !sucio && firma === previo) return;
    previo = firma;
    sucio = false;

    if (!movido) vel.set(0, 0);
    movido = false;
    flow.mouse.copy(mouse);
    flow.velocity.lerp(vel, vel.len() ? 0.4 : 0.08);
    flow.update();
    // Mientras nadie mueve el mouse, una zona abierta recorre la captura despacio.
    const guiar = ahora - ultimo > 2200 && estado.abrir < 0.05 && estado.entrada > 0.9;
    fuerza += ((guiar ? 1 : 0) - fuerza) * 0.025;
    u.uGuia.value = [0.5 + 0.3 * Math.sin(t * 0.35), 0.52 + 0.24 * Math.sin(t * 0.23 + 0.8), fuerza];
    u.uTiempo.value = t;
    u.uAbrir.value = estado.abrir;
    u.uEntrada.value = estado.entrada;
    renderer.render({ scene: mesh });
  };
  loop();

  function destroy() {
    cancelAnimationFrame(cuadro);
    ro.disconnect();
    io.disconnect();
    canvas.removeEventListener('pointermove', onMove);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return estado;
}
