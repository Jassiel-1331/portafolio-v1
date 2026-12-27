/**
 * Telón de puntos: pasa de una cara a la siguiente con columnas de puntos que suben, cada una a su altura.
 *
 * Una cara es una imagen, un color o nada (transparente). `pos` es la posición en la lista de caras: 2 es la
 * tercera cara completa y 2.4, el paso de la tercera a la cuarta. Como todo depende de ese número, el cambio
 * se puede interrumpir, acelerar o devolver en cualquier momento sin saltos.
 */
import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl';
import { rgb } from './campo';

export type Cara = HTMLImageElement | string | null;

const vertex = /* glsl */ `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;

const fragment = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uTam;      // lienzo, en px del dispositivo
uniform float uEscala;  // px del dispositivo por px CSS
uniform float uCelda;   // lado de la celda de un punto, en px CSS
uniform float uPaso;    // 0 a 1: avance de la cara que entra
uniform sampler2D uImgA;
uniform sampler2D uImgB;
uniform vec4 uColA;     // color de la cara; con alfa -1 se usa la imagen
uniform vec4 uColB;
out vec4 color;

const float COLUMNA = 9.0;   // ancho de una columna, en celdas
const float DEGRADADO = 0.5; // tramo en que los puntos pasan de sueltos a cubrirlo todo
const float DESFASE = 0.55;  // cuánto puede adelantarse una columna a otra

vec4 cara(sampler2D img, vec4 col) {
  return col.a < 0.0 ? vec4(texture(img, gl_FragCoord.xy / uTam).rgb, 1.0) : vec4(col.rgb * col.a, col.a);
}

void main() {
  vec2 p = gl_FragCoord.xy / uEscala;
  vec2 celda = floor(p / uCelda);
  float turno = fract(sin(floor(celda.x / COLUMNA) * 127.1 + 11.7) * 43758.5453);
  float frente = uPaso * (1.0 + DEGRADADO + DESFASE) - turno * DESFASE;
  float y = (celda.y + 0.5) * uCelda * uEscala / uTam.y;
  float v = clamp((frente - y) / DEGRADADO, 0.0, 1.0);
  float radio = 0.76 * pow(v, 0.62);
  float borde = 0.75 / (uCelda * uEscala);
  float punto = smoothstep(radio + borde, radio - borde, length(fract(p / uCelda) - 0.5)) * step(0.015, v);
  color = mix(cara(uImgA, uColA), cara(uImgB, uColB), punto);
}`;

/** Prepara el telón en el lienzo. Devuelve `null` si el navegador no tiene WebGL 2. */
export function telon(canvas: HTMLCanvasElement, caras: Cara[], celda = 9) {
  const caja = canvas.parentElement!;
  let renderer: Renderer;
  try {
    renderer = new Renderer({ canvas, dpr: Math.min(devicePixelRatio, 2), alpha: true, premultipliedAlpha: true, webgl: 2 });
  } catch {
    return null;
  }
  const { gl } = renderer;
  if (!gl || !(gl instanceof WebGL2RenderingContext)) return null;

  const vacia = new Texture(gl);
  const lados = caras.map((c) => {
    if (c === null) return { img: vacia, col: [0, 0, 0, 0] };
    if (typeof c === 'string') return { img: vacia, col: [...rgb(c), 1] };
    const img = new Texture(gl, { generateMipmaps: true, minFilter: gl.LINEAR_MIPMAP_LINEAR, anisotropy: 4 });
    const lista = () => {
      img.image = c;
      pintar();
    };
    if (c.complete && c.naturalWidth) img.image = c;
    else c.addEventListener('load', lista, { once: true });
    return { img, col: [0, 0, 0, -1] };
  });

  const u = {
    uTam: { value: [1, 1] },
    uEscala: { value: renderer.dpr },
    uCelda: { value: celda },
    uPaso: { value: 0 },
    uImgA: { value: vacia },
    uImgB: { value: vacia },
    uColA: { value: [0, 0, 0, 0] },
    uColB: { value: [0, 0, 0, 0] },
  };
  const malla = new Mesh(gl, {
    geometry: new Triangle(gl),
    program: new Program(gl, { vertex, fragment, uniforms: u, depthTest: false }),
  });

  let pos = 0;
  let viva = true;
  const pintar = () => {
    if (!viva) return;
    const i = Math.min(lados.length - 2, Math.max(0, Math.floor(pos)));
    u.uPaso.value = Math.min(1, Math.max(0, pos - i));
    u.uImgA.value = lados[i].img;
    u.uColA.value = lados[i].col;
    u.uImgB.value = lados[i + 1].img;
    u.uColB.value = lados[i + 1].col;
    renderer.render({ scene: malla });
  };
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
      return pos;
    },
    set pos(v: number) {
      pos = v;
      pintar();
    },
    destroy() {
      viva = false;
      ro.disconnect();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
