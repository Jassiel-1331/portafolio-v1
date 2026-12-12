/** Textos en español (idioma por defecto). en.ts debe tener exactamente la misma forma. */
export const es = {
  meta: {
    title: 'Einer Mosquera · Desarrollador full-stack',
    description:
      'Desarrollador full-stack en Panamá. Construyo sistemas empresariales completos, de la reunión con el usuario al despliegue: ERP, APIs, web y móvil.',
    ogLocale: 'es_PA',
    ogImage: '/og.png',
    ogAlt: 'Einer Mosquera, desarrollador full-stack en Panamá',
    jobTitle: 'Desarrollador full-stack',
  },
  base: {
    skip: 'Saltar al contenido',
  },
  header: {
    nav: 'Principal',
    about: 'Sobre mí',
    services: 'Servicios',
    projects: 'Proyectos',
    contact: 'Contactar',
    lang: 'Idioma',
  },
  hero: {
    headline: 'Construyo el software con el que las empresas operan, del requerimiento al despliegue.',
    accent: ['software', 'despliegue.'],
    nodesLabel: 'Cómo trabajo',
    nodes: {
      proceso: { t: 'Entiendo el proceso', d: 'Hablo con quien usará el sistema antes de diseñar pantallas.' },
      producto: { t: 'Pienso en producto', d: 'Cada pantalla resuelve una tarea concreta de alguien.' },
      decisiones: { t: 'Decisiones por escrito', d: 'Dejo el porqué y el costo de cada decisión importante.' },
      aprendo: { t: 'Aprendo rápido', d: 'Del ERP sobre Oracle a agentes de IA en Go.' },
      mantenible: { t: 'Código que se mantiene', d: 'Arquitectura clara para que otra persona pueda seguirla.' },
      pruebas: { t: 'Pruebas antes de entregar', d: 'Lo que llega a producción ya pasó por pruebas.' },
      produccion: { t: 'Hasta producción', d: 'Un cambio está listo cuando corre y alguien lo usa.' },
    },
    who: 'Einer Mosquera · Desarrollador full-stack · Disponible',
    ctaProjects: 'Ver proyectos',
    ctaContact: 'Contactar',
    city: 'Ciudad de Panamá',
    clockLocale: 'es-PA',
    now: 'Hoy en CPT-SOFT',
    scroll: 'Baja ↓',
    deploy: {
      label: 'Ejemplo de un cambio que pasa por requerimiento, datos, interfaz, pruebas y despliegue',
      live: 'En producción',
      running: 'En curso',
      tag: 'flujo de ejemplo',
      steps: [
        { k: 'Requerimiento', v: 'Registrar devoluciones desde la ruta', t: '09:12' },
        { k: 'Datos', v: 'Tabla devoluciones y endpoint POST /devoluciones', t: '10:40' },
        { k: 'Interfaz', v: 'Formulario en la app móvil y vista en el panel web', t: '14:05' },
        { k: 'Pruebas', v: '48 de 48 pasan', t: '15:22' },
        { k: 'Despliegue', v: 'Imagen Docker publicada en producción', t: '16:03' },
      ],
    },
  },
  about: {
    eyebrow: 'Sobre mí',
    title: 'Cómo llegué hasta aquí',
    bio: 'Desarrollo software web y móvil, del frontend al backend, para sistemas empresariales como ERP y CRM. Acompaño cada cambio desde la conversación con el usuario hasta que corre en producción.',
    traits: [
      { b: 'Hablo con el negocio', rest: ' y lo traduzco a requisitos claros.' },
      { b: 'Resuelvo incidencias', rest: ' con diagnóstico, no con parches.' },
      { b: 'Aprendo rápido', rest: ': del ERP en Oracle a agentes de IA.' },
      { b: 'Valido cada cambio', rest: ' antes de liberarlo.' },
    ],
    hitos: [
      { lane: 0, when: '2023', t: 'Empiezo la licenciatura', org: 'UTP', d: 'Gestión y Desarrollo de Software.' },
      { lane: 1, when: 'En la carrera', t: 'Panamá Económico', d: 'Datos públicos, ML y un asistente RAG.', slug: 'panama-economico' },
      { lane: 0, when: 'Feb 2026', t: 'Desarrollador full-stack', org: 'CPT-SOFT', d: 'ERP en producción: operaciones, CRM y finanzas, en web y móvil.' },
      { lane: 1, when: 'Ago 2026', t: 'Runescope', d: 'Proyecto propio de observabilidad.', slug: 'runescope' },
      { lane: 1, when: '2026', t: 'FinCore', d: 'Sistema contable desplegado en Azure.', slug: 'fincore' },
      { lane: 1, when: 'Dic 2026', t: 'Mission Control', d: 'Agentes de IA que programan; una persona decide.', slug: 'mission-control' },
      { lane: 0, when: 'Hoy', t: 'En titulación', d: 'Disponible para nuevas oportunidades.', now: true },
    ] as Hito[],
  },
  services: {
    eyebrow: 'Qué aporto',
    title: 'Qué aporto a tu empresa',
    lead: 'Software que tu equipo usa a diario, conectado con lo que ya tienes y acompañado hasta que funciona.',
    doWith: 'Lo hago con',
    items: [
      {
        title: 'Sistemas a la medida de tu operación',
        value: 'Pedidos, inventario, clientes y finanzas en un solo lugar, en vez de hojas de cálculo sueltas.',
        items: ['Módulos de ERP y CRM', 'Reportes y estados financieros', 'Permisos por rol y auditoría'],
      },
      {
        title: 'Apps móviles para tu equipo en campo',
        value: 'Tu gente registra desde el teléfono, aunque no tenga señal, y todo llega al sistema central.',
        items: ['Escaneo de códigos QR y de barras', 'Trabajo sin conexión y sincronización', 'Android e iOS con una sola base'],
      },
      {
        title: 'Integración con lo que ya usas',
        value: 'Trabajo sobre tu sistema actual y lo conecto con lo nuevo, sin obligarte a empezar de cero.',
        items: ['APIs REST', 'Bases Oracle, MySQL y PostgreSQL', 'Importación desde Excel y consultas optimizadas'],
      },
      {
        title: 'Chatbots e IA aplicada',
        value: 'Asistentes que responden con los datos de tu empresa, con modelos locales para que la información no salga.',
        items: ['Chatbot integrado a un ERP', 'Búsqueda con fuentes (RAG)', 'Agentes que automatizan tareas'],
      },
      {
        title: 'Webs rápidas y fáciles de encontrar',
        value: 'Sitios que cargan rápido, se ven bien en el teléfono y aparecen en Google.',
        items: ['SEO técnico y datos estructurados', 'Rendimiento y accesibilidad', 'Analítica para medir resultados'],
      },
      {
        title: 'Del requerimiento a producción',
        value: 'Entiendo cómo trabaja tu negocio antes de programar y me quedo hasta que el cambio funciona en el servidor.',
        items: ['Levantamiento con las áreas de negocio', 'Kanban y avances visibles', 'Pruebas funcionales y despliegue'],
      },
    ],
    howTitle: 'Cómo trabajamos',
    steps: ['Escucho', 'Propongo', 'Construyo y muestro avances', 'Entrego y acompaño'],
    stepsText: [
      'Cómo trabaja tu equipo y qué duele hoy.',
      'Alcance, tiempos y lo que se entrega primero.',
      'Versiones que puedes probar cada semana.',
      'Despliegue, capacitación y soporte.',
    ],
    cta: 'Cuéntame tu proyecto',
  },
  projects: {
    eyebrow: 'Proyectos',
    titleA: 'Sistemas reales, ',
    titleAccent: 'funcionando',
    titleB: '.',
    lead: 'Cada demo se mueve sola mientras bajas. También puedes usarla.',
    tech: 'Tecnologías',
    viewCase: 'Ver caso',
    live: 'Ver en vivo ↗',
    code: 'Código ↗',
  },
  carousel: {
    bar: 'Nodo ERP · web y móvil',
    label: 'Pantallas del ERP y de la app móvil',
    note: 'Recreación con datos ficticios',
    slides: [
      { cap: 'Inicio · flujo de pedidos', alt: 'Inicio del ERP con indicadores y el estado de los pedidos' },
      { cap: 'App móvil · avance de tomas', alt: 'App móvil con el avance de las tomas de inventario' },
      { cap: 'Artículos · catálogo maestro', alt: 'Catálogo de artículos del ERP con búsqueda y tabla' },
      { cap: 'App móvil · lectura con escáner', alt: 'App móvil leyendo activos con el escáner' },
      { cap: 'Activo fijo · ubicación desde la app', alt: 'Ficha de un activo fijo con su ubicación en un mapa' },
      { cap: 'App móvil · catálogo de activos', alt: 'Catálogo de activos en la app móvil' },
      { cap: 'Depreciación · línea recta', alt: 'Gráfico y tabla de depreciación mensual de un activo' },
    ],
  },
  contact: {
    eyebrow: 'Contacto',
    title: 'Hablemos.',
    lead: '¿Tienes una vacante o un sistema por construir? Escríbeme y te respondo por correo.',
    email: 'Correo',
    code: 'Código',
    linkedin: 'LinkedIn',
    linkedinCta: 'Ver perfil',
    from: 'Desde',
    fromValue: 'Ciudad de Panamá · remoto o presencial',
    top: 'Volver arriba ↑',
  },
  form: {
    reasonLabel: 'Motivo del mensaje',
    job: 'Tengo una vacante',
    project: 'Tengo un proyecto',
    jobMsg: { label: 'Cuéntame sobre el rol y el equipo', ph: 'Puesto, stack, modalidad y cómo es el equipo.' },
    projectMsg: { label: 'Cuéntame qué necesitas construir', ph: 'Qué problema quieres resolver, para quién y para cuándo.' },
    name: 'Tu nombre',
    email: 'Tu correo',
    errName: 'Escribe tu nombre.',
    errEmail: 'Revisa tu correo, parece incompleto.',
    errMsg: 'Cuéntame un poco más (mínimo 20 caracteres).',
    trap: 'No llenar',
    sending: 'Enviando…',
    send: 'Enviar mensaje',
    ok: 'Recibido. Te respondo a tu correo.',
    err: 'No se pudo enviar. Inténtalo de nuevo o escríbeme por correo.',
    jobTag: 'Vacante',
    projectTag: 'Proyecto',
    subject: 'Portafolio · {tipo} de {nombre}',
  },
  caso: {
    back: '← Volver a proyectos',
    sheet: 'Ficha del proyecto',
    adrs: 'Decisiones de arquitectura',
    decision: 'Decisión',
    context: 'Contexto',
    cost: 'Lo que cuesta',
    live: 'Ver el sistema en vivo',
    repo: 'Ver el código en GitHub',
    next: 'Siguiente proyecto',
  },
  notFound: {
    title: 'Página no encontrada · Einer Mosquera',
    heading: 'Esta página no existe.',
    home: 'Volver al inicio',
  },
};

export interface Hito {
  lane: 0 | 1;
  when: string;
  t: string;
  d: string;
  org?: string;
  slug?: string;
  now?: boolean;
}

export type Dict = typeof es;
