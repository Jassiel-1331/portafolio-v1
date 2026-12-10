// Datos de ejemplo de una distribuidora inventada («Distribuidora Demo»).
// Recreación genérica: no reproduce pantallas, datos ni código de ninguna empresa.

export type Estado = 'Nuevo' | 'Preparando' | 'En ruta' | 'Despachado';
export const ESTADOS: Estado[] = ['Nuevo', 'Preparando', 'En ruta', 'Despachado'];

export interface Linea {
  prod: string;
  qty: number;
  price: number;
}

export interface Pedido {
  id: string;
  client: string;
  zona: string;
  origen: 'web' | 'movil';
  estado: Estado;
  hora: string;
  lines: Linea[];
}

export const money = new Intl.NumberFormat('es-PA', {
  style: 'currency',
  currency: 'USD',
  currencyDisplay: 'narrowSymbol',
});
export const money0 = new Intl.NumberFormat('es-PA', {
  style: 'currency',
  currency: 'USD',
  currencyDisplay: 'narrowSymbol',
  maximumFractionDigits: 0,
});
export const pct = new Intl.NumberFormat('es-PA', { style: 'percent', maximumFractionDigits: 1 });

export const totalOf = (o: { lines: Linea[] }) => o.lines.reduce((s, l) => s + l.qty * l.price, 0);

/** Suma minutos a una hora «HH:MM». */
export function addMin(hora: string, min: number) {
  const [h, m] = hora.split(':').map(Number);
  const t = h * 60 + m + min;
  return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

export const baseOrders: Pedido[] = [
  {
    id: 'PED-1046',
    client: 'Panadería San José',
    zona: 'Ruta Oeste',
    origen: 'movil',
    estado: 'Nuevo',
    hora: '09:22',
    lines: [
      { prod: 'Harina de trigo 1 kg', qty: 40, price: 1.15 },
      { prod: 'Azúcar 2 kg', qty: 12, price: 2.6 },
      { prod: 'Mantequilla 500 g', qty: 18, price: 3.4 },
    ],
  },
  {
    id: 'PED-1045',
    client: 'Colegio Bilingüe del Norte',
    zona: 'Ruta Norte',
    origen: 'web',
    estado: 'Preparando',
    hora: '09:10',
    lines: [
      { prod: 'Agua 600 ml × 24', qty: 30, price: 6.9 },
      { prod: 'Jugo de naranja 1 L', qty: 48, price: 1.85 },
      { prod: 'Galletas surtidas × 12', qty: 20, price: 4.2 },
    ],
  },
  {
    id: 'PED-1044',
    client: 'Hotel Las Palmas',
    zona: 'Ruta Costa',
    origen: 'movil',
    estado: 'Preparando',
    hora: '08:56',
    lines: [
      { prod: 'Café molido 400 g', qty: 36, price: 6.5 },
      { prod: 'Leche UHT 1 L', qty: 120, price: 1.35 },
      { prod: 'Papel higiénico × 12', qty: 25, price: 7.8 },
      { prod: 'Detergente 2 kg', qty: 14, price: 5.95 },
    ],
  },
  {
    id: 'PED-1043',
    client: 'Café La Esquina',
    zona: 'Ruta Centro',
    origen: 'web',
    estado: 'En ruta',
    hora: '08:31',
    lines: [
      { prod: 'Café molido 400 g', qty: 18, price: 6.5 },
      { prod: 'Azúcar 2 kg', qty: 10, price: 2.6 },
    ],
  },
  {
    id: 'PED-1042',
    client: 'Farmacia Central',
    zona: 'Ruta Centro',
    origen: 'movil',
    estado: 'En ruta',
    hora: '08:05',
    lines: [
      { prod: 'Agua 600 ml × 24', qty: 22, price: 6.9 },
      { prod: 'Alcohol en gel 500 ml', qty: 60, price: 3.25 },
      { prod: 'Pañuelos × 10', qty: 40, price: 1.1 },
    ],
  },
  {
    id: 'PED-1041',
    client: 'Ferretería Los Andes',
    zona: 'Ruta Este',
    origen: 'web',
    estado: 'Despachado',
    hora: '07:42',
    lines: [
      { prod: 'Detergente 2 kg', qty: 30, price: 5.95 },
      { prod: 'Bolsas de basura × 50', qty: 45, price: 8.4 },
      { prod: 'Guantes de látex × 100', qty: 20, price: 9.75 },
    ],
  },
];

/** Pedido que llega desde la app móvil mientras se mira la tabla. */
export const arrivingOrder: Pedido = {
  id: 'PED-1047',
  client: 'Minimarket Brisas',
  zona: 'Ruta Norte',
  origen: 'movil',
  estado: 'Nuevo',
  hora: '09:41',
  lines: [
    { prod: 'Arroz 5 lb', qty: 20, price: 7.0 },
    { prod: 'Aceite vegetal 1 L', qty: 24, price: 4.25 },
    { prod: 'Leche UHT 1 L', qty: 48, price: 1.35 },
  ],
};

/** Catálogo que usa el vendedor en la app móvil. */
export const phoneCatalog = [
  { prod: 'Arroz 5 lb', price: 7.0, qty: 12, unit: 'saco' },
  { prod: 'Aceite vegetal 1 L', price: 4.25, qty: 10, unit: 'botella' },
  { prod: 'Café molido 400 g', price: 6.5, qty: 6, unit: 'bolsa' },
];
export const phoneClient = { name: 'Minisúper El Sol', code: 'C-118', zona: 'Ruta Oeste' };

export interface Deal {
  id: string;
  client: string;
  amount: number;
  stage: number;
  contact: string;
  role: string;
  next: string;
  when: string;
}
export const STAGES = [
  { name: 'Prospecto', prob: 0.1 },
  { name: 'Propuesta', prob: 0.35 },
  { name: 'Negociación', prob: 0.6 },
  { name: 'Ganado', prob: 1 },
];
export const deals: Deal[] = [
  { id: 'd1', client: 'Clínica Norte', amount: 8400, stage: 0, contact: 'Ana Ríos', role: 'Compras', next: 'Llamada de presentación', when: 'jue 10:00' },
  { id: 'd7', client: 'Restaurante Marea', amount: 5600, stage: 0, contact: 'Sofía Herrera', role: 'Chef ejecutiva', next: 'Degustación de productos', when: 'mar' },
  { id: 'd2', client: 'Gimnasio Activo', amount: 3200, stage: 0, contact: 'Luis Pérez', role: 'Administrador', next: 'Enviar catálogo', when: 'vie' },
  { id: 'd3', client: 'Hotel Las Palmas', amount: 14800, stage: 1, contact: 'Carla Méndez', role: 'Jefa de compras', next: 'Revisar precios por volumen', when: 'hoy 15:30' },
  { id: 'd4', client: 'Colegio Bilingüe', amount: 6500, stage: 1, contact: 'Jorge Vega', role: 'Administración', next: 'Visita con muestras', when: 'lun' },
  { id: 'd5', client: 'Cadena Superfresco', amount: 22000, stage: 2, contact: 'Marta Solís', role: 'Gerente regional', next: 'Firmar contrato anual', when: 'mié' },
  { id: 'd6', client: 'Ferretería Los Andes', amount: 9750, stage: 3, contact: 'Pedro Castillo', role: 'Dueño', next: 'Primer despacho', when: 'mañana' },
];
/** Oportunidad que avanza con el scroll. */
export const MOVING_DEAL = 'd3';

export const months = [
  { m: 'Jun', name: 'junio', inc: 61400, exp: 47900 },
  { m: 'Jul', name: 'julio', inc: 64800, exp: 49200 },
  { m: 'Ago', name: 'agosto', inc: 70100, exp: 51600 },
  { m: 'Sep', name: 'septiembre', inc: 66300, exp: 52800 },
  { m: 'Oct', name: 'octubre', inc: 78500, exp: 55400 },
  { m: 'Nov', name: 'noviembre', inc: 84320, exp: 57900 },
];

export const aging = [
  { label: '0–30 días', amount: 18420, docs: 12, tone: 'ok' },
  { label: '31–60 días', amount: 6210, docs: 5, tone: 'mid' },
  { label: '61–90 días', amount: 3280, docs: 2, tone: 'late' },
] as const;
