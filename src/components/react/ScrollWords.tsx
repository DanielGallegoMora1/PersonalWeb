// Texto que se "ilumina" palabra a palabra conforme el párrafo atraviesa la pantalla.
// Cada palabra tiene su tramo del progreso de scroll: antes de su tramo está tenue (0.18),
// al terminarlo queda al 100 %. Sin JS (regla <noscript> en Profile.astro) o con
// "reducir movimiento", el texto se ve completo desde el principio.
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useRef } from 'react';

function Word({ word, range, progress, still, hot }: { word: string; range: [number, number]; progress: MotionValue<number>; still: boolean; hot: boolean }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <motion.span className="reveal-word" style={{ opacity: still ? 1 : opacity }}>
      {/* Palabra clave: se pinta con el degradado de la web (solo estilo, el texto no cambia) */}
      <span className={hot ? 'text-gradient' : undefined}>{word}</span>{' '}
    </motion.span>
  );
}

// Palabra sin signos de puntuación, para compararla con la lista de palabras clave
const bare = (w: string) => w.replace(/[.,;:!?¡¿()"']/g, '').toLowerCase();

export default function ScrollWords({ text, className = '', highlight = [] }: { text: string; className?: string; highlight?: string[] }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  // Empieza cuando el párrafo asoma por abajo (85 %) y acaba cuando su final llega al 45 %
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = text.split(' ');
  const hot = new Set(highlight.map(bare));

  // Misma estructura con y sin "reducir movimiento" (si no, la hidratación no coincidiría)
  return (
    <p ref={ref} className={className}>
      {/* El texto completo, una sola vez, para lectores de pantalla */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <Word key={i} word={w} hot={hot.has(bare(w))} still={!!reduce} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
        ))}
      </span>
    </p>
  );
}
