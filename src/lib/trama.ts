/**
 * Una captura real dibujada con puntos (OGL).
 *
 * En reposo la imagen se ve como una trama: cada punto crece con lo oscura que es esa zona. Donde pasa
 * el puntero, los puntos se abren como ventanas y dejan ver la pantalla real, a todo color, y se
 * vuelven a cerrar solos. `abrir` (0 a 1) abre todos los puntos a la vez: lo mueve el scroll.
 * Mientras nadie mueve el mouse, una ventana recorre la imagen despacio para mostrar lo que hay debajo.
 */
import { Flowmap, Mesh, Program, Renderer, Texture, Triangle, Vec2 } from 'ogl';

const vertex = /* glsl */ `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragment = /* glsl */ `
precision highp float;
uniform sampler2D tImagen;
uniform sampler2D tFlow;
uniform vec2 uRes;
uniform float uCelda;
uniform float uAbrir;
uniform float uEntrada;
uniform float uTiempo;
uniform float uRecorte;
uniform vec3 uTinta;
uniform vec3 uGuia; // x, y, fuerza

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 id = floor(px / uCelda);
  vec2 c = (id + 0.5) * uCelda;
  vec2 uvc = c / uRes;
  vec2 uvp = px / uRes;

  // Tono de la celda: color medio de la captura en esa zona (mipmap), pasado a oscuridad.
  vec3 media = texture2D(tImagen, vec2(uvc.x, 1.0 - uvc.y), 3.2).rgb;
  float luz = dot(media, vec3(0.299, 0.587, 0.114));
  float croma = max(media.r, max(media.g, media.b)) - min(media.r, min(media.g, media.b));
  float oscuro = clamp((1.0 - luz) * 1.15 + croma * 0.75, 0.0, 1.0);

  // Franjas de luz que derivan, para que la trama respire.
  float onda = 0.5 + 0.5 * sin(uvc.x * 9.0 - uTiempo * 0.35 + sin(uvc.y * 3.0 + uTiempo * 0.2));
  float tono = 0.2 + 0.72 * oscuro + 0.1 * onda;

  // La parte de arriba se deshace: ahí está el titular.
  float borde = smoothstep(0.0, 0.34, uvc.y + 0.05 * sin(floor(uvc.x * 14.0) * 2.4));
  borde = mix(borde, 1.0, uAbrir);

  // Apertura: puntero (flowmap), guía automática y scroll. En el scroll cada celda se abre a su tiempo.
  float flujo = texture2D(tFlow, vec2(uvc.x, 1.0 - uvc.y)).b;
  vec2 dg = (uvc - uGuia.xy) * vec2(uRes.x / uRes.y, 1.0);
  float guia = uGuia.z * smoothstep(0.21, 0.05, length(dg));
  float turno = uvc.y * 0.35 + hash(vec2(floor(uvc.x * 14.0), 3.0)) * 0.35;
  float scroll = smoothstep(turno, turno + 0.3, uAbrir);
  float abre = clamp(max(max(flujo * 1.35, guia), scroll), 0.0, 1.0);

  float r = uCelda * mix(0.62 * sqrt(tono) * borde * uEntrada, 0.76, abre * step(0.02, borde));
  float a = 1.0 - smoothstep(r - 0.7, r + 0.7, length(px - c));
  a *= step(0.7, r);

  vec3 real = texture2D(tImagen, vec2(uvp.x, 1.0 - uvp.y)).rgb;
  vec3 col = mix(uTinta, real, smoothstep(0.25, 0.8, abre));

  // Esquinas redondeadas cuando ya es una ventana.
  vec2 q = abs(px - uRes * 0.5) - uRes * 0.5 + uRecorte;
  a *= 1.0 - smoothstep(-0.7, 0.7, length(max(q, 0.0)) - uRecorte);
  gl_FragColor = vec4(col * a, a);
}
`;

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export interface Trama {
  /** 0 = todo en puntos, 1 = captura completa. */
  abrir: number;
  /** Aparición de los puntos al cargar, 0 a 1. */
  entrada: number;
  destroy(): void;
}

export function trama(canvas: HTMLCanvasElement, src: string, tinta: string, celda = 10): Trama | null {
  let renderer: Renderer;
  try {
    renderer = new Renderer({ canvas, alpha: true, premultipliedAlpha: true, depth: false, dpr: Math.min(devicePixelRatio || 1, 1.5) });
  } catch {
    return null;
  }
  const gl = renderer.gl;
  if (!gl) return null;
  gl.clearColor(0, 0, 0, 0);

  const imagen = new Texture(gl, { generateMipmaps: true, minFilter: gl.LINEAR_MIPMAP_LINEAR, anisotropy: 4 });
  const img = new Image();
  let lista = false;
  img.onload = () => {
    imagen.image = img;
    lista = true;
  };
  img.src = src;

  const flow = new Flowmap(gl, { falloff: 0.26, dissipation: 0.965, size: 256 });
  const program = new Program(gl, {
    vertex,
    fragment,
    transparent: true,
    depthTest: false,
    uniforms: {
      tImagen: { value: imagen },
      tFlow: flow.uniform,
      uRes: { value: new Vec2() },
      uCelda: { value: 10 },
      uAbrir: { value: 0 },
      uEntrada: { value: 0 },
      uTiempo: { value: 0 },
      uRecorte: { value: 1 },
      uTinta: { value: rgb(tinta) },
      uGuia: { value: [0.5, 0.6, 0] },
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
    program.uniforms.uRes.value.set(gl.drawingBufferWidth, gl.drawingBufferHeight);
    program.uniforms.uCelda.value = Math.max(6, celda * Math.min(1, w / 1000)) * renderer.dpr;
    program.uniforms.uRecorte.value = 14 * renderer.dpr;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(caja);
  resize();

  const mouse = new Vec2(-1, -1);
  const vel = new Vec2();
  const antes = new Vec2();
  let tAntes = 0;
  let movido = false;
  let quieto = -1e4; // último movimiento sobre la imagen
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = 1 - (e.clientY - r.top) / r.height;
    mouse.set(x, y);
    const ahora = performance.now();
    const dt = Math.max(14, ahora - tAntes);
    // Aunque el movimiento sea lento, la ventana se abre: se fija un mínimo de fuerza.
    if (tAntes) vel.set((e.clientX - antes.x) / dt || 0.01, (e.clientY - antes.y) / dt || 0.01);
    const l = vel.len();
    if (l > 0 && l < 0.55) vel.scale(0.55 / l);
    antes.set(e.clientX, e.clientY);
    tAntes = ahora;
    movido = true;
    if (x > 0 && x < 1 && y > 0 && y < 1) quieto = ahora;
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  const estado: Trama = { abrir: 0, entrada: 0, destroy };
  let visible = true;
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(canvas);

  const t0 = performance.now();
  let fuerza = 0;
  let cuadro = 0;
  const loop = () => {
    cuadro = requestAnimationFrame(loop);
    if (!visible || document.hidden || !lista) return;
    const ahora = performance.now();
    const t = (ahora - t0) / 1000;
    if (!movido) vel.set(0, 0);
    movido = false;
    flow.mouse.copy(mouse);
    flow.velocity.lerp(vel, vel.len() ? 0.5 : 0.1);
    flow.update();
    const u = program.uniforms;
    const guiar = ahora - quieto > 2600 && estado.abrir < 0.05 && estado.entrada > 0.95;
    fuerza += ((guiar ? 1 : 0) - fuerza) * 0.03;
    u.uGuia.value = [0.5 + 0.33 * Math.sin(t * 0.32), 0.47 + 0.1 * Math.sin(t * 0.51 + 1), fuerza];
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
    window.removeEventListener('pointermove', onMove);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return estado;
}
