// Envoltorio que hace "crecer" su contenido mientras entra en pantalla (de 0.7 a 1)
// y lo enfoca (de desenfocado a nítido). Se usa en el gran "¿Hablamos?" del final.
// El contenido llega desde Astro como HTML ya generado (children).
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef, type ReactNode } from 'react';

export default function ScrollScale({ children }: { children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const scale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0.7, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [reduce ? 1 : 0.1, 1]);
  const filter = useTransform(scrollYProgress, [0, 0.8], [reduce ? 'blur(0px)' : 'blur(12px)', 'blur(0px)']);
  return (
    <motion.div ref={ref} style={{ scale, opacity, filter, transformOrigin: '0% 100%' }}>
      {children}
    </motion.div>
  );
}
