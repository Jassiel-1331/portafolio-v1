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
    headline: 'Desarrollo sistemas empresariales, del modelo de datos a producción.',
    who: 'Desarrollador full-stack · Disponible',
    ctaProjects: 'Ver proyectos',
    github: [
      { label: 'GitHub personal', user: 'Jassiel-1331' },
      { label: 'GitHub laboral', user: 'emosquera-cmm' },
    ],
    factsLabel: 'Perfil profesional',
    facts: [
      { k: 'Perfil', v: 'Full-stack, foco en backend' },
      { k: 'Backend', v: 'Java, Spring Boot, NestJS y REST' },
      { k: 'Datos', v: 'Oracle, PostgreSQL y MySQL' },
      { k: 'Nube', v: 'AWS y Azure' },
      { k: 'Modalidad', v: 'Remoto o presencial' },
    ],
  },
  about: {
    titleLines: ['Cómo llegué', 'hasta aquí'],
    sheet: 'Trayectoria y proyectos',
    sheetSpan: '2023 → hoy',
    available: 'Disponible',
    bio: 'Desarrollo software web y móvil, del frontend al backend, para sistemas empresariales como ERP y CRM. Acompaño cada cambio desde la conversación con el usuario hasta que corre en producción.',
    hitos: [
      { when: '2023', t: 'Empiezo la licenciatura', org: 'UTP', d: 'Gestión y Desarrollo de Software.' },
      { when: 'En la carrera', t: 'Panamá Económico', d: 'Datos públicos, ML y un asistente RAG.', slug: 'panama-economico' },
      { when: 'Feb 2026', t: 'Desarrollador full-stack', org: 'CPT-SOFT', d: 'ERP en producción: operaciones, CRM y finanzas, en web y móvil.', slug: 'erp' },
      { when: 'Ago 2026', t: 'Runescope', d: 'Proyecto propio de observabilidad.', slug: 'runescope' },
      { when: 'Nov 2026', t: 'FinCore', d: 'Sistema contable desplegado en Azure.', slug: 'fincore' },
      { when: 'Dic 2026', t: 'Mission Control', d: 'Agentes de IA que programan; una persona decide.', slug: 'mission-control' },
      { when: 'Hoy', t: 'En titulación', d: 'Disponible para nuevas oportunidades.', now: true },
    ] as Hito[],
  },
  services: {
    title: 'Qué aporto a tu empresa',
    lead: 'Software que tu equipo usa a diario, conectado con lo que ya tienes y acompañado hasta que funciona.',
    items: {
      systems: {
        title: 'Sistemas a la medida de tu operación',
        value: 'Pedidos, inventario, clientes y finanzas en un solo lugar, en vez de hojas de cálculo sueltas.',
      },
      mobile: {
        title: 'Apps móviles para tu equipo en campo',
        value: 'Tu gente registra desde el teléfono, aunque no tenga señal, y todo llega al sistema central.',
      },
      integration: {
        title: 'Integración con lo que ya usas',
        value: 'Trabajo sobre tu sistema actual y lo conecto con lo nuevo, sin obligarte a empezar de cero.',
      },
      ai: {
        title: 'Chatbots e IA aplicada',
        value: 'Asistentes que responden con los datos de tu empresa, con modelos locales para que la información no salga.',
      },
      web: {
        title: 'Webs rápidas y fáciles de encontrar',
        value: 'Sitios que cargan rápido, se ven bien en el teléfono y aparecen en Google.',
      },
      process: {
        title: 'Del requerimiento a producción',
        value: 'Entiendo cómo trabaja tu negocio antes de programar y me quedo hasta que el cambio funciona en el servidor.',
      },
    },
    howTitle: 'Cómo trabajamos',
    steps: ['Escucho', 'Propongo', 'Construyo y muestro avances', 'Entrego y acompaño'],
    // Muestras de las tarjetas
    areas: ['Pedidos', 'Inventario', 'Clientes', 'Finanzas'],
    sync: [
      { t: 'Sin señal', h: '10:42' },
      { t: 'Guardado en el teléfono', h: '10:42' },
      { t: 'Enviado al sistema', h: '10:58' },
    ],
    chat: {
      ask: '¿Cuántas cajas quedan en la bodega norte?',
      answer: 'Quedan 128, y 40 están apartadas para pedidos de hoy.',
      source: 'Fuente: inventario',
    },
    sources: ['Oracle', 'Excel', 'API REST'],
    hub: 'Tu sistema',
    search: { query: 'proveedor de empaques cerca', title: 'Tu empresa · Productos y pedidos', url: 'www.tuempresa.com' },
  },

  projects: {
    tech: 'Tecnologías',
    viewCase: 'Ver proyecto',
    live: 'Ver en vivo',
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
    err: 'No se pudo enviar. Inténtalo de nuevo en unos minutos.',
    jobTag: 'Vacante',
    projectTag: 'Proyecto',
    subject: 'Portafolio · {tipo} de {nombre}',
  },
  caso: {
    back: '← Volver a proyectos',
    sheet: 'Ficha del proyecto',
    detail: 'El proyecto',
    why: 'Por qué se hizo',
    how: 'Cómo funciona',
    built: 'Cómo se desarrolló',
    result: 'Resultado',
    adrs: 'Decisiones de arquitectura',
    decision: 'Decisión',
    context: 'Contexto',
    cost: 'Lo que cuesta',
    live: 'Ver el sistema en vivo',
    repo: 'Ver el código en GitHub',
    next: 'Siguiente proyecto',
    hint: 'Interactivo: pulsa sus menús',
  },
  notFound: {
    title: 'Página no encontrada · Einer Mosquera',
    heading: 'Esta página no existe.',
    home: 'Volver al inicio',
  },
};

export interface Hito {
  when: string;
  t: string;
  d: string;
  org?: string;
  slug?: string;
  now?: boolean;
}

export type Dict = typeof es;
