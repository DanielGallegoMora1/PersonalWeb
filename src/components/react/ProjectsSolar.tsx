// Proyectos como un SISTEMA SOLAR interactivo.
//
// - El "sol" es Daniel (DG): al pulsarlo se abre su ficha (estado, formación, idiomas y enlaces).
// - Cada proyecto es un planeta de su color que orbita alrededor del sol.
// - Los datos dan forma al dibujo: tamaño del planeta = nº de tecnologías, cada luna = una
//   tecnología (al pasar el ratón por una tecnología de la ficha, su luna se ilumina con el
//   nombre), anillo = proyecto en curso.
// - Las órbitas son elipses (vista inclinada) y la velocidad sigue la 3.ª ley de Kepler
//   (periodo ∝ radio^1.5): los planetas exteriores van más despacio.
// - Iluminación: el lado iluminado de cada planeta mira siempre al sol. Cuando el planeta pasa
//   por delante del sol vemos más su cara nocturna (como las fases de la Luna).
// - Pasar el ratón por un planeta frena el sistema; hacer clic hace zoom de "cámara" hacia él
//   y abre su ficha. Flechas ← → para ir de uno a otro (el sol incluido), Esc para volver.
// - Rendimiento: las posiciones se actualizan en un bucle requestAnimationFrame escribiendo
//   directamente el estilo (sin re-renderizar React 60 veces por segundo) y el bucle se para
//   cuando la sección no está en pantalla o la pestaña está oculta.
// - Móvil, sin JavaScript o lectores de pantalla: debajo hay una lista normal con lo mismo
//   (en escritorio con JS se oculta desde CSS: ver .solar-list en global.css).
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';

export interface SolarProject {
  id: string;
  name: string;
  owner: string | null;
  description: string;
  repo: string | null;
  status: 'done' | 'in-progress';
  statusLabel: string;
  year: number;
  tech: string[];
  color: string;
}
export interface SolarMe {
  name: string;
  status: string;
  degree: string;
  degreeSub: string;
  location: string;
  languages: { name: string; level: string }[];
  email: string;
  linkedin: string;
  github: string;
  cv: string;
}
interface Labels {
  repo: string;
  private: string;
  tech: string;
  newTab: string;
  hint: string;
  legend: string;
  close: string;
  prev: string;
  next: string;
  more: string;
  about: string; // "Sobre mí"
  education: string;
  languages: string;
  location: string;
  cv: string;
}
interface Props {
  projects: SolarProject[];
  me: SolarMe;
  labels: Labels;
}

const pad = (n: number) => String(n).padStart(2, '0');
const TILT = 0.38; // aplastamiento vertical de las órbitas (vista inclinada)
const ZOOM = 1.8;
const SUN = -1; // "índice" del sol en la navegación
const TRAIL = [0.12, 0.24, 0.38, 0.55]; // tramos de la estela (radianes por detrás del planeta)
const KINDS = ['gas', 'rock', 'ice'] as const; // tipo de superficie, por turnos

const planetSize = (p: SolarProject) => 34 + p.tech.length * 4;

// Números pseudoaleatorios con semilla: las estrellas salen iguales en el servidor y el cliente
function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
const STARS = (() => {
  const r = seeded(7);
  return Array.from({ length: 140 }, () => ({ x: r() * 100, y: r() * 100, s: r() < 0.85 ? 1 : 2, d: r() * 6, o: 0.25 + r() * 0.6 }));
})();

// ---------- Planeta ----------
// Capas: esfera (con la luz hacia el sol: --lx/--ly) · superficie animada (bandas, cráteres o
// casquetes polares) · sombra nocturna (--night) · borde de atmósfera · anillo en dos mitades
// (la de atrás por detrás de la esfera y la de delante por encima, para que se vea en 3D).
function Planet({ p, size, kind, still = false }: { p: SolarProject; size: number; kind: (typeof KINDS)[number]; still?: boolean }) {
  const c = p.color;
  const ring = p.status === 'in-progress';
  const ringStyle = (half: 'back' | 'front'): CSSProperties => ({
    width: size * 2.05,
    height: size * 0.62,
    transform: 'translate(-50%, -50%) rotate(-16deg)',
    background: `radial-gradient(closest-side, transparent 58%, ${c}cc 60%, ${c}55 66%, transparent 69%, ${c}88 72%, ${c}33 80%, transparent 84%)`,
    clipPath: half === 'back' ? 'inset(0 0 50% 0)' : 'inset(50% 0 0 0)',
  });
  return (
    <span className="relative block" style={{ width: size, height: size, ['--s' as string]: `${size}px` }}>
      {ring && <span className="absolute top-1/2 left-1/2" style={ringStyle('back')} />}
      <span
        className="absolute inset-0 overflow-hidden rounded-full"
        style={{
          background: `radial-gradient(circle at calc(50% + var(--lx, -0.4) * 34%) calc(50% + var(--ly, -0.45) * 34%), color-mix(in srgb, ${c} 35%, white) 0%, ${c} 42%, color-mix(in srgb, ${c} 28%, #050507) 100%)`,
          boxShadow: `0 0 ${size * 0.7}px -${size * 0.12}px ${c}`,
        }}
      >
        <span className="planet-surface absolute inset-0" data-kind={kind} />
        {/* Cara nocturna: oscurece el lado contrario al sol */}
        <span
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at calc(50% + var(--lx, -0.4) * 45%) calc(50% + var(--ly, -0.45) * 45%), transparent 32%, rgb(3 3 8 / 0.82) 78%)',
            opacity: 'var(--night, 0.75)',
          }}
        />
        {/* Atmósfera: borde fino iluminado */}
        <span className="absolute inset-0 rounded-full" style={{ boxShadow: `inset 0 0 ${size * 0.12}px ${c}aa, inset 0 0 0 1px rgb(255 255 255 / 0.08)` }} />
      </span>
      {ring && <span className="absolute top-1/2 left-1/2" style={ringStyle('front')} />}
      {still &&
        p.tech.map((_, k) => {
          const a = (k / p.tech.length) * Math.PI * 2;
          return (
            <span
              key={k}
              className="absolute size-1 rounded-full bg-ink/70"
              style={{ left: size / 2 + Math.cos(a) * size * 0.9 - 2, top: size / 2 + Math.sin(a) * size * 0.9 * TILT - 2 }}
            />
          );
        })}
    </span>
  );
}

// ---------- Sol (DG) ----------
function Sun({ size }: { size: number }) {
  return (
    <span className="relative block" style={{ width: size, height: size }}>
      {/* Halo y rayos */}
      <span className="absolute -inset-[70%] rounded-full bg-[radial-gradient(closest-side,rgb(139_157_255/0.35),rgb(94_234_212/0.08)_60%,transparent)]" />
      <span className="sun-rays absolute -inset-[55%] rounded-full opacity-60 [mask-image:radial-gradient(closest-side,transparent_38%,#000_45%,transparent_100%)] bg-[repeating-conic-gradient(from_0deg,rgb(201_209_255/0.5)_0deg_2deg,transparent_2deg_14deg)]" />
      <span className="sun-corona absolute -inset-[18%] rounded-full border border-accent/40" />
      <span className="sun-corona absolute -inset-[18%] rounded-full border border-accent-2/30 [animation-delay:-1.6s]" />
      {/* Superficie: plasma que gira */}
      <span
        className="absolute inset-0 overflow-hidden rounded-full"
        style={{
          background: 'radial-gradient(circle at 38% 32%, #ffffff 0%, #dfe4ff 16%, #a9b5ff 38%, #6f7fe8 66%, #2c3480 100%)',
          boxShadow: '0 0 60px 12px rgb(139 157 255 / 0.55), 0 0 160px 40px rgb(139 157 255 / 0.18), inset -10px -14px 30px rgb(20 24 80 / 0.55)',
        }}
      >
        <span className="sun-plasma absolute -inset-1/4 mix-blend-overlay bg-[conic-gradient(from_0deg,transparent,rgb(255_255_255/0.5),transparent_30%,rgb(94_234_212/0.45)_45%,transparent_60%,rgb(255_255_255/0.35)_80%,transparent)]" />
        <span className="sun-plasma absolute -inset-1/4 mix-blend-soft-light [animation-direction:reverse] [animation-duration:31s] bg-[radial-gradient(circle_at_30%_70%,rgb(255_255_255/0.6),transparent_25%),radial-gradient(circle_at_70%_30%,rgb(94_234_212/0.5),transparent_22%)]" />
      </span>
      <span className="absolute inset-0 grid place-items-center font-display font-black tracking-tight text-[#0b0d24]" style={{ fontSize: size * 0.2 }}>
        DG
      </span>
    </span>
  );
}

// ---------- Ficha (paneles de la derecha) ----------
function PanelShell({ children, idKey, reduce }: { children: ReactNode; idKey: string; reduce: boolean | null }) {
  return (
    <motion.div
      key={idKey}
      role="region"
      initial={reduce ? false : { opacity: 0, x: 40, filter: 'blur(8px)' }}
      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
      exit={reduce ? undefined : { opacity: 0, x: 20, filter: 'blur(6px)' }}
      transition={{ duration: 0.6, delay: reduce ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="absolute top-1/2 right-[max(2.5rem,calc((100%-1400px)/2+2.5rem))] z-50 w-[min(40%,520px)] -translate-y-1/2"
    >
      {children}
    </motion.div>
  );
}

export default function ProjectsSolar({ projects, me, labels }: Props) {
  const n = projects.length;
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const planetRefs = useRef<(HTMLDivElement | null)[]>([]);
  const moonRefs = useRef<(HTMLSpanElement | null)[][]>([]);
  const trailRefs = useRef<(SVGPathElement | null)[][]>([]);
  const angles = useRef(projects.map((_, i) => i * 2.39996 + 0.6)); // reparto con el ángulo áureo
  const speed = useRef(1);
  const hovering = useRef(false);
  const visible = useRef(false);
  const [W, setW] = useState(1440);
  const [H, setH] = useState(900);
  const [focus, setFocus] = useState<number | null>(null); // null = vista general · -1 = sol
  const focusRef = useRef<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [hoverTech, setHoverTech] = useState<string | null>(null); // tecnología señalada en la ficha → su luna se ilumina
  const [cam, setCam] = useState({ x: 0, y: 0, s: 1 });

  // Escala del sistema: ocupa toda la pantalla. La órbita exterior llega al ~42 % del ancho,
  // sin pasarse del alto disponible (deja sitio arriba para la pista y abajo para los nombres).
  const K = Math.max(0.6, Math.min((0.42 * W) / 520, (H - 200) / (2 * 520 * TILT)));
  const PS = Math.min(1.5, Math.max(0.9, K)); // tamaño de planetas y sol
  // (useMemo: solo se recalculan si cambia el tamaño, así el bucle no se reinicia en cada render)
  const rx = useMemo(() => projects.map((_, i) => K * (150 + (i * 370) / Math.max(1, n - 1))), [K, n, projects]);
  const omega = useMemo(() => rx.map((r) => 0.32 * Math.pow(rx[0] / r, 1.5)), [rx]); // Kepler: ω ∝ r^-1.5

  // Punto de la órbita i en el ángulo a
  const at = useCallback((i: number, a: number) => [Math.cos(a) * rx[i], Math.sin(a) * rx[i] * TILT] as const, [rx]);

  // Coloca planetas, luces, lunas y estelas según los ángulos actuales
  const place = useCallback(
    (t: number) => {
      projects.forEach((p, i) => {
        const el = planetRefs.current[i];
        if (!el) return;
        const a = angles.current[i];
        const [x, y] = at(i, a);
        const s = Math.sin(a);
        const depth = (s + 1) / 2; // 0 = detrás del sol, 1 = delante
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${0.72 + 0.38 * depth})`;
        el.style.zIndex = String(s > 0 ? 30 + Math.round(depth * 10) : 5 + Math.round(depth * 4));
        // Luz: el punto brillante mira al sol; delante del sol se ve más la cara nocturna
        el.style.setProperty('--lx', (-Math.cos(a) * 0.9).toFixed(3));
        el.style.setProperty('--ly', (-s * 0.4 - 0.15).toFixed(3));
        el.style.setProperty('--night', (0.35 + 0.5 * Math.max(0, s)).toFixed(3));
        // Lunas: una por tecnología, en una órbita propia aplastada
        const size = planetSize(p) * PS;
        moonRefs.current[i]?.forEach((m, j) => {
          if (!m) return;
          const b = t * (0.55 + (j % 3) * 0.14) + (j / p.tech.length) * Math.PI * 2;
          const r = size * (0.8 + (j % 2) * 0.24);
          m.style.transform = `translate(${Math.cos(b) * r}px, ${Math.sin(b) * r * TILT}px)`;
          m.style.zIndex = Math.sin(b) > 0 ? '3' : '1';
        });
        // Estela: varios tramos de arco por detrás del planeta, cada vez más tenues
        trailRefs.current[i]?.forEach((path, k) => {
          if (!path) return;
          const a1 = a - TRAIL[k];
          const a2 = k === 0 ? a : a - TRAIL[k - 1];
          const [x1, y1] = at(i, a1);
          const [x2, y2] = at(i, a2);
          path.setAttribute('d', `M${x1.toFixed(1)} ${y1.toFixed(1)}A${rx[i].toFixed(1)} ${(rx[i] * TILT).toFixed(1)} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`);
        });
      });
    },
    [projects, rx, at, PS],
  );

  // Tamaño del escenario
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      setW(e.contentRect.width);
      setH(e.contentRect.height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Bucle de animación
  useEffect(() => {
    if (reduce) {
      place(0);
      return;
    }
    let raf = 0;
    let last = performance.now();
    let t = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const f = focusRef.current;
      // Parado si se mira un planeta o se pasa el ratón; con el sol abierto, giran despacio
      const target = f === SUN ? 0.35 : f !== null || hovering.current ? 0 : 1;
      speed.current += (target - speed.current) * Math.min(1, dt * 5);
      t += dt * (f !== null ? 1 : speed.current * 0.7 + 0.3);
      angles.current = angles.current.map((a, i) => a + omega[i] * dt * speed.current);
      place(t);
      raf = visible.current && !document.hidden ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (!raf && visible.current && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
      start();
    });
    if (stageRef.current) io.observe(stageRef.current);
    document.addEventListener('visibilitychange', start);
    place(0);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener('visibilitychange', start);
    };
  }, [reduce, place, omega]);

  // Cámara: lleva lo elegido a la izquierda (la ficha ocupa la derecha) y amplía
  const open = useCallback(
    (i: number | null) => {
      focusRef.current = i;
      setFocus(i);
      const section = stageRef.current?.closest<HTMLElement>('section');
      if (i === null) {
        setCam({ x: 0, y: 0, s: 1 });
        if (section) section.dataset.tint = '#8b9dff,#c084fc';
        return;
      }
      if (i === SUN) {
        setCam({ x: -W * 0.24, y: 0, s: 1.35 });
        if (section) section.dataset.tint = '#8b9dff,#5eead4';
        return;
      }
      speed.current = 0;
      const [px, py] = at(i, angles.current[i]);
      setCam({ x: -W * 0.24 - px * ZOOM, y: -py * ZOOM, s: ZOOM });
      if (section) section.dataset.tint = `${projects[i].color},#5eead4`;
    },
    [W, at, projects],
  );

  // Orden de navegación: sol, 01, 02…
  const order = useMemo(() => [SUN, ...projects.map((_, i) => i)], [projects]);
  const step = useCallback(
    (dir: 1 | -1) => {
      if (focusRef.current === null) return;
      const k = order.indexOf(focusRef.current);
      open(order[(k + dir + order.length) % order.length]);
    },
    [order, open],
  );

  // Teclado: Esc cierra, ← → cambian
  useEffect(() => {
    if (focus === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') open(null);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [focus, open, step]);

  const current = focus !== null && focus !== SUN ? projects[focus] : null;
  const camTransition = reduce ? 'none' : 'transform 1.2s cubic-bezier(0.16, 1, 0.3, 1)';
  const sunSize = 116 * PS;
  const edge = 'max(2.5rem, calc((100% - 1400px) / 2 + 2.5rem))';

  const nav = (
    <div className="mt-10 flex items-center gap-2">
      <button type="button" onClick={() => step(-1)} className="grid size-11 cursor-pointer place-items-center rounded-full border border-line transition hover:border-ink" aria-label={labels.prev}>
        ←
      </button>
      <button type="button" onClick={() => step(1)} className="grid size-11 cursor-pointer place-items-center rounded-full border border-line transition hover:border-ink" aria-label={labels.next}>
        →
      </button>
      <button
        type="button"
        onClick={() => open(null)}
        className="ml-2 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-line px-4 font-mono text-[11px] tracking-[0.16em] text-muted uppercase transition hover:border-ink hover:text-ink"
      >
        ✕ {labels.close}
      </button>
      <span className="ml-auto font-mono text-[10px] tracking-[0.16em] text-muted/70 uppercase" aria-hidden="true">
        ← → · esc
      </span>
    </div>
  );

  return (
    <>
      {/* ---------- Escenario (escritorio con JS) ---------- */}
      <div
        ref={stageRef}
        data-no-ping
        className="solar-stage relative overflow-hidden select-none"
        style={{ height: '100svh', minHeight: 640 }}
        onClick={(e) => e.target === e.currentTarget && open(null)}
      >
        {/* Estrellas (se mueven un poco con la cámara: paralaje) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[6%]"
          style={{ transform: `translate(${cam.x * 0.06}px, ${cam.y * 0.06}px) scale(${1 + (cam.s - 1) * 0.06})`, transition: camTransition }}
        >
          {STARS.map((s, i) => (
            <span
              key={i}
              className="star absolute rounded-full bg-ink"
              style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, opacity: s.o, animationDelay: `-${s.d}s` }}
            />
          ))}
          <span className="shooting-star absolute top-[12%] left-[8%]" />
          <span className="shooting-star absolute top-[30%] left-[55%] [animation-delay:-6.5s]" />
        </div>

        {/* Mundo: todo lo que se mueve con la cámara */}
        <div className="pointer-events-none absolute top-1/2 left-1/2" style={{ transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})`, transition: camTransition }}>
          {/* Órbitas y estelas */}
          <svg className={`absolute transition-opacity duration-700 ${current ? 'opacity-40' : ''}`} width="1" height="1" style={{ overflow: 'visible' }} aria-hidden="true">
            {projects.map((p, i) => {
              const lit = focus === i || hovered === i;
              return (
                <g key={p.id} opacity={current && focus !== i ? 0.25 : 1} style={{ transition: 'opacity .7s' }}>
                  <ellipse
                    cx="0"
                    cy="0"
                    rx={rx[i]}
                    ry={rx[i] * TILT}
                    fill="none"
                    stroke={lit ? p.color : 'var(--color-ink)'}
                    strokeOpacity={lit ? 0.65 : 0.16}
                    strokeDasharray={lit ? undefined : '2 7'}
                    vectorEffect="non-scaling-stroke"
                    style={{ transition: 'stroke-opacity .4s' }}
                  />
                  {/* (siempre en el HTML: si dependiera de reduce, servidor y cliente no coincidirían al hidratar;
                      con "reducir movimiento" la estela se queda vacía porque el bucle no corre) */}
                  {TRAIL.map((_, k) => (
                      <path
                        key={k}
                        ref={(el) => {
                          (trailRefs.current[i] ??= [])[k] = el;
                        }}
                        fill="none"
                        stroke={p.color}
                        strokeOpacity={0.7 - k * 0.17}
                        strokeWidth={2.4 - k * 0.5}
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                      />
                  ))}
                </g>
              );
            })}
          </svg>

          {/* Sol: DG (también se puede pulsar) */}
          <button
            type="button"
            onClick={() => open(focus === SUN ? null : SUN)}
            onPointerEnter={() => setHovered(SUN)}
            onPointerLeave={() => setHovered(null)}
            aria-label={`${me.name}: ${labels.about}`}
            aria-expanded={focus === SUN}
            className={`group pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full transition-[opacity,filter] duration-700 ${current ? 'opacity-0' : ''}`}
            style={{ zIndex: 20 }}
          >
            <span className="block transition-transform duration-500 ease-(--ease-cine) group-hover:scale-[1.06]">
              <Sun size={sunSize} />
            </span>
            <span
              className={`absolute top-full left-1/2 mt-5 -translate-x-1/2 font-mono text-[11px] tracking-[0.2em] whitespace-nowrap uppercase transition-all duration-300 ${
                focus !== null ? 'opacity-0' : 'text-accent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
              }`}
            >
              ✦ {labels.about}
            </span>
          </button>

          {/* Planetas */}
          {projects.map((p, i) => {
            const size = planetSize(p) * PS;
            const dim = focus !== null && focus !== SUN && focus !== i;
            const sunDim = focus === SUN;
            const kind = KINDS[i % KINDS.length];
            return (
              <div
                key={p.id}
                ref={(el) => {
                  planetRefs.current[i] = el;
                }}
                className="absolute top-0 left-0"
              >
                <button
                  type="button"
                  onClick={() => open(focus === i ? null : i)}
                  onPointerEnter={() => {
                    hovering.current = true;
                    setHovered(i);
                  }}
                  onPointerLeave={() => {
                    hovering.current = false;
                    setHovered(null);
                  }}
                  onFocus={() => (hovering.current = true)}
                  onBlur={() => (hovering.current = false)}
                  aria-label={`${pad(i + 1)} · ${p.name}`}
                  aria-expanded={focus === i}
                  className={`group pointer-events-auto relative block cursor-pointer rounded-full transition-[opacity,filter] duration-700 ${dim ? 'opacity-10 blur-[2px]' : sunDim ? 'opacity-40' : ''}`}
                >
                  <span className="relative block transition-transform duration-300 group-hover:scale-110" style={{ zIndex: 2 }}>
                    <Planet p={p} size={size} kind={kind} />
                  </span>
                  {/* Lunas (tecnologías): pequeñas esferas; con zoom muestran su nombre */}
                  {p.tech.map((tech, j) => {
                    const ms = 4 + (j % 3) * 1.5;
                    const lit = focus === i && hoverTech === tech;
                    return (
                      <span
                        key={tech}
                        ref={(el) => {
                          (moonRefs.current[i] ??= [])[j] = el;
                        }}
                        className="absolute top-1/2 left-1/2"
                      >
                        <span
                          className="absolute block rounded-full transition-transform duration-300"
                          style={{
                            transform: lit ? 'scale(2.2)' : undefined,
                            width: ms,
                            height: ms,
                            left: -ms / 2,
                            top: -ms / 2,
                            background: `radial-gradient(circle at 35% 30%, #fff, color-mix(in srgb, ${p.color} 55%, white) 45%, color-mix(in srgb, ${p.color} 40%, #050507))`,
                            boxShadow: `0 0 5px ${p.color}`,
                          }}
                        />
                        <span
                          className={`absolute top-1.5 left-2 rounded-full bg-paper/80 px-1 font-mono text-[6px] whitespace-nowrap text-ink transition-opacity duration-300 ${lit ? 'opacity-100' : 'opacity-0'}`}
                        >
                          {tech}
                        </span>
                      </span>
                    );
                  })}
                  {/* Nombre */}
                  <span
                    className={`absolute top-full left-1/2 mt-3 -translate-x-1/2 font-mono text-[11px] tracking-[0.12em] whitespace-nowrap uppercase transition-all duration-300 ${
                      focus !== null ? 'opacity-0' : 'text-ink/70 group-hover:text-ink'
                    }`}
                  >
                    <span style={{ color: p.color }}>{pad(i + 1)}</span> {p.name}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Pista y leyenda */}
        <div
          className={`pointer-events-none absolute top-4 flex justify-between font-mono text-[11px] tracking-[0.16em] text-muted uppercase transition-opacity duration-500 ${focus !== null ? 'opacity-0' : ''}`}
          style={{ left: edge, right: edge }}
        >
          <span>◎ {labels.hint}</span>
          <span className="max-w-[24rem] text-right tracking-normal normal-case">{labels.legend}</span>
        </div>
        <a
          href={me.github}
          target="_blank"
          rel="noopener"
          className={`absolute bottom-4 font-mono text-[11px] tracking-[0.16em] text-muted uppercase transition hover:text-ink ${focus !== null ? 'pointer-events-none opacity-0' : ''}`}
          style={{ right: edge }}
        >
          {labels.more} ↗<span className="sr-only"> {labels.newTab}</span>
        </a>

        {/* Velo detrás de la ficha, para que se lea bien sobre los planetas */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 right-0 z-40 w-[55%] bg-linear-to-l from-paper/75 via-paper/50 to-transparent [mask-image:linear-gradient(to_bottom,transparent,#000_25%,#000_75%,transparent)] transition-opacity duration-700 ${focus !== null ? 'opacity-100' : 'opacity-0'}`}
        />

        <AnimatePresence mode="wait">
          {/* Ficha del sol: Daniel */}
          {focus === SUN && (
            <PanelShell idKey="sun" reduce={reduce}>
              <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
                <span className="text-accent">✦</span> {labels.about}
              </p>
              <h3 className="mt-5 font-display text-[clamp(2rem,3.8vw,3.8rem)] leading-[0.95] font-[850] tracking-[-0.04em] uppercase">{me.name}</h3>
              <p className="mt-5 inline-flex items-center gap-2.5 rounded-full border border-line bg-paper/50 px-4 py-2 text-sm backdrop-blur">
                <span className="relative flex size-2" aria-hidden="true">
                  <span className="absolute inset-0 rounded-full bg-emerald-400 motion-safe:animate-ping" />
                  <span className="relative size-2 rounded-full bg-emerald-400" />
                </span>
                {me.status}
              </p>
              <dl className="mt-8 grid gap-5 border-t border-line pt-6 text-[15px]">
                <div>
                  <dt className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase">{labels.education}</dt>
                  <dd className="mt-1.5 text-ink/90">{me.degree}</dd>
                  <dd className="text-sm text-muted">{me.degreeSub}</dd>
                </div>
                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <dt className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase">{labels.location}</dt>
                    <dd className="mt-1.5 text-ink/90">{me.location}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase">{labels.languages}</dt>
                    {me.languages.map((l) => (
                      <dd key={l.name} className="mt-1.5 text-ink/90">
                        {l.name} <span className="font-mono text-xs text-muted">· {l.level}</span>
                      </dd>
                    ))}
                  </div>
                </div>
              </dl>
              <div className="mt-8 flex flex-wrap gap-2">
                {me.linkedin && (
                  <a href={me.linkedin} target="_blank" rel="noopener" className="rounded-full border border-line px-4 py-2 text-sm transition hover:border-ink hover:bg-ink hover:text-paper">
                    LinkedIn ↗<span className="sr-only"> {labels.newTab}</span>
                  </a>
                )}
                {me.github && (
                  <a href={me.github} target="_blank" rel="noopener" className="rounded-full border border-line px-4 py-2 text-sm transition hover:border-ink hover:bg-ink hover:text-paper">
                    GitHub ↗<span className="sr-only"> {labels.newTab}</span>
                  </a>
                )}
                {me.cv && (
                  <a href={me.cv} download className="rounded-full bg-linear-to-r from-accent to-accent-2 px-4 py-2 text-sm font-medium text-on-accent transition hover:brightness-110">
                    ↓ {labels.cv}
                  </a>
                )}
                {me.email && (
                  <a href={`mailto:${me.email}`} className="rounded-full border border-line px-4 py-2 font-serif text-[15px] italic transition hover:border-ink">
                    {me.email}
                  </a>
                )}
              </div>
              {nav}
            </PanelShell>
          )}

          {/* Ficha de un proyecto */}
          {current && focus !== null && focus !== SUN && (
            <PanelShell idKey={current.id} reduce={reduce}>
              <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
                <span>
                  <span style={{ color: current.color }}>{pad(focus + 1)}</span> / {pad(n)}
                </span>
                <span className="flex items-center gap-2">
                  <span className={`size-1.5 rounded-full ${current.status === 'done' ? 'bg-emerald-400' : 'bg-amber-400'}`} aria-hidden="true" />
                  {current.statusLabel} · {current.year}
                </span>
              </div>
              <h3 className="mt-5 font-display text-[clamp(2.2rem,4.4vw,4.4rem)] leading-[0.92] font-[850] tracking-[-0.045em] uppercase">
                {current.owner && <span className="sr-only">{current.owner}/</span>}
                {current.name}
              </h3>
              <p className="mt-5 font-serif text-2xl leading-snug text-ink/85 italic">{current.description}</p>
              <ul className="mt-6 flex flex-wrap gap-1.5" aria-label={labels.tech}>
                {current.tech.map((tech, j) => (
                  <motion.li
                    key={tech}
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduce ? 0 : 0.5 + j * 0.04, duration: 0.4 }}
                    onPointerEnter={() => setHoverTech(tech)}
                    onPointerLeave={() => setHoverTech(null)}
                    className="flex cursor-default items-center gap-1.5 rounded-full border border-line bg-paper/50 px-3 py-1 font-mono text-[11px] text-ink/80 backdrop-blur transition-colors hover:border-ink/40 hover:text-ink"
                  >
                    <span className="size-1.5 rounded-full" style={{ background: current.color }} aria-hidden="true" />
                    {tech}
                  </motion.li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {current.repo ? (
                  <a
                    href={current.repo}
                    target="_blank"
                    rel="noopener"
                    className="group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-[#050507] transition hover:brightness-110"
                    style={{ background: current.color }}
                  >
                    {labels.repo}
                    <span className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true">↗</span>
                    <span className="sr-only">: {current.name} {labels.newTab}</span>
                  </a>
                ) : (
                  <p className="inline-flex items-center gap-2 font-mono text-xs text-muted">
                    <span aria-hidden="true">🔒</span> {labels.private}
                  </p>
                )}
              </div>
              {nav}
            </PanelShell>
          )}
        </AnimatePresence>
      </div>

      {/* ---------- Lista (móvil y sin JavaScript) ---------- */}
      <ol className="solar-list mx-auto max-w-[1400px] space-y-5 px-5 md:px-10">
        {projects.map((p, i) => (
          <li
            key={p.id}
            data-reveal
            className="relative overflow-hidden rounded-[28px] border border-line p-6"
            style={{ background: `radial-gradient(90% 70% at 100% 0%, ${p.color}30, transparent 65%), var(--color-paper-2)` }}
          >
            <article aria-labelledby={`project-${p.id}-title`}>
              <div className="flex items-start justify-between gap-4">
                <div className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase">
                  <span style={{ color: p.color }}>{pad(i + 1)}</span> · {p.statusLabel} · {p.year}
                </div>
                <span aria-hidden="true" className="mt-2 mr-4">
                  <Planet p={p} size={planetSize(p) * 0.8} kind={KINDS[i % KINDS.length]} still />
                </span>
              </div>
              <h3 id={`project-${p.id}-title`} className="mt-2 font-display text-[clamp(1.8rem,8vw,3rem)] leading-[0.95] font-[850] tracking-[-0.04em] uppercase">
                {p.owner && <span className="sr-only">{p.owner}/</span>}
                {p.name}
              </h3>
              <p className="mt-3 font-serif text-xl leading-snug text-ink/85 italic">{p.description}</p>
              <ul className="mt-5 flex flex-wrap gap-1.5" aria-label={labels.tech}>
                {p.tech.map((tech) => (
                  <li key={tech} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[11px] text-ink/75">
                    {tech}
                  </li>
                ))}
              </ul>
              <div className="mt-5">
                {p.repo ? (
                  <a href={p.repo} target="_blank" rel="noopener" className="inline-flex items-center gap-2 border-b border-ink/30 pb-0.5 text-sm">
                    {labels.repo} <span aria-hidden="true">↗</span>
                    <span className="sr-only">: {p.name} {labels.newTab}</span>
                  </a>
                ) : (
                  <p className="font-mono text-xs text-muted">
                    <span aria-hidden="true">🔒</span> {labels.private}
                  </p>
                )}
              </div>
            </article>
          </li>
        ))}
        <li className="pt-2 text-center">
          <a href={me.github} target="_blank" rel="noopener" className="font-mono text-xs tracking-[0.16em] text-muted uppercase">
            {labels.more} ↗<span className="sr-only"> {labels.newTab}</span>
          </a>
        </li>
      </ol>
    </>
  );
}
