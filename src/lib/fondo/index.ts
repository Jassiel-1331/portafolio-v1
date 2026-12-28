/** Une el fondo, los marcos y la trayectoria de cada página: los mide, los enciende al entrar en pantalla y los pinta. */
import { onPage, cadaCuadro, reducedMotion } from '../motion';
import { portada } from '../dibujos';
import { Escalera } from './escalera';
import { Luces } from './luces';
import { Marco } from './marco';

onPage(() => {
  const pagina = document.getElementById('contenido');
  if (!pagina) return;
  const quieto = reducedMotion();
  const marcos = [...pagina.querySelectorAll<HTMLElement>('[data-marco]')].map((el) => new Marco(el, quieto));
  const luces = new Luces(pagina, quieto);
  const elEscalera = pagina.querySelector<HTMLElement>('[data-escalera]');
  const escalera = elEscalera && new Escalera(elEscalera, quieto);
  const rotulos = [...pagina.querySelectorAll<HTMLElement>('[data-etapa]')];
  let modulo = 96;
  let etapa = -1;
  let fin = false;

  const medir = () => {
    if (fin) return;
    const columnas = Number(getComputedStyle(pagina).getPropertyValue('--n')) || 16;
    modulo = pagina.clientWidth / columnas;
    marcos.forEach((m) => m.medir(modulo));
    luces.medir(modulo, columnas < 16);
    escalera?.medir(modulo);
    // Si la trayectoria pasa a ser lista (pantalla angosta), sus textos ya no dependen de la línea.
    if (elEscalera && !elEscalera.clientWidth) pagina.querySelectorAll('[data-peldano]').forEach((p) => p.classList.add('visto'));
    pintar(performance.now(), true);
  };
  const pintar = (ahora: number, todo = false) => {
    luces.pintar(ahora, modulo);
    for (const m of marcos) if (m.empezado && (m.dentro || todo)) m.pintar(ahora);
    escalera?.pintar();
    if (rotulos.length && portada.etapa !== etapa) {
      etapa = portada.etapa;
      rotulos.forEach((r, i) => r.classList.toggle('va', i === etapa));
    }
  };

  const ojo = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        const m = marcos.find((x) => x.el === e.target)!;
        m.dentro = e.isIntersecting;
        if (e.intersectionRatio > 0.2 || e.intersectionRect.height > innerHeight * 0.3) m.empezar(performance.now());
      }
    },
    { threshold: [0, 0.1, 0.2, 0.3, 0.5] },
  );
  const oyentes = new AbortController();
  for (const m of marcos) {
    ojo.observe(m.el);
    m.el.addEventListener('pointerenter', () => m.rodear(performance.now()), { signal: oyentes.signal });
    // El formulario avisa de cuánto lleva completo y el borde lo refleja.
    m.el.addEventListener('avance', (e) => (m.meta = (e as CustomEvent<number>).detail), { signal: oyentes.signal });
    if (m.el.hasAttribute('data-avance')) m.meta = 0;
  }

  // Solo se vuelve a dibujar si cambia el ancho de la página o su alto (textos, apps de muestra que cargan tarde).
  let espera = 0;
  let tamano = '';
  const ro = new ResizeObserver(() => {
    const nuevo = `${pagina.clientWidth}x${pagina.scrollHeight}`;
    if (nuevo === tamano) return;
    const primera = !tamano;
    tamano = nuevo;
    window.clearTimeout(espera);
    if (primera) document.fonts.ready.then(medir);
    else espera = window.setTimeout(medir, 140);
  });
  ro.observe(pagina);

  const soltar = quieto ? null : cadaCuadro((t) => pintar(t));
  return () => {
    fin = true;
    window.clearTimeout(espera);
    soltar?.();
    ojo.disconnect();
    ro.disconnect();
    oyentes.abort();
  };
});
