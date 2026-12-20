/** Datos inventados para el ERP de ejemplo. Ningún dato pertenece a una empresa real. */
export const kpis = [
  { key: 'Sucursales', icon: 'store', value: 9, tag: 'Top 3: 68%', color: '#2563EB', split: [0.42, 0.16, 0.1], a: ['Bodegas por sucursal', '2.4'], b: ['Sucursal Central', '7'], foot: 'Sucursales registradas' },
  { key: 'Bodegas', icon: 'building', value: 22, tag: 'Top 3: 81%', color: '#4F46E5', split: [0.45, 0.24, 0.12], a: ['Ubicaciones por bodega', '5.8'], b: ['Bodega Norte', '61'], foot: '19 activas' },
  { key: 'Ubicaciones', icon: 'pin', value: 128, tag: 'Top 3: 92%', color: '#0E9F9A', split: [0.6, 0.22, 0.1], a: ['Ubicaciones por sucursal', '14.2'], b: ['Sucursal Central', '74'], foot: 'Ubicaciones físicas' },
  { key: 'Artículos', icon: 'box', value: 8416, tag: 'Top 3: 57%', color: '#F97316', split: [0.3, 0.17, 0.1], a: ['En familias activas', '64'], b: ['Ferretería general', '2,931'], foot: 'Disponibles en catálogo' },
  { key: 'Familias', icon: 'layers', value: 64, tag: 'activas', color: '#16A34A', split: [0.55, 0.25, 0.12], a: ['Artículos por familia', '131.5'], b: ['Ferretería general', '2,931'], foot: 'Familias del catálogo' },
] as const;

export const pipeline = [
  { name: 'Pedidos', icon: 'cart', n: 18 },
  { name: 'Pre-facturas', icon: 'doc', n: 14 },
  { name: 'Facturas', icon: 'bill', n: 11 },
  { name: 'Despachos', icon: 'truck', n: 9 },
  { name: 'Revisión', icon: 'search', n: 6 },
  { name: 'Camión', icon: 'clip', n: 4 },
] as const;

export const valuation = [0.42, 0.55, 0.61, 0.7, 0.78, 0.86];
export const months = ['Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
export const suppliers = [
  { n: 'Proveedor A', v: 0.82, c: '#16A34A' },
  { n: 'Proveedor B', v: 0.46, c: '#0E9F9A' },
  { n: 'Proveedor C', v: 0.3, c: '#2563EB' },
  { n: 'Proveedor D', v: 0.18, c: '#94A3B8' },
];

export const articulos = [
  { code: 'ART-000124', desc: 'Taladro percutor 1/2"', marca: 'Genérico', familia: 'Herramientas', activo: true, user: 'ADEMO', fecha: '10/12/26 15:33', tone: '#F97316' },
  { code: 'ART-000317', desc: 'Cable THHN #12 rollo 100 m', marca: 'Genérico', familia: 'Eléctricos', activo: true, user: 'ADEMO', fecha: '09/12/26 11:02', tone: '#2563EB' },
  { code: 'ART-000452', desc: 'Pintura látex blanca 5 gal', marca: 'Genérico', familia: 'Pinturas', activo: true, user: 'LRUIZ', fecha: '07/12/26 09:48', tone: '#0E9F9A' },
  { code: 'ART-000588', desc: 'Tubo PVC 1/2" x 6 m', marca: 'Genérico', familia: 'Plomería', activo: true, user: 'MSOTO', fecha: '05/12/26 16:20', tone: '#4F46E5' },
  { code: 'ART-000603', desc: 'Guantes de nitrilo talla M', marca: 'Genérico', familia: 'Seguridad', activo: false, user: 'ADEMO', fecha: '02/12/26 08:15', tone: '#16A34A' },
  { code: 'ART-000719', desc: 'Cinta métrica 8 m', marca: 'Genérico', familia: 'Herramientas', activo: true, user: 'LRUIZ', fecha: '28/11/26 14:51', tone: '#EAB308' },
];

/** Activo inventado: depreciación en línea recta a 60 meses. */
export const activo = {
  name: 'Montacargas eléctrico',
  code: '000347',
  path: 'EQUIPO DE BODEGA › MANEJO DE CARGA',
  original: 48500,
  residual: 3500,
  months: 60,
  elapsed: 14,
  lat: '9.01234567',
  lon: '-79.48765432',
};
export const monthly = (activo.original - activo.residual) / activo.months;
