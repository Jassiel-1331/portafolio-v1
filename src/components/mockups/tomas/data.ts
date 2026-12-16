/** Datos inventados para la app móvil de toma física. No corresponden a ninguna empresa real. */
export type AssetKind = 'box' | 'truck' | 'forklift' | 'ac' | 'compressor' | 'desk';

export const user = { name: 'Ana Demo', initials: 'AD', login: 'ademo' };

export const tomas = [
  { lugar: 'BODEGA NORTE · PASILLO 3', toma: 1, activos: 10, estado: 'En curso' },
  { lugar: 'OFICINA CENTRAL · PISO 2', toma: 2, activos: 14, estado: 'Pendiente' },
  { lugar: 'TALLER DE MANTENIMIENTO', toma: 3, activos: 8, estado: 'Pendiente' },
  { lugar: 'PATIO DE CARGA · ZONA B', toma: 4, activos: 6, estado: 'Pendiente' },
];

export const ubicaciones = [
  { lugar: 'BODEGA NORTE · PASILLO 3', ruta: 'Sede Norte › Bodega › Pasillo 3', n: 10 },
  { lugar: 'OFICINA CENTRAL · PISO 2', ruta: 'Sede Central › Edificio A › Piso 2', n: 14 },
  { lugar: 'TALLER DE MANTENIMIENTO', ruta: 'Sede Norte › Taller', n: 8 },
  { lugar: 'PATIO DE CARGA · ZONA B', ruta: 'Sede Sur › Patio › Zona B', n: 6 },
];

export const lectura: Array<{ name: string; code: string; kind: AssetKind }> = [
  { name: 'MONTACARGAS ELÉCTRICO 2.5 T', code: 'AF-000214', kind: 'forklift' },
  { name: 'AIRE ACONDICIONADO 24K BTU', code: 'AF-000231', kind: 'ac' },
  { name: 'COMPRESOR DE AIRE 50 L', code: 'AF-000248', kind: 'compressor' },
  { name: 'ESTANTERÍA METÁLICA 5 NIVELES', code: 'AF-000252', kind: 'box' },
  { name: 'CAMIÓN DE REPARTO 3.5 T', code: 'AF-000263', kind: 'truck' },
  { name: 'MINI SPLIT 12K BTU', code: 'AF-000270', kind: 'ac' },
  { name: 'ESCRITORIO OPERATIVO', code: 'AF-000281', kind: 'desk' },
];

export const catalogo: Array<{ name: string; code: string; kind: AssetKind; ruta: string; cat: string }> = [
  { name: 'MONTACARGAS ELÉCTRICO 2.5 T', code: 'AF-000214', kind: 'forklift', ruta: 'Sede Norte › Bodega', cat: 'Maquinaria' },
  { name: 'CAMIÓN DE REPARTO 3.5 T', code: 'AF-000263', kind: 'truck', ruta: 'Sede Sur › Patio', cat: 'Vehículos' },
  { name: 'COMPRESOR DE AIRE 50 L', code: 'AF-000248', kind: 'compressor', ruta: 'Sede Norte › Taller', cat: 'Maquinaria' },
  { name: 'AIRE ACONDICIONADO 24K BTU', code: 'AF-000231', kind: 'ac', ruta: 'Sede Central › Piso 2', cat: 'Equipos' },
  { name: 'ESTANTERÍA METÁLICA 5 NIVELES', code: 'AF-000252', kind: 'box', ruta: 'Sede Norte › Bodega', cat: 'Mobiliario' },
];

export const totales = { activos: 342, leidosMeta: 286, tomas: 8 };
