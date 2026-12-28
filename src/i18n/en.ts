import type { Dict } from './es';

/** English copy. Same shape as es.ts. */
export const en: Dict = {
  meta: {
    title: 'Einer Mosquera · Full-stack developer',
    description:
      'Full-stack developer based in Panama. I build complete business systems, from the first meeting with users to deployment: ERP, APIs, web and mobile.',
    ogLocale: 'en_US',
    ogImage: '/og-en.png',
    ogAlt: 'Einer Mosquera, full-stack developer in Panama',
    jobTitle: 'Full-stack developer',
  },
  base: {
    skip: 'Skip to content',
  },
  header: {
    nav: 'Main',
    projects: 'Projects',
    path: 'Background',
    contact: 'Get in touch',
    lang: 'Language',
  },
  hero: {
    headline: 'I build business systems, from the data model to production.',
    lead: 'I’m Einer Mosquera, a full-stack developer focused on the back end. Panama City, remote or on-site.',
    ctaProjects: 'See projects',
    ctaContact: 'Get in touch',
    // Labels for the drawing: which stage is on screen.
    stages: ['Data', 'Model', 'Services', 'Production'],
  },
  projects: {
    title: 'Five systems, five ways to solve a problem.',
    tech: 'Technologies',
  },
  path: {
    title: 'How I got here',
    steps: [
      { when: '2023', what: 'Started my degree', tone: 'tinta' },
      { when: 'During my degree', what: 'Panamá Económico', tone: 'panama-economico' },
      { when: 'Feb 2026', what: 'Joined CPT-SOFT', tone: 'erp' },
      { when: 'Aug 2026', what: 'Runescope', tone: 'runescope' },
      { when: 'Nov 2026', what: 'FinCore', tone: 'fincore' },
      { when: 'Dec 2026', what: 'Mission Control', tone: 'mission-control' },
      { when: 'Today', what: 'Finishing my degree, open to work', tone: 'tinta' },
    ],
  },
  contact: {
    title: 'Let’s talk',
    lead: 'Have an opening or a system to build? Write to me and I’ll reply by email.',
    github: [
      { label: 'Personal GitHub', user: 'Jassiel-1331' },
      { label: 'Work GitHub', user: 'emosquera-cmm' },
    ],
    top: 'Back to top',
  },
  form: {
    reasonLabel: 'Reason for your message',
    job: 'I have an opening',
    project: 'I have a project',
    jobMsg: { label: 'Tell me about the role and the team', ph: 'Position, stack, work arrangement and what the team is like.' },
    projectMsg: { label: 'Tell me what you need to build', ph: 'What problem you want to solve, for whom and by when.' },
    name: 'Your name',
    email: 'Your email',
    errName: 'Please enter your name.',
    errEmail: 'Check your email, it looks incomplete.',
    errMsg: 'Tell me a bit more (at least 20 characters).',
    trap: 'Leave empty',
    sending: 'Sending…',
    send: 'Send message',
    ok: 'Got it. I’ll reply to your email.',
    err: 'It couldn’t be sent. Please try again in a few minutes.',
    jobTag: 'Opening',
    projectTag: 'Project',
    subject: 'Portfolio · {tipo} from {nombre}',
  },
  caso: {
    back: 'Back to projects',
    sheet: 'Project facts',
    points: 'At a glance',
    why: 'Why it was built',
    how: 'How it works',
    built: 'How it was built',
    result: 'Outcome',
    adrs: 'Architecture decisions',
    decision: 'Decision',
    context: 'Context',
    cost: 'Trade-off',
    live: 'See the live system',
    repo: 'View the code on GitHub',
    next: 'Next project',
    hint: 'Interactive: click its menus',
  },
  notFound: {
    title: 'Page not found · Einer Mosquera',
    heading: 'This page doesn’t exist.',
    home: 'Back to home',
  },
};
