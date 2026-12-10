# CLAUDE.md — Portfolio personal de Daniel Gallego Mora

Contexto y reglas para trabajar en este repositorio. Mantener actualizado cuando se tomen decisiones nuevas.

## Sobre el autor (datos confirmados, no ampliar sin preguntar)
- Daniel Gallego Mora.
- 4º de Ingeniería Informática, UCLM (Ciudad Real).
- Busca prácticas o primer empleo en TI. Intereses: sistemas, redes, desarrollo y cloud (sin puesto concreto).
- GitHub: `DanielGallegoMora1`. Los proyectos son trabajos y laboratorios de la universidad y proyectos propios.
- Idiomas: español (nativo), inglés (B1).
- Fin de grado previsto: 2027. Suele encargarse del diseño y desarrollo de front-end/interfaces, con apoyo de IA.
- Contacto público: LinkedIn `daniel-gallego-mora-1167b043a`, email `danielgallegomora@gmail.com` (autorizado por Daniel).
- **El teléfono NO se publica en la web** (confirmado). El CV público (`public/cv/CV-Daniel-Gallego-Mora.pdf`) es el CV original sin teléfono.
- Foto: habrá foto, aún no existe → hueco reservado. Para ponerla: guardar `src/assets/foto.jpg` (o .png/.webp); Astro la redimensiona y convierte a WebP solo.
- CV: **definitivo** desde el 11 dic. 2026 (diseño de dos columnas, con foto). La versión pública quita la etiqueta "TELÉFONO" y el número de la columna lateral.

## Objetivo de la web
Portfolio para buscar trabajo: profesional, rápido y bien adaptado a móvil.
- Una sola página con scroll y 4 secciones, en este orden: **Inicio** (solo nombre e info personal, nada de proyectos ni conocimientos), **Perfil** (sobre mí, "En corto" con formación, idiomas, ahora mismo, ubicación y carnet, y herramientas; la parte "Me interesa" se quitó a petición de Daniel), **Proyectos** (aparecen uno a uno al bajar) y **¿Hablamos?** (contacto y enlaces).
- Titular claro arriba: quién es y qué busca.
- Botón de descarga del CV (PDF) y enlaces visibles a LinkedIn y GitHub.
- Proyectos en un sistema solar interactivo, muy visual y con poco texto (decisión de Daniel, dic. 2026). **Sin estadísticas** (nº de proyectos, nº de tecnologías…) ni grafo.
- Cada proyecto se muestra con: nombre, una frase corta, tecnologías y enlace al repo (papel y resultado se quitaron de la vista a petición de Daniel).
- Proyectos en un archivo de datos; las tarjetas se generan a partir de él.
- Modo claro/oscuro. **Rediseño (dic. 2026):** estilo "oscuro cinematográfico", rehecho de cero a petición de Daniel. El contenido NO cambia; info personal solo la confirmada.
- Accesible (WCAG AA como referencia) y con SEO básico.

## Reglas de trabajo
1. Pasos pequeños. Al terminar cada paso, **parar y esperar revisión**.
   - Paso 1: estructura y diseño base ✅
   - Paso 2: proyectos (datos + tarjetas + filtros) ✅
   - Paso 3: CV y contacto ✅
   - Paso 4: modo oscuro, inglés, SEO, rendimiento ✅ (pendiente de revisión)
   - Paso 5: despliegue — configuración y workflow listos (11 dic. 2026); falta commit/push, repo público y activar Pages
   - Rediseño de la interfaz (antes del despliegue):
     - Intento 1 (tech oscuro + constelación): descartado por Daniel.
     - Intento 2: rehecho de cero, oscuro cinematográfico, 4 secciones completas ✅
     - Ajustes (dic. 2026): fuente Unbounded, fondo de red global + easter egg del ping, "En corto" en color, sobre de cartas ✅
     - Ajustes 2: "Sobre mí" resumido, sobre de cartas y galería horizontal descartados → sistema solar, contacto sin "en TI" ✅
     - Ajustes 3: sol DG clicable con ficha, planetas más detallados, detalles generales (progreso, menú activo, cursor, inclinación, ola en ¿Hablamos?, cohete) ✅
     - Ajustes 4: más detalles (letras del nombre que cambian de grosor, separadores con paquete de luz, etiquetas que se descifran, palabras clave resaltadas en "Sobre mí", punto "hoy" en el grado, firma gigante en el pie, logo animado, mensaje en consola, título de pestaña, barra de scroll) ✅ (pendiente de revisión)
     - Después: ajustes que pida Daniel, Lighthouse y limpieza final
2. **No hacer commit ni push a GitHub sin que Daniel lo pida explícitamente.**
3. Explicar brevemente las decisiones importantes: Daniel tiene que poder defender el código en una entrevista.
4. **No inventar datos** sobre Daniel ni sus proyectos. Si falta algo, preguntar. Usar huecos vacíos antes que texto inventado.
5. Proyectos: leer los repos que Daniel indique, proponer resumen + tecnologías + qué destacar. Daniel corrige, sobre todo su papel.
6. **Nunca** publicar claves, contraseñas, datos personales no autorizados ni material que la universidad no permita publicar (enunciados, soluciones de prácticas evaluables, etc.).

## Stack y decisiones
| Decisión | Elección | Motivo |
|---|---|---|
| Framework | **Astro** (v7) | Genera HTML estático: 0 KB de JS por defecto, rápido. Permite componentes y generar las tarjetas desde datos en tiempo de compilación sin montar nada a mano. |
| Estilos | **Tailwind CSS v4** (plugin de Vite) con tokens propios en `src/styles/global.css` (`paper`, `ink`, `muted`, `line`, `accent`, `accent-2`, `on-accent`…) y utilidades `.glass`, `.text-gradient`, `.ring-gradient` | Tailwind solo genera las clases usadas. El tema claro redefine los tokens (mismos nombres → todos los componentes cambian a la vez). |
| Interactividad | **Islas de React 19 + Motion** en `src/components/react/`: `NetworkField` (fondo global, `client:idle`), `Hero` (`client:load`), `ScrollWords`, `ScrollScale` (`client:visible`), `ProjectsSolar` (`client:idle`). Desplazamiento suave con **Lenis** (expuesto en `window.lenis`). Apariciones simples con `[data-reveal]` + IntersectionObserver | Astro genera HTML estático y solo hidrata las islas; sin JS se lee todo. Con reduced-motion no hay animaciones (forzado también en CSS porque la hidratación no corrige estilos en línea). |
| Proyectos | `ProjectsSolar`: **sistema solar interactivo** a pantalla completa (escritorio; escala según ancho y alto de la ventana). Sol = DG, **también clicable** → ficha de Daniel (estado, formación, ubicación, idiomas, enlaces). Cada proyecto es un planeta de su color en una órbita elíptica; tamaño y nº de lunas = nº de tecnologías, anillo (3D, dos mitades) = en curso; superficie por turnos (gas/rocoso/hielo) que gira; el lado iluminado mira al sol (fases); estela en la órbita; estrellas con paralaje y estrellas fugaces. Velocidad según la 3.ª ley de Kepler (ω ∝ r^-1.5). Hover frena el sistema; clic → zoom de cámara + ficha; pasar el ratón por una tecnología de la ficha ilumina su luna; ← → (sol incluido) y Esc. Bucle rAF que escribe estilos directamente y se pausa fuera de pantalla. Móvil / sin JS: lista con los mismos datos (`.solar-list`) | Decisión de Daniel (dic. 2026): más llamativo, poco texto y sin scroll horizontal. Sustituye al sobre de cartas y a la galería horizontal (descartados). Papel, resultado y nota siguen en el JSON pero no se muestran. |
| Iconos | **@lucide/astro** (mismos iconos que la referencia) + SVG propios para GitHub/LinkedIn (`Icon.astro`) | Lucide genera SVG en la compilación: 0 JS. Lucide no incluye logos de marcas. |
| Tipografía | Inter (texto) + **Unbounded** (`font-display`, titulares en mayúsculas) + **Inter Tight** (`font-tight`, párrafos grandes y cinta de herramientas) + **Instrument Serif** cursiva (acentos: títulos de proyecto, email) + **JetBrains Mono** (etiquetas), autoalojadas con Fontsource | Daniel no quería la fuente anterior del Inicio. Sin Google Fonts. |
| Estilo visual | **Oscuro cinematográfico** con color: fondo global `NetworkField` (red de nodos en canvas + paquetes que viajan + manchas de color). Cada sección fija sus colores con `data-tint` y el fondo transiciona; en Proyectos usa el color de la carta activa. **Easter egg**: clic en el fondo → onda de "ping" + mini terminal. "En corto": tarjetas `.fact` con color propio (`--c`), borde cónico animado y luz que sigue al cursor | Daniel pidió más color y animación, y un fondo con sentido (red ↔ intereses en redes/sistemas). Solo datos reales; coordenadas y hora de Ciudad Real son datos públicos. |
| Cartas de proyecto | Carta con degradado del color del proyecto, número hueco gigante y órbitas con un punto por tecnología | Visual propio sin capturas inventadas. |
| Datos | `src/data/site.ts` (enlaces y perfil) y `src/data/projects.json` (proyectos) | Añadir un proyecto = añadir un objeto al JSON. |
| Enlaces sin dato | Si un enlace (CV, LinkedIn, email) está vacío, **no se muestra** | Evita enlaces rotos y datos inventados. |
| Tema | **Oscuro por defecto** (rediseño tech, elegido por Daniel). Claro opcional con `data-theme="light"` desde `ThemeToggle.astro`, recordado en `localStorage` y aplicado en `<head>` antes de pintar. Variantes `dark:` (= no claro) y `light:` | Sustituye a la decisión anterior (claro por defecto, estilo editorial crema). |
| JS en cliente | Islas React para lo ligado al scroll; `<script>` pequeños para tema, cabecera (se oculta + sección activa en el menú), copiar email, hora, botones magnéticos, inclinación 3D de las tarjetas "En corto" y aro que sigue al cursor. Barra de progreso de lectura en CSS puro (`animation-timeline: scroll()`) | |
| Idiomas | i18n nativo de Astro: `/` (es) y `/en/`. Textos fijos en `src/i18n/ui.ts`; datos con `{es, en}` en `site.ts` y `projects.json`. Ambas rutas renderizan `Home.astro` con `lang` | Sin librerías; HTML estático por idioma, bueno para SEO (`hreflang`). El CV PDF solo existe en español (se indica en la versión inglesa). |
| SEO | `<title>`/description por idioma, canonical + hreflang, Open Graph con `public/og.png` (1200×630), JSON-LD `Person`, `robots.txt` (endpoint) y sitemap (`@astrojs/sitemap`) | Las URL absolutas (canonical, hreflang, og:url/og:image, sitemap) salen de `site` + `base` en `astro.config.mjs`. |
| Rendimiento | Islas con `client:idle`/`client:visible` (el JS se carga cuando hace falta), canvas pausado fuera de pantalla, CSS ~9 KB gzip, fuentes autoalojadas solo latín con precarga, foto con `astro:assets` | Coste asumido del rediseño: ~137 KB gzip de JS. Revisar con Lighthouse en R5. |
| Despliegue | GitHub Pages con GitHub Actions (Daniel delega la elección) | Gratis, en el mismo sitio que el código, deploy automático al hacer push a `main`. |

## Proyectos
- Repos elegidos: `PartyPad`, `isi-DriveMind` (públicos, de Daniel), `TySWeb2627` (privado, de Daniel), `IPOKemonExplorer` y `BackUpBPozuelo` (privados, de compañeros de equipo).
- Repo privado o ajeno → la tarjeta va **sin enlace** salvo que Daniel diga otra cosa.
- BackUpBPozuelo: el trabajo de Daniel está en las ramas `diseno_pagina_ppal` y `Sprint2` (aún sin fusionar en `main`). Proyecto en desarrollo, sin entregar.
- `Bayes-Munchen` (privado, Kaggle NLI, equipo de 4) también incluido. TySWeb2627 = "Sistema de gestión de bicicletas" del CV (individual).
- DriveMind e IPOkemon: **sin papel fijo** (cada uno hacía lo que podía); el texto de papel lo dice así y enumera aportaciones visibles en sus commits.
- Notas: solo se muestra la de IPOkemon (8,2, campo `grade`); el resto va con `grade: null`. IA de DriveMind: Hugging Face.
- Las áreas del filtro se generan solo con las que usan los proyectos; los nombres traducidos están en `areaNames` (`src/i18n/ui.ts`). Un área desconocida rompe la build a propósito.
- No publicar enunciados (p. ej. `enunciado2.2.docx`), credenciales ni volcados de BD.
- Áreas del filtro: Frontend (preferida de Daniel, va primero), Backend, Bases de datos, Redes, Sistemas, Cloud/DevOps.
- Esquema previsto de cada proyecto en `projects.json`: `id, title{es,en}, summary{es,en}, areas[], tech[], role{es,en}, result{es,en}, team, context{es,en}, year, status (en curso|terminado), repo|null`.

## Estructura de carpetas
```
PersonalWeb/
├── CLAUDE.md
├── README.md
├── astro.config.mjs        # configuración de Astro (site/base para GitHub Pages)
├── package.json
├── tsconfig.json
├── public/                 # se copia tal cual al sitio final
│   ├── favicon.svg
│   ├── og.png              # imagen de vista previa al compartir (Open Graph)
│   └── cv/                 # PDF público del CV (sin teléfono)
├── src/
│   ├── assets/             # foto.jpg cuando exista (optimizada por Astro)
│   ├── i18n/ui.ts          # textos de la interfaz en es/en
│   ├── data/
│   │   ├── site.ts         # nombre, titular, enlaces (GitHub, LinkedIn, CV, email)
│   │   └── projects.json   # lista de proyectos (fuente de las tarjetas)
│   ├── layouts/
│   │   └── BaseLayout.astro  # <html>, <head> (SEO), cabecera y pie
│   ├── components/
│   │   ├── Header.astro      # cabecera mínima (se oculta al bajar)
│   │   ├── Home.astro        # orden de secciones (usado por / y /en/)
│   │   ├── Profile.astro     # Perfil
│   │   ├── Projects.astro    # Proyectos (prepara datos para ProjectsSolar)
│   │   ├── Contact.astro     # ¿Hablamos? + pie (con firma gigante)
│   │   ├── Divider.astro     # separador decorativo entre secciones
│   │   └── react/            # islas: NetworkField, Hero, ScrollWords, ProjectsSolar, ScrollScale
│   ├── pages/
│   │   ├── index.astro       # página en español (/)
│   │   ├── en/index.astro    # página en inglés (/en/)
│   │   └── robots.txt.ts     # robots.txt generado
│   └── styles/
│       └── global.css        # variables de diseño, temas, estilos base
├── scripts/
│   └── cv-sin-telefono.py  # genera el CV público quitando el teléfono
└── .github/workflows/      # deploy (paso 4)
```

## CV público (sin teléfono)
- El CV original de Daniel NO está en el repo. La versión pública se genera con `scripts/cv-sin-telefono.py`:
  detecta un teléfono español en la 1ª página, lo elimina de verdad (redacción) y reescribe la línea centrada
  con Latin Modern Roman completa (texto legible por ATS). Si queda algún teléfono, no guarda el archivo.
- Requisitos: `pip install pymupdf` (mejor en un venv) y `lmroman10-regular.otf` (CTAN, `fonts/lm`).
- Uso: `python scripts/cv-sin-telefono.py CV_original.pdf public/cv/CV-Daniel-Gallego-Mora.pdf lmroman10-regular.otf`
- Comprobar siempre después: `pdftotext public/cv/CV-Daniel-Gallego-Mora.pdf - | head`
- **El script solo sirve para el CV antiguo (LaTeX, línea centrada).** El CV definitivo (dos columnas, generado con Chrome) se limpió con una redacción de PyMuPDF sobre el rectángulo de la etiqueta y el número (x 20–160, y 220–244 pt), sin rellenar ni tocar el fondo; luego se comprobó que no quedaba ningún teléfono. Si Daniel cambia el CV, repetir y revisar las coordenadas.
- El CV definitivo solo enlaza a la web personal, GitHub y LinkedIn (ya no hay enlaces a repos privados).

## Pendiente para el despliegue (paso 5)
- `site` y `base` configurados en `astro.config.mjs` (constantes `SITE`/`BASE`; la dirección es temporal) ✅
- Workflow `.github/workflows/deploy.yml` (withastro/action + deploy-pages) ✅. Falta: repo público y *Settings → Pages → Source: GitHub Actions*.
- CLAUDE.md ya sin usuarios de compañeros ni notas no publicadas (11 dic. 2026). **Ojo: el commit `c757739` del historial sí los contiene.**
- Pasar Lighthouse a la web publicada.

## Comandos
- `npm install` — instalar dependencias
- `npm run dev` — servidor local en http://localhost:4321
- `npm run build` — genera el sitio estático en `dist/`
- `npm run preview` — sirve `dist/` para comprobar la build

## Convenciones
- Web bilingüe: **español por defecto (`/`) y opción en inglés (`/en/`)**, con enlace ES/EN en la cabecera. Se implementa en el paso 4, pero los datos ya se escriben con los dos idiomas (`{ "es": "...", "en": "..." }`). Las traducciones de textos de Daniel las revisa él.
- HTML semántico: `header`, `nav`, `main`, `section` con `aria-labelledby`, un solo `h1`.
- Colores siempre mediante variables de `global.css`; contraste mínimo AA en ambos temas.
- Animaciones permitidas (rediseño), pero **siempre** respetando `prefers-reduced-motion` y sin bloquear el contenido.
