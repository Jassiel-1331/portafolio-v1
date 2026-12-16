/** Datos de Mission Control tomados de la app real (proyectos de demostración del propio Einer). */

export const proyectos = [
  { name: 'PAGINA DE CINE', tone: 'ok', curso: 0, revisar: 0, pend: 0, hechas: 2, fecha: '12/4/2026', nota: 'Entrega aprobada y fusionada en master' },
  { name: 'Cartelera de cine', tone: 'ok', curso: 0, revisar: 0, pend: 0, hechas: 1, fecha: '12/5/2026', nota: 'Entrega aprobada y fusionada en main' },
  { name: 'Pomodoro (demo)', tone: 'warn', curso: 0, revisar: 1, pend: 0, hechas: 2, fecha: '12/7/2026', nota: 'Lista para tu revisión' },
] as const;

export const stats = [
  { n: 0, label: 'en marcha', icon: 'gear' },
  { n: 1, label: 'esperan tu visto bueno', icon: 'decide' },
  { n: 0, label: 'necesitan ayuda', icon: 'radar' },
  { n: 5, label: 'terminadas', icon: 'done' },
] as const;

export type AgentId = 'planifica' | 'programa' | 'prueba' | 'revisa' | 'decides';

export const equipo: Array<{ id: AgentId; name: string; d: string }> = [
  { id: 'planifica', name: 'Planifica', d: 'Lee el proyecto y piensa cómo resolver la tarea.' },
  { id: 'programa', name: 'Programa', d: 'Escribe los cambios en una copia aparte de tu proyecto.' },
  { id: 'prueba', name: 'Prueba', d: 'Comprueba que todo siga funcionando.' },
  { id: 'revisa', name: 'Revisa', d: 'Otro agente revisa el trabajo con ojo crítico.' },
  { id: 'decides', name: 'Tú decides', d: 'Revisas el resultado y decides si se queda.' },
];

export const tareas = {
  toca: [{ t: 'Resumen del día', d: 'Muestra bajo el temporizador cuántos pomodoros y minutos llevas hoy.', fecha: '12/7/2026' }],
  hechas: [
    { t: 'Descanso largo y aviso sonoro', d: 'Cada cuatro pomodoros el descanso dura 15 minutos en vez de 5.', fecha: '12/7/2026' },
    { t: 'Construir la primera versión', d: 'Construye un temporizador Pomodoro para estudiar: ciclos de 25 y 5.', fecha: '12/7/2026' },
  ],
};

/** Diff que se escribe en el panel "Cambios" (extracto real de la tarea "Base técnica"). */
export type DiffLine = { k: 'file' | 'hunk' | 'add' | 'del' | 'ctx'; t: string };
export const diff: DiffLine[] = [
  { k: 'file', t: 'cineapp/.gitignore' },
  { k: 'ctx', t: ' dist' },
  { k: 'add', t: '+coverage' },
  { k: 'ctx', t: ' *.local' },
  { k: 'add', t: '+*.log' },
  { k: 'add', t: '+# Variables de entorno' },
  { k: 'add', t: '+.env' },
  { k: 'add', t: '+!.env.example' },
  { k: 'file', t: 'cineapp/eslint.config.js' },
  { k: 'hunk', t: '@@ -0,0 +1,39 @@' },
  { k: 'add', t: "+import js from '@eslint/js'" },
  { k: 'add', t: "+import globals from 'globals'" },
  { k: 'add', t: "+import tseslint from 'typescript-eslint'" },
  { k: 'add', t: "+import reactHooks from 'eslint-plugin-react-hooks'" },
  { k: 'add', t: '+export default tseslint.config(' },
  { k: 'add', t: "+  { ignores: ['dist', 'coverage'] }," },
  { k: 'add', t: "+  { files: ['**/*.{ts,tsx}'] }," },
  { k: 'add', t: '+)' },
];
