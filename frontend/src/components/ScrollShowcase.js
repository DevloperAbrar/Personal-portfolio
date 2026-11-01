'use client';
import { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import { slides } from '@/lib/data';

function Slide({ s, i, n, p }) {
  const a = i / n;
  const b = (i + 1) / n;
  const f = 0.12 / n;
  const first = i === 0;
  const last = i === n - 1;

  const input = first ? [0, b - f, b + f] : last ? [a - f, a + f, 1] : [a - f, a + f, b - f, b + f];
  const opacityOut = first ? [1, 1, 0] : last ? [0, 1, 1] : [0, 1, 1, 0];
  const yOut = first ? [0, 0, -90] : last ? [90, 0, 0] : [90, 0, 0, -90];

  const opacity = useTransform(p, input, opacityOut);
  const y = useTransform(p, input, yOut);
  const scale = useTransform(p, [a, b], [1, 1.14]);

  return (
    <>
      <motion.div className="sc-img" style={{ opacity }}>
        <motion.img src={s.img} alt={s.alt} style={{ scale, objectPosition: s.pos }} width="2000" height="1125" loading={first ? 'eager' : 'lazy'} />
      </motion.div>
      <motion.div className="sc-text" style={{ opacity, y }}>
        <div className="wrap">
          <span className="sc-k">{s.kicker}</span>
          <h2>{s.title}</h2>
          <p>{s.text}</p>
        </div>
      </motion.div>
    </>
  );
}

export default function ScrollShowcase() {
  const ref = useRef(null);
  const n = slides.length;
  const [idx, setIdx] = useState(0);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  useMotionValueEvent(p, 'change', (v) => setIdx(Math.min(n - 1, Math.max(0, Math.floor(v * n)))));

  return (
    <section ref={ref} className="sc" style={{ height: `${n * 110}vh` }} aria-label="Journey in photos">
      <div className="sc-stage">
        {slides.map((s, i) => (
          <Slide key={s.img} s={s} i={i} n={n} p={p} />
        ))}
        <div className="sc-shade" />
        <div className="sc-hud" aria-hidden="true">
          <span>
            0{idx + 1} / 0{n}
          </span>
          <div className="sc-bar">
            <motion.i style={{ scaleY: p }} />
          </div>
        </div>
      </div>
    </section>
  );
}