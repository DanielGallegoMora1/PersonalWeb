// Datos generales de la web. Solo información confirmada por Daniel.
// Los textos van en los dos idiomas: { es: '...', en: '...' }.
// Las traducciones al inglés de textos de Daniel las ha hecho Claude y las revisa Daniel.
// Un enlace vacío ('') hace que NO se muestre.

// Antepone la ruta base del sitio (p. ej. "/PersonalWeb/" en GitHub Pages) a un archivo de public/
export const withBase = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;

export const site = {
  name: 'Daniel Gallego Mora',
  links: {
    github: 'https://github.com/DanielGallegoMora1',
    linkedin: 'https://www.linkedin.com/in/daniel-gallego-mora-1167b043a',
    // CV público SIN teléfono (generado desde el CV original con scripts/cv-sin-telefono.py). Solo en español.
    cv: withBase('cv/CV-Daniel-Gallego-Mora.pdf'),
    cvFile: 'public/cv/CV-Daniel-Gallego-Mora.pdf', // para calcular el tamaño al compilar
    email: 'danielgallegomora@gmail.com',
  },
  // Etiqueta de estado del Inicio
  status: {
    es: 'Buscando prácticas o primer empleo',
    en: 'Looking for an internship or first job',
  },
  // Presentación del Inicio (redactada a partir del CV de Daniel)
  headline: {
    es: 'Estudiante de Ingeniería Informática en la UCLM, en busca de prácticas o primer empleo en TI.',
    en: 'Computer Engineering student at UCLM, looking for an internship or first job in IT.',
  },
  intro: {
    es: 'En los proyectos de la carrera suelo encargarme del diseño y desarrollo de interfaces, tanto en equipo como en solitario.',
    en: 'In university projects I usually take care of designing and building user interfaces, both in teams and on my own.',
  },
  // Meta descripción (SEO): lo que aparece bajo el título en Google
  description: {
    es: 'Portfolio de Daniel Gallego Mora, estudiante de 4º de Ingeniería Informática en la UCLM (Ciudad Real). Busca prácticas o primer empleo en TI: desarrollo, sistemas, redes y cloud.',
    en: 'Portfolio of Daniel Gallego Mora, 4th-year Computer Engineering student at UCLM (Spain), looking for an internship or first job in IT: development, systems, networks and cloud.',
  },
  // Texto de "Sobre mí" escrito por Daniel (resumido a petición suya, dic. 2026)
  about: {
    es: 'Estudio 4º de Ingeniería Informática en la UCLM y termino el grado en 2027. He desarrollado proyectos en equipo y en solitario, y suelo encargarme del diseño y desarrollo de interfaces, apoyándome en herramientas de IA. Busco unas prácticas o un primer empleo donde seguir aprendiendo y aportar desde el primer día.',
    en: "I'm a 4th-year Computer Engineering student at UCLM and I will graduate in 2027. I have built projects both in teams and on my own, and I usually take care of designing and developing user interfaces, helped by AI tools. I'm looking for an internship or a first job where I can keep learning and contribute from day one.",
  },
  // Palabras del "Sobre mí" que se resaltan con el degradado (solo estilo)
  aboutHighlight: {
    es: ['2027', 'interfaces', 'IA', 'prácticas', 'empleo'],
    en: ['2027', 'interfaces', 'AI', 'internship', 'job'],
  },
  // Tarjeta "Ahora mismo" del Inicio
  now: {
    es: 'Cursando 4º de Ingeniería Informática y desarrollando PartyPad para la asignatura de Multimedia.',
    en: 'In my 4th year of Computer Engineering and building PartyPad for the Multimedia course.',
  },
  location: { es: 'Ciudad Real, España', en: 'Ciudad Real, Spain' },
  // Idiomas. `cefr` (1–6 = A1…C2, 7 = nativo) solo sirve para dibujar la barra de nivel.
  languages: [
    { name: { es: 'Español', en: 'Spanish' }, level: { es: 'Nativo', en: 'Native' }, cefr: 7 },
    { name: { es: 'Inglés', en: 'English' }, level: { es: 'B1', en: 'B1' }, cefr: 3 },
  ],
  // Habilidades técnicas, tal cual aparecen en el CV de Daniel
  skills: [
    {
      group: { es: 'Lenguajes y frameworks', en: 'Languages & frameworks' },
      level: { es: 'Nivel medio', en: 'Intermediate' },
      items: ['Python', 'Java', 'Spring Boot', 'Angular', 'SQL', 'C#'],
    },
    {
      group: { es: 'Desarrollo y diseño', en: 'Development & design' },
      level: { es: 'Nivel medio', en: 'Intermediate' },
      items: ['Git', 'Docker', 'VS Code', 'Figma', 'OpenCode', 'Antigravity'],
    },
    {
      group: { es: 'Sistemas y redes', en: 'Systems & networks' },
      level: { es: 'Nivel medio', en: 'Intermediate' },
      items: ['Linux', 'Windows', 'Packet Tracer'],
    },
    {
      group: { es: 'Nociones básicas', en: 'Basic knowledge' },
      level: { es: 'Básico', en: 'Basic' },
      items: ['C', 'R', 'MATLAB', 'Logisim'],
    },
  ],
};

// La foto NO se configura aquí: basta con guardar `src/assets/foto.jpg` (o .png/.webp)
// y Astro la optimiza sola (tamaños y formato WebP). Ver Hero.astro.
