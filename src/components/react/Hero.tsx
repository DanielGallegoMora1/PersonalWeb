// Inicio "de cine": nombre enorme a pantalla completa, sin proyectos ni conocimientos.
//
// - Entrada: cada letra sube desde una máscara con desenfoque (animación CSS `.letter` en
//   global.css → se ve aunque el JS aún no haya cargado, y también sin JS).
// - Paralaje: el nombre se desplaza ligeramente según el ratón (muelle de Motion, `useSpring`).
// - Salida: al bajar, el nombre se aleja, se desenfoca y desaparece (`useScroll` + `useTransform`),
//   como un fundido entre planos. Todo desactivado con "reducir movimiento".
// - Dato vivo: la hora real de Ciudad Real (zona Europe/Madrid), que avanza cada segundo.
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

interface Props {
  lang: 'es' | 'en';
  firstName: string;
  lastName: string;
  t: {
    kicker: string;
    coords: string;
    hello: string;
    role: string;
    where: string;
    status: string;
    time: string;
    scroll: string;
    hint: string;
  };
}

// Parte un texto en letras con su índice (para escalonar la animación). Los espacios se conservan.
// `gradient`: cada letra recibe su propio color, interpolado del acento al turquesa.
// (Un degradado con background-clip:text no funciona sobre letras animadas por separado.)
function Letters({ text, offset = 0, gradient = false }: { text: string; offset?: number; gradient?: boolean }) {
  const chars = [...text];
  return (
    <>
      {chars.map((ch, i) => (
        // Hueco de ancho fijo: una copia invisible de la letra (grosor original) marca el ancho y
        // la letra visible va encima, centrada. Así, al cambiar de grosor con el ratón, no empuja a
        // las demás ni se mueve bajo el cursor (antes eso provocaba un parpadeo entre dos letras).
        // clip-path recorta solo arriba y abajo (máscara de la entrada) y deja que la letra
        // ensanchada sobresalga a los lados; overflow-hidden la cortaría.
        <span key={i} className="name-cell relative inline-block pb-[0.12em] align-bottom [clip-path:inset(0_-1em)] hover:z-10">
          <span className="invisible">{ch === ' ' ? '\u00a0' : ch}</span>
          <span className="absolute inset-x-0 top-0 flex justify-center">
            <span
              className="letter"
              style={{
                ['--i' as string]: i + offset,
                ...(gradient && {
                  color: `color-mix(in oklch, var(--color-accent-2) ${Math.round((i / Math.max(chars.length - 1, 1)) * 100)}%, var(--color-accent))`,
                }),
              }}
            >
              {ch === ' ' ? '\u00a0' : ch}
            </span>
          </span>
        </span>
      ))}
    </>
  );
}

function useClock(lang: string) {
  // En el servidor no hay hora "real" del visitante: se pinta un hueco y se rellena al cargar
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat(lang === 'es' ? 'es-ES' : 'en-GB', {
      timeZone: 'Europe/Madrid',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [lang]);
  return now;
}

export default function Hero({ lang, firstName, lastName, t }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const time = useClock(lang);

  // Salida al hacer scroll: progreso 0 (Inicio arriba del todo) → 1 (Inicio fuera de pantalla)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const nameScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 0.82]);
  const nameY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-18%']);
  const nameOpacity = useTransform(scrollYProgress, [0, 0.75], [1, reduce ? 1 : 0]);
  const nameBlur = useTransform(scrollYProgress, [0, 0.8], ['blur(0px)', reduce ? 'blur(0px)' : 'blur(14px)']);
  const uiOpacity = useTransform(scrollYProgress, [0, 0.3], [1, reduce ? 1 : 0]);
  const lightScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.6]);

  // Paralaje con el ratón (solo con ratón y sin "reducir movimiento")
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 60, damping: 20 });
  const py = useSpring(my, { stiffness: 60, damping: 20 });
  const lightX = useTransform(px, (v) => v * -2.2);
  const lightY = useTransform(py, (v) => v * -2.2);
  useEffect(() => {
    if (reduce || !matchMedia('(pointer: fine)').matches) return;
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / innerWidth - 0.5) * 24);
      my.set((e.clientY / innerHeight - 0.5) * 16);
    };
    addEventListener('pointermove', onMove, { passive: true });
    return () => removeEventListener('pointermove', onMove);
  }, [reduce, mx, my]);

  return (
    <section
      ref={ref}
      id="top"
      aria-labelledby="hero-title"
      data-tint="#8b9dff,#5eead4"
      className="relative isolate flex min-h-[640px] flex-col overflow-hidden px-5 md:px-10"
      style={{ height: '100svh' }}
    >
      {/* El fondo (red animada) es global: NetworkField. Aquí solo un halo detrás del nombre
          que sigue al ratón, y una viñeta suave para centrar la mirada. */}
      <motion.div className="pointer-events-none absolute inset-0 -z-10" style={{ scale: lightScale, x: lightX, y: lightY }} aria-hidden="true">
        <div className="aurora absolute top-1/2 left-1/2 size-[42vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-[120px]" />
      </motion.div>
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_45%,color-mix(in_srgb,var(--color-paper)_80%,transparent)_100%)]" aria-hidden="true" />

      {/* Fila superior: créditos */}
      <motion.div style={{ opacity: uiOpacity }} className="flex justify-between pt-24 font-mono text-[11px] tracking-[0.2em] text-muted uppercase md:pt-28">
        <p className="fade-up" style={{ ['--d' as string]: 0 }}>{t.kicker}</p>
        <p className="fade-up hidden text-right sm:block" style={{ ['--d' as string]: 1 }}>
          {t.coords}
          {/* Pista del easter egg (ping al hacer clic en el fondo) */}
          <span className="mt-2 block text-[10px] tracking-[0.18em] text-muted normal-case">◎ {t.hint}</span>
        </p>
      </motion.div>

      {/* Nombre */}
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <motion.div style={{ scale: nameScale, y: nameY, opacity: nameOpacity, filter: nameBlur }} className="will-change-transform">
          <motion.div style={{ x: px, y: py }}>
            <p className="fade-up font-mono text-xs tracking-[0.35em] text-muted uppercase md:text-sm" style={{ ['--d' as string]: -2 }}>
              <span className="text-accent-2">❯</span> {t.hello}
            </p>
            {/* Unbounded: ancha y en mayúsculas → aire de título de película.
                Nombre en negrita sólida; apellidos finos, con degradado letra a letra. */}
            <h1 id="hero-title" className="hero-name mt-5 uppercase md:mt-7">
              <span className="sr-only">{`${firstName} ${lastName}`}</span>
              <span aria-hidden="true" className="block font-display text-[clamp(3.6rem,15.5vw,14rem)] leading-[0.9] font-[850] tracking-[-0.04em]">
                <Letters text={firstName} />
              </span>
              <span aria-hidden="true" className="mt-1 block font-display text-[clamp(1.9rem,8.4vw,7.6rem)] leading-[1] font-[250] tracking-[-0.01em]">
                <Letters text={lastName} offset={firstName.length} gradient />
              </span>
            </h1>
          </motion.div>
        </motion.div>

        <motion.p
          style={{ opacity: uiOpacity }}
          className="fade-up mt-10 inline-flex items-center gap-2.5 rounded-full border border-line bg-paper-2/50 px-4 py-2 text-sm text-ink/85 backdrop-blur-md"
        >
          <span className="relative flex size-2" aria-hidden="true">
            <span className="absolute inline-flex size-full rounded-full bg-emerald-400 opacity-70 motion-safe:animate-ping" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
          </span>
          {t.status}
        </motion.p>
      </div>

      {/* Fila inferior: quién, desliza, hora */}
      <motion.div style={{ opacity: uiOpacity }} className="grid grid-cols-2 items-end gap-4 pb-8 text-sm md:grid-cols-3 md:pb-10">
        <p className="fade-up leading-snug" style={{ ['--d' as string]: 2 }}>
          <span className="block text-ink">{t.role}</span>
          <span className="block text-muted">{t.where}</span>
        </p>
        <a
          href="#perfil"
          className="fade-up group hidden flex-col items-center gap-3 justify-self-center font-mono text-[11px] tracking-[0.2em] text-muted uppercase transition hover:text-ink md:flex"
          style={{ ['--d' as string]: 3 }}
        >
          {t.scroll}
          <span className="scroll-line relative block h-12 w-px overflow-hidden bg-ink/15" aria-hidden="true" />
        </a>
        <p className="fade-up justify-self-end text-right leading-snug" style={{ ['--d' as string]: 4 }}>
          <span className="block text-muted">{t.time}</span>
          <span className="block font-mono text-ink tabular-nums" aria-live="off">
            {time ?? '--:--:--'}
          </span>
        </p>
      </motion.div>
    </section>
  );
}
