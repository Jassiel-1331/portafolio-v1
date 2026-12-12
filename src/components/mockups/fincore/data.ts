/**
 * Datos del caso real que resuelve FinCore: Industrias Plásticas Altamira, S.A. (caso de estudio, parcial n.º 3).
 * Cifras tomadas de las pantallas del sistema desplegado, en USD.
 */
export const empresa = 'Industrias Plásticas Altamira, S.A.';

/** Ruta del caso: los 7 pasos del menú. `screen` es la pantalla del mockup que lo muestra, si la hay. */
export const ruta = [
  { n: 1, corto: 'Captura', largo: 'Captura de datos', screen: 1 },
  { n: 2, corto: 'Resultados', largo: 'Estado de resultados', screen: null },
  { n: 3, corto: 'Balance', largo: 'Balance general', screen: null },
  { n: 4, corto: 'Flujo', largo: 'Flujo de efectivo', screen: 4 },
  { n: 5, corto: 'Razones', largo: 'Razones financieras', screen: 3 },
  { n: 6, corto: 'Horiz. y vert.', largo: 'Horizontal y vertical', screen: 2 },
  { n: 7, corto: 'Indicadores', largo: 'Indicadores complementarios', screen: null },
] as const;

export const kpis = [
  { label: 'Ventas netas 2025', value: 9_311_000, foot: '2024 · 8,575,000.00', delta: '▲ 8.6 %', good: true },
  { label: 'Utilidad neta 2025', value: 208_500, foot: 'UPA $1.04', delta: '▼ 54.5 %', good: false },
  { label: 'Costo de la política de crédito 2025', value: 131_125, foot: 'Cobranza 50.1 días', delta: 'Industria 45 días', good: null },
];

/** Frente a la industria 2025: valor de la empresa contra el promedio de la industria. */
export const industria = [
  { name: 'Margen de utilidad', v: 2.2, ind: 4.5, unit: '%', bad: true },
  { name: 'Rotación del inventario', v: 6.47, ind: 7.0, unit: 'veces', bad: false },
  { name: 'Razón circulante', v: 1.69, ind: 1.9, unit: 'veces', bad: true },
  { name: 'Deudas a activos totales', v: 55.1, ind: 50.0, unit: '%', bad: true },
];

/** Balanza de comprobación 2025 (primeras cuentas del activo circulante). d = debe, h = haber. */
export const balanza = [
  { code: '1.1.01', name: 'Caja y bancos', d: 337_750, h: 0 },
  { code: '1.1.02', name: 'Valores negociables', d: 60_000, h: 0 },
  { code: '1.1.03', name: 'Cuentas por cobrar', d: 1_335_000, h: 0 },
  { code: '1.1.04', name: 'Estimación para cuentas incobrables', d: 0, h: 40_000 },
  { code: '1.1.05', name: 'Inventario de materia prima', d: 540_000, h: 0 },
  { code: '1.1.06', name: 'Inventario de productos en proceso', d: 165_000, h: 0 },
  { code: '1.1.07', name: 'Inventario de productos terminados', d: 735_000, h: 0 },
];
export const cuadre = { activo: 7_793_750, pasivoCapital: 7_793_750, utilidad: 208_500, retIni: 1_976_250, retFin: 2_101_750 };

/** Análisis vertical: estado de resultados como % de ventas netas y balance como % del activo total. */
export const verticalER = [
  { name: 'Costo de ventas', a: 65.0, b: 67.4 },
  { name: 'Utilidad bruta', a: 35.0, b: 32.6 },
  { name: 'Gastos de operación', a: 25.9, b: 27.1 },
  { name: 'UAII', a: 9.1, b: 5.6 },
  { name: 'Utilidad antes de impuestos', a: 7.1, b: 3.0 },
  { name: 'Utilidad neta', a: 5.3, b: 2.2 },
];
export const verticalBG = [
  { name: 'Activos circulantes', a: 40.2, b: 41.1 },
  { name: 'Activos fijos netos', a: 53.4, b: 52.9 },
  { name: 'Otros activos', a: 6.4, b: 6.0 },
  { name: 'Pasivos circulantes', a: 22.3, b: 24.3 },
  { name: 'Pasivos a largo plazo', a: 29.3, b: 30.8 },
  { name: 'Capital contable', a: 48.3, b: 44.9 },
];
export const horizontal = [
  { name: 'Ventas netas', v: '+8.6 %', good: true },
  { name: 'Costo de ventas', v: '+12.5 %', good: false },
  { name: 'Utilidad bruta', v: '+1.3 %', good: true },
  { name: 'Utilidad neta', v: '−54.5 %', good: false },
];

/** Razones financieras 2025 frente a 2024 y a la industria. s: 'debajo' | 'cerca'. */
export type Razon = { n: number; name: string; f: string; a: string; b: string; ind: string; s: 'debajo' | 'cerca'; c: string };
export const razonesA: Razon[] = [
  { n: 1, name: 'Margen de utilidad', f: 'UN / VENTAS', a: '5.3 %', b: '2.2 %', ind: '4.5 %', s: 'debajo', c: 'Inferior al promedio' },
  { n: 2, name: 'Rendimiento sobre los activos', f: 'UN / AT', a: '6.6 %', b: '2.7 %', ind: '5.5 %', s: 'debajo', c: 'Inferior al promedio' },
  { n: 3, name: 'Rendimiento sobre el capital', f: 'UN / PAT', a: '13.6 %', b: '5.9 %', ind: '11.5 %', s: 'debajo', c: 'Inferior al promedio' },
];
export const razonesB: Razon[] = [
  { n: 4, name: 'Rotación de las cuentas por cobrar', f: 'VENTAS / CXC', a: '8.34', b: '7.19', ind: '8.00', s: 'debajo', c: 'Inferior al promedio' },
  { n: 5, name: 'Periodo promedio de cobranza', f: 'CXC / (VENTAS / DIAS_ANIO)', a: '43.2 d', b: '50.1 d', ind: '45.0 d', s: 'debajo', c: 'Peor que el promedio' },
  { n: 6, name: 'Rotación del inventario', f: 'VENTAS / INV', a: '7.42', b: '6.47', ind: '7.00', s: 'cerca', c: 'Ligeramente inferior' },
  { n: 7, name: 'Rotación de los activos fijos', f: 'VENTAS / AF_NETO', a: '2.30', b: '2.26', ind: '2.40', s: 'cerca', c: 'Ligeramente inferior' },
  { n: 8, name: 'Rotación de los activos totales', f: 'VENTAS / AT', a: '1.23', b: '1.19', ind: '1.25', s: 'cerca', c: 'Ligeramente inferior' },
];
export const conclusionA =
  'Situación débil: ninguna razón alcanza el promedio de la industria. 3 de 3 razones empeoran respecto a 2024. Margen de utilidad: 2.2 % (desde 5.3 %) frente a 4.5 % de la industria.';

/** Flujo de efectivo 2025 (método indirecto). Negativos entre paréntesis. */
export const flujoKpis = [
  { label: 'Operación', v: 194_500 },
  { label: 'Inversión', v: -775_000 },
  { label: 'Financiamiento', v: 481_000 },
  { label: 'Cambio en caja y bancos', v: -99_500, foot: '437,250.00 → 337,750.00' },
];
export const flujoLibre = -669_500;
export const cascada = [
  { label: 'Caja inicial', v: 437_250, total: true },
  { label: 'Operación', v: 194_500 },
  { label: 'Inversión', v: -775_000 },
  { label: 'Financiamiento', v: 481_000 },
  { label: 'Caja final', v: 337_750, total: true },
];
export const operacion = [
  { name: 'Utilidad neta', a: 208_500, b: 458_250 },
  { name: '(+) Depreciación', a: 382_000, b: 330_000 },
  { name: '(+) Amortización', a: 44_000, b: 40_000 },
  { name: 'Cuentas por cobrar', a: -267_000, b: -77_000 },
  { name: 'Inventarios', a: -285_000, b: -85_000 },
  { name: 'Cuentas por pagar', a: 125_000, b: 45_000 },
];
export const operacionTotal = { a: 194_500, b: 734_250 };
