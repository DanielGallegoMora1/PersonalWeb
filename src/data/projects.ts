// Tipado de los proyectos y datos derivados para la sección Proyectos.
import data from './projects.json';
import type { Localized } from '../i18n/ui';
import { areaNames } from '../i18n/ui';

export interface Project {
  id: string;
  name: string; // nombre corto tipo repositorio (cabecera de la tarjeta)
  title: Localized;
  summary: Localized;
  context: Localized;
  year: number;
  team: number; // 1 = individual
  status: 'done' | 'in-progress';
  areas: string[]; // claves de areaNames
  tech: string[];
  role: Localized;
  result: Localized;
  grade: number | null;
  repo: string | null; // null = repositorio privado o de otra persona
}

export const projects = data as Project[];

// Tecnologías usadas, ordenadas alfabéticamente sin distinguir mayúsculas
export const usedTech = [...new Set(projects.flatMap((p) => p.tech))].sort((a, b) =>
  a.localeCompare(b, 'es', { sensitivity: 'base' }),
);

// Comprobación en la compilación: un área desconocida rompe la build en vez de pasar desapercibida
for (const p of projects) {
  for (const a of p.areas) {
    if (!areaNames[a]) throw new Error(`Proyecto "${p.id}": área desconocida "${a}". Añádela a areaNames en src/i18n/ui.ts`);
  }
}

// Nº de proyectos que usan cada tecnología (para las marcas ↔ y la nube de Proyectos)
export const techCount: Record<string, number> = {};
for (const p of projects) for (const t of p.tech) techCount[t] = (techCount[t] ?? 0) + 1;

// Color de cada proyecto (cartas y nube de tecnologías de Proyectos) (se asigna por orden; vistosos en ambos temas)
const graphPalette = ['#8b9dff', '#5eead4', '#f472b6', '#fbbf24', '#38bdf8', '#c084fc', '#a3e635', '#fb7185'];
export const projectColor = (id: string) => graphPalette[projects.findIndex((p) => p.id === id) % graphPalette.length];
