// Fondo de toda la página: una RED animada en <canvas> (guiño a los intereses de Daniel:
// redes, sistemas, cloud).
//
// - Nodos: rejilla de puntos que "respira" (onda suave) y se ilumina cerca del cursor.
// - Paquetes: puntos de luz que viajan por las líneas de la rejilla y giran al azar en los
//   cruces, como tráfico en una red.
// - Color por sección: cada sección declara sus colores con data-tint="#aaa,#bbb"; el fondo
//   cambia hacia ellos poco a poco (en Proyectos, al color de la carta que se está viendo).
// - EASTER EGG: clic en cualquier zona vacía → "ping": una onda recorre la red y aparece
//   una mini terminal con la respuesta.
//
// Rendimiento: se pausa con la pestaña oculta, resolución limitada a 1.5× y nada de sombras.
// "Reducir movimiento": se dibuja quieto (sin onda, sin paquetes) y el ping solo muestra el texto.
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

interface Props {
  t: { cmd: string; reply: string; bye: string };
}
type RGB = [number, number, number];

const hex = (h: string): RGB => {
  const n = parseInt(h.trim().replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const DEFAULT_TINT: [RGB, RGB] = [hex('#8b9dff'), hex('#5eead4')];

export default function NetworkField({ t }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [lines, setLines] = useState<string[]>([]);
  const hideTimer = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const S = 34; // separación de la rejilla (px)

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = innerWidth;
      h = innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dirty = true;
    };

    // ---------- Color de la sección visible ----------
    let tint: [RGB, RGB] = [...DEFAULT_TINT];
    let target: [RGB, RGB] = [...DEFAULT_TINT];
    const readTint = () => {
      const mid = innerHeight / 2;
      for (const el of document.querySelectorAll<HTMLElement>('[data-tint]')) {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) {
          const [a, b] = (el.dataset.tint ?? '').split(',');
          if (a && b) target = [hex(a), hex(b)];
          break;
        }
      }
    };
    let light = false;
    const readTheme = () => {
      light = document.documentElement.dataset.theme === 'light';
      dirty = true;
    };

    // ---------- Paquetes que viajan por la rejilla ----------
    // (ox, oy) = último nodo por el que pasó; d = distancia recorrida desde él
    type Packet = { ox: number; oy: number; d: number; x: number; y: number; dx: number; dy: number; trail: [number, number][] };
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const newPacket = (): Packet => {
      const [dx, dy] = dirs[Math.floor(Math.random() * 4)];
      const ox = Math.floor((Math.random() * w) / S) * S + S / 2;
      const oy = Math.floor((Math.random() * h) / S) * S + S / 2;
      return { ox, oy, d: 0, x: ox, y: oy, dx, dy, trail: [] };
    };
    let packets: Packet[] = [];

    // ---------- Pings (easter egg) ----------
    const pings: { x: number; y: number; t: number }[] = [];
    const mouse = { x: -1e4, y: -1e4 };

    let dirty = true;
    let last = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      // El color se acerca al de la sección actual (≈ 1 s de transición)
      const k = calm ? 1 : Math.min(1, dt / 600);
      tint = [mix(tint[0], target[0], k), mix(tint[1], target[1], k)];

      ctx.clearRect(0, 0, w, h);
      // En el Inicio la red se ve con fuerza; al bajar se queda más suave (no molesta al leer)
      const hero = 1 - 0.5 * Math.min(1, scrollY / innerHeight);
      const tm = calm ? 0 : now;

      // 1) Manchas de color grandes que se mueven despacio
      const blobs: [number, number, RGB, number][] = [
        [w * (0.22 + 0.08 * Math.sin(tm * 0.00011)), h * (0.3 + 0.1 * Math.cos(tm * 0.00009)), tint[0], light ? 0.1 : 0.2],
        [w * (0.8 + 0.07 * Math.cos(tm * 0.0001)), h * (0.72 + 0.08 * Math.sin(tm * 0.00012)), tint[1], light ? 0.08 : 0.15],
      ];
      for (const [bx, by, c, a] of blobs) {
        const r = Math.max(w, h) * 0.6;
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, r);
        g.addColorStop(0, `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      // 2) Nodos de la red
      const dim = light ? 0.55 : 1; // en claro, colores algo más oscuros para que se vean
      for (let y = S / 2; y < h; y += S) {
        for (let x = S / 2; x < w; x += S) {
          let lvl = 0.07 + 0.1 * (0.5 + 0.5 * Math.sin(x * 0.011 + tm * 0.0006) * Math.cos(y * 0.013 - tm * 0.0004));
          const md = Math.hypot(x - mouse.x, y - mouse.y);
          if (md < 170) lvl += (1 - md / 170) ** 2 * 0.75;
          for (const p of pings) {
            const age = now - p.t;
            const ring = age * 0.9;
            const d = Math.hypot(x - p.x, y - p.y);
            lvl += Math.exp(-(((d - ring) / 28) ** 2)) * Math.max(0, 1 - age / 1800) * 0.95;
          }
          lvl *= hero;
          if (lvl < 0.02) continue;
          const c = mix(tint[0], tint[1], x / w);
          ctx.fillStyle = `rgba(${(c[0] * dim) | 0},${(c[1] * dim) | 0},${(c[2] * dim) | 0},${Math.min(lvl, 1)})`;
          const s = lvl > 0.4 ? 3 : 2;
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
      }

      // 3) Paquetes con su estela
      if (!calm) {
        for (const p of packets) {
          p.d += dt * 0.09;
          // Al llegar al siguiente cruce: sigue recto (70 %) o gira a un lado
          while (p.d >= S) {
            p.d -= S;
            p.ox += p.dx * S;
            p.oy += p.dy * S;
            if (Math.random() < 0.3) {
              const turn = Math.random() < 0.5 ? 1 : -1;
              [p.dx, p.dy] = p.dx ? [0, turn] : [turn, 0];
            }
          }
          p.x = p.ox + p.dx * p.d;
          p.y = p.oy + p.dy * p.d;
          p.trail.push([p.x, p.y]);
          if (p.trail.length > 26) p.trail.shift();
          if (p.x < -40 || p.y < -40 || p.x > w + 40 || p.y > h + 40) Object.assign(p, newPacket());
          const c = mix(tint[0], tint[1], p.x / w);
          const col = `${(c[0] * dim) | 0},${(c[1] * dim) | 0},${(c[2] * dim) | 0}`;
          for (let i = 1; i < p.trail.length; i++) {
            ctx.strokeStyle = `rgba(${col},${(i / p.trail.length) * 0.55 * hero})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(p.trail[i - 1][0], p.trail[i - 1][1]);
            ctx.lineTo(p.trail[i][0], p.trail[i][1]);
            ctx.stroke();
          }
          ctx.fillStyle = `rgba(${col},${0.95 * hero})`;
          ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
        }
      }
      while (pings.length && now - pings[0].t > 1800) pings.shift();
    };

    // ---------- Bucle ----------
    let raf = 0;
    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (calm) {
        draw(performance.now());
        return;
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    packets = Array.from({ length: Math.round((w * h) / 90000) + 4 }, newPacket);
    readTheme();
    readTint();
    tint = [...target];
    start();

    // Con "reducir movimiento" se redibuja solo cuando cambia algo (scroll, tamaño, tema)
    const redrawCalm = () => calm && draw(performance.now());
    const tintTimer = setInterval(() => {
      readTint();
      redrawCalm();
    }, 200);
    const onResize = () => {
      resize();
      redrawCalm();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => (mouse.x = mouse.y = -1e4);

    // Easter egg: ping al hacer clic en una zona sin nada interactivo y sin texto seleccionado
    let seq = 0;
    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest('a,button,input,textarea,select,label,summary,[role="button"],[data-no-ping]')) return;
      if (getSelection()?.toString()) return;
      pings.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      seq++;
      setLines((prev) => {
        const next = prev.length ? [...prev] : [`$ ${t.cmd}`];
        next.push(t.reply.replace('{n}', String(seq)));
        if (seq % 4 === 0) next.push(t.bye);
        return next.slice(-5);
      });
      clearTimeout(hideTimer.current);
      hideTimer.current = window.setTimeout(() => setLines([]), 4200);
    };

    const onVis = () => (document.hidden ? stop() : start());
    const mo = new MutationObserver(() => {
      readTheme();
      redrawCalm();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    addEventListener('resize', onResize);
    addEventListener('scroll', redrawCalm, { passive: true });
    addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    addEventListener('click', onClick);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      stop();
      clearInterval(tintTimer);
      mo.disconnect();
      removeEventListener('resize', onResize);
      removeEventListener('scroll', redrawCalm);
      removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      removeEventListener('click', onClick);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [t]);

  return (
    <>
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 -z-10 size-full" aria-hidden="true" />
      {/* Mini terminal del easter egg (decorativa) */}
      <AnimatePresence>
        {lines.length > 0 && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none fixed bottom-5 left-5 z-[55] max-w-[calc(100vw-2.5rem)] rounded-xl border border-line bg-paper-2/85 px-4 py-3 font-mono text-[11.5px] leading-relaxed text-muted shadow-2xl backdrop-blur-xl"
          >
            {lines.map((line, i) => (
              <p key={`${i}-${line}`} className={line.startsWith('$') ? 'text-accent-2' : i === lines.length - 1 ? 'text-ink' : ''}>
                {line}
              </p>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
