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
    projects: 'Proyectos',
    path: 'Trayectoria',
    contact: 'Contactar',
    lang: 'Idioma',
  },
  hero: {
    headline: 'Desarrollo sistemas empresariales, del modelo de datos a producción.',
    lead: 'Soy Einer Mosquera, desarrollador full-stack con foco en backend. Ciudad de Panamá, remoto o presencial.',
    ctaProjects: 'Ver proyectos',
    ctaContact: 'Contactar',
    // Rótulos del dibujo: qué etapa se está mostrando.
    stages: ['Datos', 'Modelo', 'Servicios', 'Producción'],
  },
  projects: {
    title: 'Cinco sistemas, cinco maneras de resolver.',
    tech: 'Tecnologías',
  },
  path: {
    title: 'Cómo llegué hasta aquí',
    steps: [
      { when: '2023', what: 'Empiezo la licenciatura', tone: 'tinta' },
      { when: 'En la carrera', what: 'Panamá Económico', tone: 'panama-economico' },
      { when: 'Feb 2026', what: 'Entro a CPT-SOFT', tone: 'erp' },
      { when: 'Ago 2026', what: 'Runescope', tone: 'runescope' },
      { when: 'Nov 2026', what: 'FinCore', tone: 'fincore' },
      { when: 'Dic 2026', what: 'Mission Control', tone: 'mission-control' },
      { when: 'Hoy', what: 'En titulación y disponible', tone: 'tinta' },
    ],
  },
  contact: {
    title: 'Hablemos',
    lead: '¿Tienes una vacante o un sistema por construir? Escríbeme y te respondo por correo.',
    github: [
      { label: 'GitHub personal', user: 'Jassiel-1331' },
      { label: 'GitHub laboral', user: 'emosquera-cmm' },
    ],
    top: 'Volver arriba',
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
    back: 'Volver a proyectos',
    sheet: 'Ficha del proyecto',
    points: 'Lo esencial',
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

export type Dict = typeof es;
