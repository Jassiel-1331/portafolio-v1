/**
 * Telón de puntos: un color que entra sobre el fondo con columnas de puntos que suben, cada una a su altura.
 *
 * `pos` va de 0 (transparente) a 1 (todo cubierto). Como el dibujo depende solo de ese número, el cambio se
 * puede interrumpir, acelerar o devolver en cualquier momento sin saltos.
 */
import { Mesh, Program, Renderer, Triangle } from 'ogl';
import { rgb } from './campo';

const vertex = /* glsl */ `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;

const fragment = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uTam;      // lienzo, en px del dispositivo
uniform float uEscala;  // px del dispositivo por px CSS
uniform float uCelda;   // lado de la celda de un punto, en px CSS
uniform float uPos;     // 0 a 1: avance del color
uniform vec3 uColor;
out vec4 color;

const float COLUMNA = 9.0;   // ancho de una columna, en celdas
const float DEGRADADO = 0.5; // tramo en que los puntos pasan de sueltos a cubrirlo todo
const float DESFASE = 0.55;  // cuánto puede adelantarse una columna a otra

void main() {
  vec2 p = gl_FragCoord.xy / uEscala;
  vec2 celda = floor(p / uCelda);
  float turno = fract(sin(floor(celda.x / COLUMNA) * 127.1 + 11.7) * 43758.5453);
  float frente = uPos * (1.0 + DEGRADADO + DESFASE) - turno * DESFASE;
  float y = (celda.y + 0.5) * uCelda * uEscala / uTam.y;
  float v = clamp((frente - y) / DEGRADADO, 0.0, 1.0);
  float radio = 0.76 * pow(v, 0.62);
  float borde = 0.75 / (uCelda * uEscala);
  float punto = smoothstep(radio + borde, radio - borde, length(fract(p / uCelda) - 0.5)) * step(0.015, v);
  color = vec4(uColor, 1.0) * punto;
}`;

/** Prepara el telón en el lienzo. Devuelve `null` si el navegador no tiene WebGL 2. */
export function telon(canvas: HTMLCanvasElement, color: string, celda = 11) {
  const caja = canvas.parentElement!;
  let renderer: Renderer;
  try {
    renderer = new Renderer({ canvas, dpr: Math.min(devicePixelRatio, 2), alpha: true, premultipliedAlpha: true, webgl: 2 });
  } catch {
    return null;
  }
  const { gl } = renderer;
  if (!gl || !(gl instanceof WebGL2RenderingContext)) return null;

  const u = {
    uTam: { value: [1, 1] },
    uEscala: { value: renderer.dpr },
    uCelda: { value: celda },
    uPos: { value: 0 },
    uColor: { value: rgb(color) },
  };
  const malla = new Mesh(gl, {
    geometry: new Triangle(gl),
    program: new Program(gl, { vertex, fragment, uniforms: u, depthTest: false }),
  });
  const pintar = () => renderer.render({ scene: malla });
  const medir = () => {
    const { width, height } = caja.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height);
    // OGL fija el tamaño en línea; aquí lo decide el CSS.
    canvas.style.width = canvas.style.height = '';
    u.uTam.value = [gl.canvas.width, gl.canvas.height];
    pintar();
  };
  const ro = new ResizeObserver(medir);
  ro.observe(caja);
  medir();

  return {
    get pos() {
      return u.uPos.value;
    },
    set pos(v: number) {
      u.uPos.value = v;
      pintar();
    },
    destroy() {
      ro.disconnect();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
