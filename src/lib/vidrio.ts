/**
 * Persiana de vidrio: láminas verticales que giran delante de una luz. Es el fondo de la presentación y del cierre.
 *
 * - Detrás hay un arco de luz que sube despacio de izquierda a derecha, del cobalto al celeste y al hueso.
 * - Cada lámina es una lente: refracta el arco, lo corre de altura y separa un poco sus colores. Con brillo en
 *   un lado, sombra en el otro y un canto que se ilumina al girar, se ve como una pieza con volumen.
 * - Todo lo que pasa se cuenta con el giro. De canto, una lámina es solo una línea de luz; de frente, un cristal
 *   completo. Al entrar se cierran una tras otra, al bajar se abren y dejan paso a la sección siguiente, y el
 *   puntero las empuja como una mano que recorre la persiana.
 *
 * El lienzo está fijo en la ventana y la sección lo recorta (Vidrio.astro). Las láminas son verticales, así que
 * al bajar no se desplaza ningún dibujo: solo avanzan sus puntas.
 */
import { Mesh, Program, Renderer, Triangle } from 'ogl';
import { gsap } from 'gsap';

/** Láminas que se siguen por separado (alcanza para pantallas de unos 4600 px de ancho). */
const LAMINAS = 64;
/** Giro de una lámina abierta del todo, en radianes: casi de canto. */
const ABIERTA = 1.5;

const vertex = /* glsl */ `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;

const fragment = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uTam;        // lienzo, en px CSS
uniform float uEscala;    // px del dispositivo por px CSS
uniform float uLamina;    // ancho de una lámina, en px CSS
uniform float uTiempo;
uniform float uEntrada;   // 0 a 1: la luz se enciende
uniform float uSubida;    // cuánto sube la luz con el scroll, en alturas de ventana
uniform vec2 uCaja;       // borde de arriba y de abajo de la sección, en px CSS del lienzo
uniform vec2 uPuntas;     // cuánto se separan de esos bordes las puntas de las láminas, en px CSS
uniform vec4 uPlaca;      // panel que va delante: izquierda, arriba, derecha y abajo, en px CSS
uniform vec3 uPuntero;    // x, y en px CSS y fuerza
uniform float uGiro[${LAMINAS}];
uniform vec3 uFondo;
uniform vec3 uMedio;
uniform vec3 uLuz;
uniform vec3 uBrillo;
out vec4 color;

const float GRUESO = 7.0; // canto del vidrio, en px CSS

float azar(float a) {
  return fract(sin(a * 127.1 + 311.7) * 43758.5453);
}

// Luz que hay detrás del vidrio. "difusa" ensancha los bordes, como al otro lado de un cristal esmerilado.
float luz(vec2 p, float difusa) {
  vec2 q = vec2(p.x - uTam.x * 0.5, p.y) / uTam.y;
  vec2 centro = vec2(0.3 + 0.16 * sin(uTiempo * 0.13), 1.62 + 0.05 * sin(uTiempo * 0.19) - uSubida);
  vec2 d = q - centro;
  float r = length(d) - 1.3 + (1.0 - uEntrada) * 0.5;
  float fuera = exp(-max(r, 0.0) * max(r, 0.0) / (0.016 + difusa));
  float dentro = exp(-min(r, 0.0) * min(r, 0.0) / (0.1 + difusa));
  float reparto = 0.66 + 0.34 * cos(d.x / max(length(d), 0.01) * 2.8 - 0.5 + sin(uTiempo * 0.21) * 0.9);
  float v = fuera * dentro * reparto * 1.12;
  // Un segundo arco, tenue y al revés, para que la zona oscura no quede vacía.
  vec2 e = q - vec2(-0.75 + 0.1 * sin(uTiempo * 0.11), -0.95);
  float s = length(e) - 1.12;
  v += 0.3 * exp(-s * s / (0.03 + difusa)) * (0.6 + 0.4 * sin(uTiempo * 0.27 + e.x * 2.0));
  vec2 m = p - uPuntero.xy;
  v += uPuntero.z * 0.3 * exp(-dot(m, m) / 26000.0);
  return v * smoothstep(0.0, 0.6, uEntrada);
}

vec3 tono(float v) {
  vec3 c = mix(uFondo, uMedio * 0.62, smoothstep(0.02, 0.42, v));
  c = mix(c, uMedio * 1.05, smoothstep(0.3, 0.56, v));
  c = mix(c, uLuz, smoothstep(0.5, 0.8, v));
  return mix(c, uBrillo, smoothstep(0.86, 1.1, v));
}

float caja(vec2 p, vec2 medio, float r) {
  vec2 q = abs(p) - medio + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x / uEscala, uTam.y - gl_FragCoord.y / uEscala);
  float n = floor(p.x / uLamina);
  float eje = (n + 0.5) * uLamina;
  float giro = uGiro[int(clamp(n, 0.0, ${LAMINAS - 1}.0))];
  float s = sin(giro);
  float c = cos(giro);

  // Cara y canto, uno al lado del otro.
  float canto = GRUESO * abs(s);
  float cara = max(0.5 * (uLamina - 1.5) * c, 0.0);
  float medio = cara + canto * 0.5;
  float x = p.x - eje + sign(s) * canto * 0.5;

  float arriba = uPuntas.x > 0.0 ? uCaja.x + 28.0 + azar(n + 7.0) * uPuntas.x : -60.0;
  float abajo = uPuntas.y > 0.0 ? uCaja.y - azar(n) * uPuntas.y * 0.72 : uTam.y + 60.0;
  float sd = caja(vec2(p.x - eje, p.y - 0.5 * (arriba + abajo)), vec2(medio, 0.5 * (abajo - arriba)), min(medio, 12.0));
  float forma = smoothstep(0.5, -0.5, sd * uEscala);

  // Detrás del panel el vidrio es esmerilado: no se ven las láminas, solo su luz, siempre azul.
  float placa = smoothstep(1.0, -1.0, caja(p - 0.5 * (uPlaca.xy + uPlaca.zw), 0.5 * (uPlaca.zw - uPlaca.xy), 16.0));
  if (placa >= 1.0) {
    color = vec4(tono(luz(p, 0.09) * 0.62), 1.0);
    return;
  }
  if (forma <= 0.0 && placa <= 0.0) {
    color = vec4(0.0);
    return;
  }

  float corre = (azar(n * 3.0 + 1.0) - 0.5) * 46.0;
  vec3 tinte;
  if (abs(x) <= cara) {
    // La cara es convexa: invierte y aprieta lo que hay detrás.
    float u = x / max(cara, 0.001);
    vec2 q = vec2(eje - u * uLamina * 1.5 + s * uLamina * 2.6, p.y + s * 120.0 + corre);
    float borde = u * u;
    float separa = uLamina * (0.05 + 0.22 * borde) * sign(u + 0.0001);
    float v = luz(q, 0.0);
    tinte = vec3(tono(luz(q + vec2(separa, 0.0), 0.0)).r, tono(v).g, tono(luz(q - vec2(separa, 0.0), 0.0)).b);
    // El borde grueso del cristal devuelve la luz del lado contrario.
    float grueso = smoothstep(0.62, 0.8, u) * (1.0 - smoothstep(0.9, 1.0, u));
    tinte = mix(tinte, tono(luz(vec2(eje + uLamina * 1.9 + s * uLamina * 2.0, q.y - 64.0), 0.01)), 0.55 * grueso);
    // Volumen: sombra azul hacia un lado, brillo fino hacia el otro y reflejo cuando gira.
    tinte *= mix(vec3(1.0), vec3(0.34, 0.5, 0.78), smoothstep(-0.2, 1.0, u));
    tinte += uMedio * 0.07 * (1.0 - borde);
    float filo = exp(-pow((u + 0.86) / 0.07, 2.0));
    tinte += uLuz * filo * (0.1 + 0.4 * v);
    tinte += uLuz * 0.2 * pow(1.0 - c, 1.5);
  } else {
    float v = luz(vec2(eje, p.y + corre), 0.02);
    tinte = mix(uMedio * 0.7, mix(uLuz, uBrillo, smoothstep(0.4, 0.9, v)), 0.25 + 0.75 * smoothstep(0.02, 0.6, v));
  }
  // Las puntas están pulidas: el contorno recoge luz.
  tinte += uLuz * 0.3 * smoothstep(-4.5, -0.5, sd) * step(abs(x), cara) * smoothstep(30.0, 0.0, min(abs(p.y - arriba), abs(abajo - p.y)));

  // Un grano mínimo evita que los degradados se vean en bandas.
  tinte += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 200.0;
  color = vec4(clamp(tinte, 0.0, 1.0), 1.0) * forma;
}`;

export const rgb = (hex: string) => {
  const n = parseInt(hex.trim().replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
/** Ancho de una lámina, en px. Se ajusta para que en la ventana quepa un número entero de láminas. */
export const anchoLamina = (ventana: number) => ventana / Math.min(LAMINAS, Math.round(ventana / (ventana < 700 ? 44 : 72)));
const entre = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (v: number) => v * v * (3 - 2 * v);

interface Opciones {
  fondo: string;
  medio: string;
  luz: string;
  brillo: string;
  /** Cuánto se separan las puntas de las láminas del borde de arriba y del de abajo, en px. */
  arriba?: number;
  abajo?: number;
  /** Panel que va delante del vidrio. */
  placa?: Element | null;
  /** Las láminas se cierran al llegar la sección (cierre) en vez de abrirse al salir (presentación). */
  llega?: boolean;
  /** Con movimiento reducido solo se redibuja al bajar. */
  quieto?: boolean;
}

/** Dibuja la persiana en el lienzo. Devuelve `null` si el navegador no tiene WebGL 2. */
export function vidrio(
  canvas: HTMLCanvasElement,
  { fondo, medio, luz, brillo, arriba = 0, abajo = 0, placa = null, llega = false, quieto = false }: Opciones,
) {
  const caja = canvas.parentElement!;
  let renderer: Renderer;
  try {
    // Con `alpha: false`, Chrome da el lienzo por opaco y a veces deja de pintar lo que hay alrededor.
    renderer = new Renderer({ canvas, dpr: Math.min(devicePixelRatio, 1.75), alpha: true, premultipliedAlpha: true, depth: false, webgl: 2 });
  } catch {
    return null;
  }
  const { gl } = renderer;
  if (!gl || !(gl instanceof WebGL2RenderingContext)) return null;

  // OGL solo reconoce arreglos normales como uniformes de varias posiciones.
  const giro: number[] = new Array(LAMINAS).fill(0);
  const empuje: number[] = new Array(LAMINAS).fill(0);
  const velocidad: number[] = new Array(LAMINAS).fill(0);
  const u = {
    uTam: { value: [1, 1] },
    uEscala: { value: renderer.dpr },
    uLamina: { value: 72 },
    uTiempo: { value: 4 },
    uEntrada: { value: quieto ? 1 : 0 },
    uSubida: { value: 0 },
    uCaja: { value: [0, 1] },
    uPuntas: { value: [arriba, abajo] },
    uPlaca: { value: [0, 0, 0, 0] },
    uPuntero: { value: [0, 0, 0] },
    uGiro: { value: giro },
    uFondo: { value: rgb(fondo) },
    uMedio: { value: rgb(medio) },
    uLuz: { value: rgb(luz) },
    uBrillo: { value: rgb(brillo) },
  };
  const malla = new Mesh(gl, {
    geometry: new Triangle(gl),
    program: new Program(gl, { vertex, fragment, uniforms: u, depthTest: false }),
  });

  const pintar = () => {
    const [ancho, alto] = u.uTam.value;
    const r = caja.getBoundingClientRect();
    u.uCaja.value = [r.top, r.bottom];
    if (placa) {
      const b = placa.getBoundingClientRect();
      u.uPlaca.value = [b.left, b.top, b.right, b.bottom];
    }
    // Avance de la sección: al salir, o al llegar desde abajo.
    const avance = llega ? 1 - entre((alto - r.top) / (alto * 0.8)) : entre(-r.top / (alto * 0.72));
    u.uSubida.value = llega ? 0.24 - avance * 0.4 : avance * 0.24;
    const t = u.uTiempo.value;
    const { value: entrada } = u.uEntrada;
    for (let i = 0; i < LAMINAS; i++) {
      const lugar = entre(((i + 0.5) * u.uLamina.value) / ancho); // 0 a la izquierda, 1 a la derecha
      const cerrada = suave(entre(entrada * 2 - lugar));
      const abre = quieto ? 0 : Math.max(1 - cerrada, suave(entre(avance * 1.6 - (1 - lugar) * 0.6)));
      const vaiven = quieto ? 0.18 * Math.sin(i * 0.5) : 0.24 * Math.sin(t * 0.42 + i * 0.38) + 0.1 * Math.sin(t * 0.23 - i * 0.9);
      const libre = entre(vaiven + empuje[i], -1.3, 1.3);
      giro[i] = libre + (ABIERTA - libre) * abre;
    }
    renderer.render({ scene: malla });
  };

  const medir = () => {
    const { clientWidth: ancho, clientHeight: alto } = canvas;
    if (!ancho || !alto) return;
    renderer.setSize(ancho, alto);
    // OGL fija el tamaño en línea; aquí lo decide el CSS.
    canvas.style.width = canvas.style.height = '';
    u.uTam.value = [ancho, alto];
    u.uLamina.value = anchoLamina(ancho);
    // Las láminas de la sección clara (global.css) usan la misma medida.
    document.documentElement.style.setProperty('--lamina', `${u.uLamina.value}px`);
    // También sirve de calentamiento: sin este primer dibujo, la tarjeta gráfica prepara todo a mitad del scroll.
    pintar();
  };
  const ro = new ResizeObserver(medir);
  ro.observe(canvas);
  medir();

  let activo = false;

  // Puntero: posición suavizada y velocidad horizontal que empuja las láminas.
  const raton = { x: 0, y: 0, antes: 0, dentro: false };
  const mover = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !activo) return;
    raton.x = e.clientX;
    raton.y = e.clientY;
    if (!raton.dentro) {
      raton.antes = raton.x;
      u.uPuntero.value[0] = raton.x;
      u.uPuntero.value[1] = raton.y;
    }
    raton.dentro = true;
  };
  const salir = () => (raton.dentro = false);

  const paso = (_: number, ms: number) => {
    const dt = Math.min(ms / 1000, 0.05);
    u.uTiempo.value += dt;

    const ptr = u.uPuntero.value;
    const sigue = 1 - Math.exp(-dt * 9);
    ptr[0] += (raton.x - ptr[0]) * sigue;
    ptr[1] += (raton.y - ptr[1]) * sigue;
    ptr[2] += ((raton.dentro ? 1 : 0) - ptr[2]) * (1 - Math.exp(-dt * 4));

    const dx = raton.dentro ? (raton.x - raton.antes) / u.uLamina.value : 0;
    raton.antes = raton.x;
    const centro = raton.x / u.uLamina.value - 0.5;
    for (let i = 0; i < LAMINAS; i++) {
      const cerca = Math.exp(-((i - centro) ** 2) / 1.6);
      velocidad[i] += dx * cerca * 3.2 - empuje[i] * 26 * dt;
      velocidad[i] *= Math.exp(-dt * 3.4);
      empuje[i] += velocidad[i] * dt;
    }
    pintar();
  };
  // Se dibuja en el reloj de GSAP, justo después de que Lenis mueva la página: borde y scroll van a la par.
  // Fuera de pantalla no gasta nada, y con movimiento reducido solo se redibuja al bajar.
  const andar = () => (quieto ? addEventListener('scroll', pintar, { passive: true }) : gsap.ticker.add(paso));
  const parar = () => (quieto ? removeEventListener('scroll', pintar) : gsap.ticker.remove(paso));
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting === activo) return;
    activo = e.isIntersecting;
    if (activo) andar();
    else parar();
  });
  io.observe(caja);
  if (!quieto) {
    addEventListener('pointermove', mover, { passive: true });
    document.documentElement.addEventListener('pointerleave', salir);
  }

  return {
    get entrada() {
      return u.uEntrada.value;
    },
    set entrada(v: number) {
      u.uEntrada.value = v;
    },
    destroy() {
      parar();
      io.disconnect();
      ro.disconnect();
      removeEventListener('pointermove', mover);
      document.documentElement.removeEventListener('pointerleave', salir);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
