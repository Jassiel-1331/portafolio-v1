/**
 * Estados financieros de una empresa inventada, "Comercial Demo, S.A.", en balboas.
 * Las cifras cuadran entre sí: BG, ER, razones y flujo salen de los mismos números.
 */
export const empresa = 'Comercial Demo, S.A.';

/** Asiento de ejemplo: venta a crédito con su costo. */
export const asiento = {
  n: '0412',
  glosa: 'Venta a crédito y costo de la mercancía',
  lineas: [
    { cuenta: '1.1.03 Cuentas por cobrar', debe: 10_700, haber: 0 },
    { cuenta: '4.1.01 Ventas', debe: 0, haber: 10_000 },
    { cuenta: '2.1.04 ITBMS por pagar', debe: 0, haber: 700 },
    { cuenta: '5.1.01 Costo de ventas', debe: 6_300, haber: 0 },
    { cuenta: '1.1.05 Inventarios', debe: 0, haber: 6_300 },
  ],
};

export const balance = {
  activo: [
    { k: 'Efectivo', v: 48_200, g: 'c' },
    { k: 'Cuentas por cobrar', v: 96_500, g: 'c' },
    { k: 'Inventarios', v: 132_800, g: 'c' },
    { k: 'Propiedad, planta y equipo', v: 214_000, g: 'n' },
    { k: 'Otros activos', v: 18_500, g: 'n' },
  ],
  pasivo: [
    { k: 'Cuentas por pagar', v: 88_400, g: 'c' },
    { k: 'Préstamos a corto plazo', v: 41_600, g: 'c' },
    { k: 'Préstamo a largo plazo', v: 115_000, g: 'n' },
  ],
  patrimonio: [
    { k: 'Capital', v: 180_000 },
    { k: 'Utilidades retenidas', v: 42_400 },
    { k: 'Utilidad del período', v: 42_600 },
  ],
};
export const sum = (xs: Array<{ v: number }>) => xs.reduce((a, x) => a + x.v, 0);
export const totalActivo = sum(balance.activo); // 510 000
export const totalPasivo = sum(balance.pasivo); // 245 000
export const totalPatrimonio = sum(balance.patrimonio); // 265 000
export const activoCorriente = sum(balance.activo.filter((x) => x.g === 'c')); // 277 500
export const pasivoCorriente = sum(balance.pasivo.filter((x) => x.g === 'c')); // 130 000
export const inventarios = 132_800;

/** Estado de resultados 2026 contra 2025. Las líneas de egreso se restan de las ventas. */
export const resultados = [
  { k: 'Ventas', a: 820_000, b: 742_000, tipo: 'ingreso' },
  { k: 'Costo de ventas', a: 516_600, b: 474_900, tipo: 'egreso' },
  { k: 'Gastos operativos', a: 232_000, b: 218_500, tipo: 'egreso' },
  { k: 'Gastos financieros', a: 14_600, b: 15_200, tipo: 'egreso' },
  { k: 'Impuesto sobre la renta', a: 14_200, b: 8_350, tipo: 'egreso' },
  { k: 'Utilidad neta', a: 42_600, b: 25_050, tipo: 'resultado' },
] as const;
export const ventas = 820_000;
export const utilidadNeta = 42_600;

/** Flujo de efectivo del período: inicial + operación + inversión + financiamiento = final. */
export const flujo = { inicial: 31_700, operacion: 68_900, inversion: -36_400, financiamiento: -16_000 };

/**
 * Sensibilidad sobre las ventas: el costo de ventas es variable (63 %), los gastos son fijos
 * y el impuesto es el 25 % de la utilidad antes de impuestos. Con factor 1.0 da el escenario base.
 */
export function escenario(f: number) {
  const v = ventas * f;
  const costo = 516_600 * f;
  const uai = v - costo - 232_000 - 14_600;
  const neta = uai > 0 ? uai * 0.75 : uai;
  const delta = neta - utilidadNeta;
  const patrimonio = totalPatrimonio + delta;
  return {
    ventas: v,
    neta,
    margen: (neta / v) * 100,
    roe: (neta / patrimonio) * 100,
    operacion: flujo.operacion + delta,
    final: flujo.inicial + flujo.operacion + delta + flujo.inversion + flujo.financiamiento,
  };
}

export const razones = [
  {
    k: 'Liquidez corriente',
    v: activoCorriente / pasivoCorriente,
    unit: 'x',
    min: 0,
    max: 3,
    bueno: [1.5, 3],
    nota: 'Cubre 2,1 veces sus deudas de corto plazo.',
  },
  {
    k: 'Prueba ácida',
    v: (activoCorriente - inventarios) / pasivoCorriente,
    unit: 'x',
    min: 0,
    max: 2,
    bueno: [1, 2],
    nota: 'Aun sin vender inventario, paga lo inmediato.',
  },
  {
    k: 'Endeudamiento',
    v: (totalPasivo / totalActivo) * 100,
    unit: '%',
    min: 0,
    max: 100,
    bueno: [0, 60],
    nota: 'Menos de la mitad del activo está financiado con deuda.',
  },
  {
    k: 'Margen neto',
    v: (utilidadNeta / ventas) * 100,
    unit: '%',
    min: 0,
    max: 15,
    bueno: [4, 15],
    nota: 'De cada B/. 100 vendidos quedan B/. 5,20.',
  },
  {
    k: 'ROA',
    v: (utilidadNeta / totalActivo) * 100,
    unit: '%',
    min: 0,
    max: 20,
    bueno: [5, 20],
    nota: 'Rendimiento sobre todo lo que la empresa tiene.',
  },
  {
    k: 'ROE',
    v: (utilidadNeta / totalPatrimonio) * 100,
    unit: '%',
    min: 0,
    max: 30,
    bueno: [10, 30],
    nota: 'Lo que gana el dueño por cada balboa invertido.',
  },
] as const;
