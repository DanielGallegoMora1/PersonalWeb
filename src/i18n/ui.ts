// Idiomas de la web y textos fijos de la interfaz. El español es el idioma por defecto
// (se sirve en "/"); el inglés, en "/en/".
export const languages = { es: 'Español', en: 'English' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'es';

// Un texto traducible: { es: '...', en: '...' }
export type Localized = Record<Lang, string>;

// Devuelve el texto en el idioma pedido (o en español si falta la traducción)
export function l(text: Localized, lang: Lang): string {
  return text[lang] || text[defaultLang];
}

export const ui = {
  es: {
    // Generales
    'meta.title': 'Daniel Gallego Mora — Estudiante de Ingeniería Informática',
    'skip': 'Saltar al contenido',
    'newTab': '(se abre en una pestaña nueva)',
    'nav.label': 'Principal',
    'nav.profile': 'Perfil',
    'nav.projects': 'Proyectos',
    'nav.contact': 'Contacto',
    'nav.home': 'ir al inicio',
    'lang.switch': 'English',
    'lang.switchShort': 'EN',
    'theme.toggle': 'Modo claro',
    'copy': 'Copiar',
    'copied': 'Copiado',
    'copy.label': 'Copiar el email',
    'cv.download': 'Descargar CV',
    // Inicio
    'hero.kicker': 'Portfolio · {year}',
    'hero.coords': '38,98° N · 3,93° O',
    'hero.hello': 'Hola, soy',
    'hero.role': 'Estudiante de Ingeniería Informática',
    'hero.where': 'UCLM · Ciudad Real',
    'hero.time': 'Hora en Ciudad Real',
    'hero.scroll': 'Desliza para conocerme',
    'hero.photo': 'Fotografía de {name}',
    'hero.hint': 'haz clic en el fondo',
    // Easter egg del fondo (ping)
    'ping.cmd': 'ping ciudad-real',
    'ping.reply': '64 bytes desde Ciudad Real: icmp_seq={n} ttl=64',
    'ping.bye': '— hola 👋 gracias por curiosear —',
    // Perfil
    'profile.label': '01 — Perfil',
    'profile.facts': 'En corto',
    'profile.education': 'Formación',
    'profile.degree': 'Grado en Ingeniería Informática',
    'profile.degreeSub': 'UCLM · Escuela Superior de Informática · 2023 — 2027',
    'profile.year': 'Cursando 4º',
    'profile.languages': 'Idiomas',
    'profile.location': 'Ubicación',
    'profile.now': 'Ahora mismo',
    'profile.other': 'Otros',
    'profile.license': 'Carnet de conducir · desde 2023',
    'profile.tools': 'Con lo que trabajo',
    // Proyectos
    'projects.label': '02 — Proyectos',
    'projects.title1': 'Cosas que',
    'projects.title2': 'he construido',
    'projects.lead': 'Trabajos de la universidad y proyectos propios.',
    'projects.hint': 'Haz clic en un planeta o en el sol',
    'projects.legend': 'Tamaño y lunas = tecnologías · anillo = en curso',
    'projects.about': 'Sobre mí',
    'projects.close': 'Volver',
    'projects.prev': 'Proyecto anterior',
    'projects.next': 'Proyecto siguiente',
    'projects.more': 'Más en GitHub',
    'project.tech': 'Tecnologías',
    'project.repo': 'Ver repositorio',
    'project.private': 'Repositorio privado',
    'status.done': 'Terminado',
    'status.in-progress': 'En curso',
    // Contacto
    'contact.label': '03 — Contacto',
    'contact.title': '¿Hablamos?',
    'contact.text': 'Busco prácticas o mi primer empleo. Escríbeme y te respondo lo antes posible.',
    'contact.time': 'En Ciudad Real son las',
    'contact.top': 'Volver arriba',
    'contact.made': 'Hecho con Astro y React',
  },
  en: {
    'meta.title': 'Daniel Gallego Mora — Computer Engineering student',
    'skip': 'Skip to content',
    'newTab': '(opens in a new tab)',
    'nav.label': 'Main',
    'nav.profile': 'Profile',
    'nav.projects': 'Projects',
    'nav.contact': 'Contact',
    'nav.home': 'go to top',
    'lang.switch': 'Español',
    'lang.switchShort': 'ES',
    'theme.toggle': 'Light mode',
    'copy': 'Copy',
    'copied': 'Copied',
    'copy.label': 'Copy email address',
    'cv.download': 'Download CV (Spanish)',
    'hero.kicker': 'Portfolio · {year}',
    'hero.coords': '38.98° N · 3.93° W',
    'hero.hello': "Hi, I'm",
    'hero.role': 'Computer Engineering student',
    'hero.where': 'UCLM · Ciudad Real, Spain',
    'hero.time': 'Time in Ciudad Real',
    'hero.scroll': 'Scroll to get to know me',
    'hero.photo': 'Photo of {name}',
    'hero.hint': 'click the background',
    'ping.cmd': 'ping ciudad-real',
    'ping.reply': '64 bytes from Ciudad Real: icmp_seq={n} ttl=64',
    'ping.bye': '— hi 👋 thanks for poking around —',
    'profile.label': '01 — Profile',
    'profile.facts': 'In short',
    'profile.education': 'Education',
    'profile.degree': 'BSc in Computer Engineering',
    'profile.degreeSub': 'UCLM · School of Computer Science · 2023 — 2027',
    'profile.year': 'Currently in 4th year',
    'profile.languages': 'Languages',
    'profile.location': 'Location',
    'profile.now': 'Right now',
    'profile.other': 'Other',
    'profile.license': 'Driving licence · since 2023',
    'profile.tools': 'What I work with',
    'projects.label': '02 — Projects',
    'projects.title1': 'Things',
    'projects.title2': "I've built",
    'projects.lead': 'University work and personal projects.',
    'projects.hint': 'Click a planet or the sun',
    'projects.legend': 'Size and moons = technologies · ring = in progress',
    'projects.about': 'About me',
    'projects.close': 'Back',
    'projects.prev': 'Previous project',
    'projects.next': 'Next project',
    'projects.more': 'More on GitHub',
    'project.tech': 'Technologies',
    'project.repo': 'View repository',
    'project.private': 'Private repository',
    'status.done': 'Completed',
    'status.in-progress': 'In progress',
    'contact.label': '03 — Contact',
    'contact.title': 'Shall we talk?',
    'contact.text': "I'm looking for an internship or my first job. Drop me an email and I'll get back to you as soon as I can.",
    'contact.time': "In Ciudad Real it's",
    'contact.top': 'Back to top',
    'contact.made': 'Built with Astro and React',
  },
} as const;

export type UiKey = keyof (typeof ui)['es'];

export function useTranslations(lang: Lang) {
  return (key: UiKey, vars: Record<string, string | number> = {}) =>
    Object.entries(vars).reduce<string>(
      (text, [k, v]) => text.replace(`{${k}}`, String(v)),
      ui[lang][key] ?? ui[defaultLang][key],
    );
}

// Nombre de cada área en cada idioma (en los datos se guarda la clave en español)
export const areaNames: Record<string, Localized> = {
  Frontend: { es: 'Frontend', en: 'Frontend' },
  Backend: { es: 'Backend', en: 'Backend' },
  'Bases de datos': { es: 'Bases de datos', en: 'Databases' },
  Redes: { es: 'Redes', en: 'Networking' },
  Sistemas: { es: 'Sistemas', en: 'Systems' },
  'Cloud/DevOps': { es: 'Cloud/DevOps', en: 'Cloud/DevOps' },
  'Datos e IA': { es: 'Datos e IA', en: 'Data & AI' },
  Videojuegos: { es: 'Videojuegos', en: 'Games' },
};
