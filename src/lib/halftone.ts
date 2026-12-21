/**
 * Trama de semitono del inicio, con OGL (WebGL mínimo) y su Flowmap.
 *
 * Una retícula de puntos cuyo tamaño sale de unas franjas verticales de luz que derivan despacio.
 * El puntero deja en el Flowmap una estela con su velocidad: los puntos de esa zona crecen,
 * se aclaran y la trama se desplaza un poco en la dirección del movimiento. La estela se disipa sola.
 * `fade` (0 a 1) atenúa la trama con el scroll y `spread` abre las franjas.
 * Sin WebGL, el lienzo queda vacío y el inicio sigue igual.
 */
import { Flowmap, Mesh, Program, Renderer, Triangle, Vec2 } from 'ogl';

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
uniform sampler2D tFlow;
uniform vec2 uRes;
uniform float uCell;
uniform float uTime;
uniform float uFade;
uniform float uSpread;
uniform vec3 uInk;
uniform vec3 uHot;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float band(float x, float at, float w) {
  float d = (x - at) / w;
  return exp(-d * d);
}

void main() {
  // Píxel en coordenadas con el origen arriba a la izquierda.
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 c = (floor(frag / uCell) + 0.5) * uCell;
  vec2 uv = c / uRes;

  // Estela del puntero en el centro de la celda: rg = velocidad, b = intensidad.
  vec3 flow = texture2D(tFlow, vec2(uv.x, 1.0 - uv.y)).rgb;
  float hot = clamp(flow.b * 1.15, 0.0, 1.0);
  vec2 p = uv - flow.rg * vec2(0.05, -0.05);

  float t = uTime;
  float s = 1.0 + uSpread * 2.5;
  float b = band(p.x, 0.74 + 0.03 * sin(t * 0.11), 0.07 * s)
          + 0.85 * band(p.x, 0.93 + 0.02 * sin(t * 0.07 + 1.0), 0.035 * s)
          + 0.6 * band(p.x, 0.56 + 0.04 * sin(t * 0.09 + 2.0), 0.022 * s)
          + 0.3 * band(p.x, 0.2 + 0.03 * sin(t * 0.05 + 3.0), 0.05 * s);
  float n = noise(vec2(p.x * 7.0, p.y * 2.5 - t * 0.06));
  float level = (0.12 + b * (0.5 + 0.5 * n)) * smoothstep(1.0, 0.05, uv.y);

  float v = clamp(level * uFade + hot * 0.55, 0.0, 1.0);
  float r = v * 0.5 * uCell * 0.92;
  float a = (1.0 - smoothstep(r - 0.75, r + 0.75, length(frag - c))) * step(0.9, r);
  vec3 col = mix(uInk, uHot, hot);
  gl_FragColor = vec4(col * a, a);
}
`;

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export interface Halftone {
  /** Atenuación general, 0 a 1. */
  fade: number;
  /** Apertura de las franjas, 0 a 1. */
  spread: number;
  destroy(): void;
}

export function halftone(canvas: HTMLCanvasElement, opts: { cell?: number; ink?: string; hot?: string } = {}): Halftone | null {
  let renderer: Renderer;
  try {
    renderer = new Renderer({ canvas, alpha: true, premultipliedAlpha: true, depth: false, dpr: Math.min(devicePixelRatio || 1, 1.75) });
  } catch {
    return null;
  }
  const gl = renderer.gl;
  if (!gl) return null;
  gl.clearColor(0, 0, 0, 0);

  const flowmap = new Flowmap(gl, { falloff: 0.16, dissipation: 0.955, size: 256 });
  const program = new Program(gl, {
    vertex,
    fragment,
    transparent: true,
    depthTest: false,
    uniforms: {
      tFlow: flowmap.uniform,
      uRes: { value: new Vec2() },
      uCell: { value: 9 },
      uTime: { value: 0 },
      uFade: { value: 1 },
      uSpread: { value: 0 },
      uInk: { value: rgb(opts.ink ?? '#3f6177') },
      uHot: { value: rgb(opts.hot ?? '#cdeeff') },
    },
  });
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

  // OGL fija el tamaño del lienzo en línea; se mide el contenedor y el CSS sigue mandando.
  const box = canvas.parentElement ?? canvas;
  const resize = () => {
    const w = box.clientWidth;
    const h = box.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    canvas.style.removeProperty('width');
    canvas.style.removeProperty('height');
    flowmap.aspect = w / h;
    program.uniforms.uRes.value.set(gl.drawingBufferWidth, gl.drawingBufferHeight);
    program.uniforms.uCell.value = (opts.cell ?? 9) * renderer.dpr;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(box);
  resize();

  // Velocidad del puntero en unidades del lienzo por milisegundo, como en el ejemplo de OGL.
  const mouse = new Vec2(-1, -1);
  const velocity = new Vec2();
  let lastTime = 0;
  const last = new Vec2();
  let moved = false;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = 1 - (e.clientY - r.top) / r.height;
    mouse.set(x, y);
    const now = performance.now();
    if (lastTime) {
      const dt = Math.max(14, now - lastTime);
      velocity.set(((e.clientX - last.x) / dt) * 0.9, ((e.clientY - last.y) / dt) * 0.9);
    }
    last.set(e.clientX, e.clientY);
    lastTime = now;
    moved = true;
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  const state: Halftone = { fade: 1, spread: 0, destroy };
  let visible = true;
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(canvas);

  const t0 = performance.now();
  let frame = 0;
  const loop = () => {
    frame = requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    if (!moved) velocity.set(0, 0);
    moved = false;
    flowmap.mouse.copy(mouse);
    flowmap.velocity.lerp(velocity, velocity.len() ? 0.5 : 0.1);
    flowmap.update();
    program.uniforms.uTime.value = (performance.now() - t0) / 1000;
    program.uniforms.uFade.value = state.fade;
    program.uniforms.uSpread.value = state.spread;
    renderer.render({ scene: mesh });
  };
  loop();

  function destroy() {
    cancelAnimationFrame(frame);
    ro.disconnect();
    io.disconnect();
    window.removeEventListener('pointermove', onMove);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return state;
}
