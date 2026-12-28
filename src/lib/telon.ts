/**
 * Telón de láminas: un color que entra sobre el fondo como una persiana que se cierra. Usa las mismas láminas que
 * el vidrio de la presentación (src/lib/vidrio.ts), en el mismo sitio de la ventana.
 *
 * `pos` va de 0 (transparente) a 1 (todo cubierto). Como el dibujo depende solo de ese número, el cambio se
 * puede interrumpir, acelerar o devolver en cualquier momento sin saltos.
 */
import { Mesh, Program, Renderer, Triangle } from 'ogl';
import { anchoLamina, rgb } from './vidrio';

const vertex = /* glsl */ `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;

const fragment = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uTam;      // lienzo, en px CSS
uniform float uEscala;  // px del dispositivo por px CSS
uniform float uLamina;  // ancho de una lámina, en px CSS
uniform float uPos;     // 0 a 1: avance del color
uniform vec3 uColor;
uniform vec3 uLuz;
out vec4 color;

const float DESFASE = 0.6; // cuánto tarda en empezar la última lámina respecto a la primera
const float GRUESO = 5.0;  // canto, en px CSS

void main() {
  vec2 p = vec2(gl_FragCoord.x / uEscala, uTam.y - gl_FragCoord.y / uEscala);
  float n = floor(p.x / uLamina);
  float x = p.x - (n + 0.5) * uLamina;
  float lugar = (n + 0.5) * uLamina / uTam.x;

  // Cada lámina pasa de canto (una línea) a frente (todo su ancho).
  float a = clamp(uPos * (1.0 + DESFASE) - lugar * DESFASE, 0.0, 1.0);
  float giro = (1.0 - a * a * (3.0 - 2.0 * a)) * 1.5708;
  float s = sin(giro);
  float canto = GRUESO * s * smoothstep(0.0, 0.12, a);
  float cara = 0.5 * uLamina * cos(giro) + step(0.999, a);
  float medio = cara + canto * 0.5;
  float forma = smoothstep(0.5, -0.5, (abs(x) - medio) * uEscala) * step(0.001, a); // sin empezar no hay ni línea

  float u = clamp((x + canto * 0.5) / max(cara, 0.001), -1.0, 1.0);
  vec3 tinte = uColor + uLuz * s * (0.05 + 0.3 * exp(-pow((u + 0.8) / 0.16, 2.0)));
  tinte = mix(tinte, uLuz, smoothstep(-0.5, 0.5, (x + canto * 0.5 - cara) * uEscala) * step(0.01, s));
  color = vec4(tinte, 1.0) * forma;
}`;

/** Prepara el telón en el lienzo. Devuelve `null` si el navegador no tiene WebGL 2. */
export function telon(canvas: HTMLCanvasElement, color: string, luz: string) {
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
    uLamina: { value: 72 },
    uPos: { value: 0 },
    uColor: { value: rgb(color) },
    uLuz: { value: rgb(luz) },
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
    u.uTam.value = [width, height];
    u.uLamina.value = anchoLamina(width);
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
