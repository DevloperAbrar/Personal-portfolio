'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, animate, useInView } from 'framer-motion';

export const ease = [0.22, 1, 0.36, 1];

export function Reveal({ children, delay = 0, y = 36, className = '' }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.8, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

export function Heading({ kicker, title, sub }) {
  return (
    <div className="head">
      <Reveal>
        <span className="kicker">{kicker}</span>
      </Reveal>
      <h2>
        {title.split(' ').map((w, i) => (
          <span className="mask" key={i}>
            <motion.span
              initial={{ y: '115%' }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.85, delay: i * 0.045, ease }}
            >
              {w}&nbsp;
            </motion.span>
          </span>
        ))}
      </h2>
      {sub && (
        <Reveal delay={0.2}>
          <p>{sub}</p>
        </Reveal>
      )}
    </div>
  );
}

export function Counter({ to, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 1.8, ease, onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, to]);
  return (
    <span ref={ref}>
      {n}
      {suffix}
    </span>
  );
}