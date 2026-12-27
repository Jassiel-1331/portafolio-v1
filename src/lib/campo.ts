/**
 * Fondo de la presentación y del cierre: una escalera de luz dibujada con puntos (semitono) sobre azul marino.
 *
 * - Cada franja es un peldaño: el mismo dibujo, corrido un tramo fijo respecto a la franja de abajo, de modo
 *   que la luz sube de izquierda a derecha. Cada peldaño se desliza por turnos a una posición nueva y frena
 *   con suavidad, así que la escalera nunca se repite.
 * - La luz va del cobalto al celeste y, en el centro del peldaño, al hueso, con una segunda trama de puntos.
 * - El puntero empuja la franja que tiene debajo, y algo menos a sus vecinas, y enciende los puntos cercanos.
 * - En los bordes que se pidan, los puntos se achican hasta desaparecer: así el campo se disuelve en la
 *   sección vecina. Al bajar, la luz también se corre un poco de lado.
 *
 * La trama es la clásica de imprenta: en lo oscuro, puntos de luz; en lo claro, puntos de sombra.
 *
 * El lienzo está fijo en la ventana y la sección lo recorta (Campo.astro): al bajar, los puntos no se mueven y
 * lo que avanza es el borde donde se disuelven. Una trama tan regular que se desplaza a la velocidad del scroll
 * parece ir a saltos aunque el navegador no pierda un solo cuadro.
 */
import { Mesh, Program, RenderTarget, Renderer, Triangle } from 'ogl';
import { gsap } from 'gsap';

/** Franjas que se siguen por separado (alcanza para pantallas de unos 2000 px de alto). */
const FRANJAS = 20;

const vertex = /* glsl */ `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;

/** Primera pasada: la luz de cada punto. Se dibuja en una textura mínima, con un píxel por punto. */
const luces = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uTam;       // lienzo, en px CSS
uniform vec2 uCeldas;    // puntos a lo ancho y a lo alto
uniform float uCelda;    // lado de la celda de un punto, en px CSS
uniform float uFranja;   // alto de una franja, en px CSS
uniform float uTiempo;
uniform float uEntrada;  // 0 a 1: la luz sube por los peldaños
uniform float uBajada;   // scroll, en alturas de ventana
uniform vec2 uCaja;      // borde de arriba y de abajo de la sección, en px CSS del lienzo
uniform vec2 uDisuelve;  // alto de las zonas de esos bordes donde los puntos desaparecen, en px CSS
uniform vec3 uPuntero;   // x, y en px CSS y fuerza
uniform float uEmpuje[${FRANJAS}];
out vec4 color;

const float TAU = 6.2831853;

float azar(float a, float b) {
  return fract(sin(a * 127.1 + b * 311.7) * 43758.5453) * 2.0 - 1.0;
}
// Posición de una franja: va de un sitio al azar al siguiente, arranca rápido y frena despacio.
float recorrido(float fila) {
  float t = uTiempo / 5.2 + azar(fila, 3.0) * 0.5 + 0.5;
  float k = floor(t);
  float f = clamp((t - k) / 0.82, 0.0, 1.0);
  float e = mix(smoothstep(0.0, 1.0, f), 1.0 - pow(1.0 - f, 3.0), smoothstep(0.0, 0.35, f));
  return mix(azar(fila, k), azar(fila, k + 1.0), e);
}

void main() {
  // La trama parte del centro para que sea simétrica.
  vec2 celda = floor(gl_FragCoord.xy);
  vec2 c = vec2(uTam.x * 0.5 + (celda.x - uCeldas.x * 0.5 + 0.5) * uCelda, (celda.y + 0.5) * uCelda);
  float fila = floor(c.y / uFranja);
  int i = int(min(fila, ${FRANJAS - 1}.0));
  float x = c.x / uTam.x;

  // Corrimiento de cada peldaño: su sitio en la escalera, su propio recorrido y una ondulación lenta común.
  float salto = recorrido(fila) * 0.12 + sin(fila * 0.7 - uTiempo * 0.23) * 0.05;
  float vaiven = sin(uTiempo * 0.17) * 0.14;
  float onda = x * 1.12 + fila * 0.085 + uEmpuje[i] * 0.5 + vaiven + salto - 0.12 + uBajada * 0.22;
  float plena = smoothstep(-0.3, 0.74, cos(TAU * onda));
  // En las sombras aparece una segunda luz, más tenue: solo puntos, que crecen y se achican.
  float tenue = 0.52 * pow(0.5 + 0.5 * cos(TAU * (onda * 1.25 - 0.62 + salto * 0.6)), 2.2);
  float v = max(plena, tenue);

  // Entrada: la luz sube peldaño a peldaño, de abajo a la izquierda hacia arriba a la derecha.
  float turno = clamp(uEntrada * 1.7 - (1.0 - c.y / uTam.y) * 0.7, 0.0, 1.0);
  v *= smoothstep(0.0, 0.5, turno * 1.75 - x * 1.2);

  vec2 d = c - uPuntero.xy;
  v += uPuntero.z * 0.42 * exp(-dot(d, d) / 16000.0) * (1.0 - v);
  if (uDisuelve.x > 0.0) v *= smoothstep(0.0, uDisuelve.x, c.y - uCaja.x);
  if (uDisuelve.y > 0.0) v *= smoothstep(0.0, uDisuelve.y, uCaja.y - c.y);

  // Centro del peldaño: los puntos de hueso crecen sobre el celeste.
  float nucleo = 0.92 * smoothstep(0.55, 1.0, cos(TAU * onda)) * smoothstep(0.8, 1.0, v);
  color = vec4(v, nucleo, 0.0, 1.0);
}`;

/** Segunda pasada: cada píxel lee la luz de su punto y dibuja la trama. */
const trama = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uTam;
uniform vec2 uCeldas;
uniform float uEscala;   // px del dispositivo por px CSS
uniform float uCelda;
uniform sampler2D uLuces;
uniform vec3 uFondo;
uniform vec3 uMedio;
uniform vec3 uLuz;
uniform vec3 uBrillo;
out vec4 color;

void main() {
  vec2 p = vec2(gl_FragCoord.x / uEscala, uTam.y - gl_FragCoord.y / uEscala);
  vec2 q = (p - vec2(uTam.x * 0.5, 0.0)) / uCelda;
  vec2 luz = texelFetch(uLuces, ivec2(floor(q) + vec2(uCeldas.x * 0.5, 0.0)), 0).rg;
  float v = luz.r;
  float nucleo = luz.g;

  vec2 onda = cos(6.2831853 * q);
  float alto = 0.5 - 0.25 * (onda.x + onda.y); // 1 en el centro del punto
  float borde = 1.5 / (uCelda * uEscala);
  float punto = smoothstep(1.0 - v - borde, 1.0 - v + borde, alto);
  punto = mix(punto, 1.0, smoothstep(0.93, 0.99, v)) * smoothstep(0.012, 0.05, v);

  vec3 tinta = mix(uMedio * (0.45 + 0.9 * min(v * 1.8, 0.62)), uLuz, smoothstep(0.42, 0.8, v));
  float grano = smoothstep(1.0 - nucleo - borde, 1.0 - nucleo + borde, alto) * smoothstep(0.02, 0.06, nucleo);
  tinta = mix(tinta, uBrillo, mix(grano, 1.0, smoothstep(0.93, 0.99, nucleo)));
  color = vec4(mix(uFondo, tinta, punto), 1.0);
}`;

export const rgb = (hex: string) => {
  const n = parseInt(hex.trim().replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

interface Opciones {
  fondo: string;
  medio: string;
  luz: string;
  brillo: string;
  /** Alto de las zonas donde el campo se disuelve, en px. */
  arriba?: number;
  abajo?: number;
  /** Con movimiento reducido se dibuja un solo cuadro. */
  quieto?: boolean;
}

/** Dibuja el campo en el lienzo. Devuelve `null` si el navegador no tiene WebGL 2. */
export function campo(canvas: HTMLCanvasElement, { fondo, medio, luz, brillo, arriba = 0, abajo = 0, quieto = false }: Opciones) {
  const caja = canvas.parentElement!;
  let renderer: Renderer;
  try {
    // Con `alpha: false`, Chrome da el lienzo por opaco y a veces deja de pintar lo que hay alrededor.
    renderer = new Renderer({ canvas, dpr: Math.min(devicePixelRatio, 1.75), alpha: true, depth: false, webgl: 2 });
  } catch {
    return null;
  }
  const { gl } = renderer;
  if (!gl || !(gl instanceof WebGL2RenderingContext)) return null;

  // OGL solo reconoce arreglos normales como uniformes de varias posiciones.
  const empuje: number[] = new Array(FRANJAS).fill(0);
  const velocidad: number[] = new Array(FRANJAS).fill(0);
  const destino = new RenderTarget(gl, { width: 1, height: 1, depth: false, minFilter: gl.NEAREST });
  const u = {
    uTam: { value: [1, 1] },
    uCeldas: { value: [2, 1] },
    uEscala: { value: renderer.dpr },
    uCelda: { value: 9 },
    uFranja: { value: 104 },
    uTiempo: { value: 4 },
    uEntrada: { value: quieto ? 1 : 0 },
    uBajada: { value: 0 },
    uCaja: { value: [0, 1] },
    uDisuelve: { value: [arriba, abajo] },
    uPuntero: { value: [0, 0, 0] },
    uEmpuje: { value: empuje },
    uLuces: { value: destino.texture },
    uFondo: { value: rgb(fondo) },
    uMedio: { value: rgb(medio) },
    uLuz: { value: rgb(luz) },
    uBrillo: { value: rgb(brillo) },
  };
  const geometry = new Triangle(gl);
  const pasada = (fragment: string) =>
    new Mesh(gl, { geometry, program: new Program(gl, { vertex, fragment, uniforms: u, depthTest: false }) });
  const pasadas = [pasada(luces), pasada(trama)];
  const pintar = () => {
    const r = caja.getBoundingClientRect();
    u.uCaja.value = [r.top, r.bottom];
    renderer.render({ scene: pasadas[0], target: destino });
    renderer.render({ scene: pasadas[1] });
  };

  const medir = () => {
    const { clientWidth: ancho, clientHeight: alto } = canvas;
    if (!ancho || !alto) return;
    renderer.setSize(ancho, alto);
    // OGL fija el tamaño en línea; aquí lo decide el CSS.
    canvas.style.width = canvas.style.height = '';
    const celda = ancho < 700 ? 7.5 : 9;
    u.uTam.value = [ancho, alto];
    u.uCelda.value = celda;
    u.uFranja.value = celda * (ancho < 700 ? 10 : 11);
    u.uCeldas.value = [2 * Math.ceil(ancho / 2 / celda), Math.ceil(alto / celda)];
    destino.setSize(u.uCeldas.value[0], u.uCeldas.value[1]);
    // También sirve de calentamiento: sin este primer dibujo, la tarjeta gráfica prepara todo a mitad del scroll.
    pintar();
  };
  const ro = new ResizeObserver(medir);
  ro.observe(canvas);
  medir();

  let activo = false;

  // Puntero: posición suavizada y velocidad horizontal que empuja las franjas.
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
    u.uBajada.value = scrollY / innerHeight;

    const ptr = u.uPuntero.value;
    const sigue = 1 - Math.exp(-dt * 9);
    ptr[0] += (raton.x - ptr[0]) * sigue;
    ptr[1] += (raton.y - ptr[1]) * sigue;
    ptr[2] += ((raton.dentro ? 1 : 0) - ptr[2]) * (1 - Math.exp(-dt * 4));

    const dx = raton.dentro ? (raton.x - raton.antes) / (u.uTam.value[0] * 0.5) : 0;
    raton.antes = raton.x;
    const centro = raton.y / u.uFranja.value - 0.5;
    for (let i = 0; i < FRANJAS; i++) {
      const cerca = Math.exp(-((i - centro) ** 2) / 0.9);
      velocidad[i] += -dx * cerca * 5 - empuje[i] * 14 * dt;
      velocidad[i] *= Math.exp(-dt * 4.2);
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
