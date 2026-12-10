// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';

// Dirección pública (GitHub Pages: https://<usuario>.github.io/<repo>/).
// Es TEMPORAL: si se cambia el nombre del repo o se usa un dominio propio, solo hay que tocar estas dos líneas
// (con dominio propio: SITE = 'https://midominio.com' y BASE = '/', más un archivo public/CNAME con el dominio).
const SITE = 'https://danielgallegomora1.github.io';
const BASE = '/PersonalWeb';

export default defineConfig({
  // Con `site` se generan las URL absolutas de canonical, hreflang, Open Graph y el sitemap.
  // `base`: la web vive en una subcarpeta; los enlaces internos usan withBase()/getRelativeLocaleUrl() para respetarla.
  site: SITE,
  base: BASE,

  // Idiomas: español por defecto en "/", inglés en "/en/"
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },

  // sitemap.xml para buscadores (se activa cuando hay `site`), con versiones por idioma
  // react(): componentes interactivos ("islas") que solo cargan su JS cuando hacen falta
  integrations: [
    react(),
    sitemap({
      i18n: { defaultLocale: 'es', locales: { es: 'es-ES', en: 'en' } },
    }),
  ],

  vite: {
    // Tailwind CSS v4 como plugin de Vite: genera solo las clases que se usan
    plugins: [tailwindcss()],
  },
});
