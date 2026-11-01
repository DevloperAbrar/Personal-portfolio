'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { site, roles, stats, badges } from '@/lib/data';
import { Counter, ease } from './ui';

const word = (t, d, cls = '') => (
  <span className="mask">
    <motion.span className={cls} initial={{ y: '115%' }} animate={{ y: 0 }} transition={{ duration: 1, delay: d, ease }}>
      {t}
    </motion.span>
  </span>
);

export default function Hero() {
  const [i, setI] = useState(0);
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 900], [0, 180]);
  const scale = useTransform(scrollY, [0, 900], [1.04, 1.16]);
  const fade = useTransform(scrollY, [0, 500], [1, 0]);

  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % roles.length), 2800);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="hero" aria-label="Introduction">
      <motion.div className="hero-bg" style={{ y, scale }}>
        <img
          src="/assets/hero.jpg"
          alt="Mo Abrar Qureshi, Founder and CEO of CampusSafar Technologies, seated in a dark studio"
          width="2560"
          height="1440"
          fetchPriority="high"
        />
      </motion.div>
      <div className="hero-shade" />
      <motion.div className="wrap hero-in" style={{ opacity: fade }}>
        <motion.p className="eyebrow" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.05 }}>
          Founder · Director · CEO
        </motion.p>
        <h1 className="hero-name">
          {word('Mo Abrar', 0.15)} <br />
          {word('Qureshi', 0.3, 'stroke')}
        </h1>
        <div className="role-line">
          <span>—</span>
          <AnimatePresence mode="wait">
            <motion.span key={i} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.45 }}>
              {roles[i]}
            </motion.span>
          </AnimatePresence>
        </div>
        <motion.p className="lede" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.7 }}>
          Building software for schools, gyms, events, shops and food businesses across India, from Khargone, Madhya Pradesh.
        </motion.p>
        <motion.div className="cta" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.85 }}>
          <a className="btn primary" href="#ventures">
            See what I’m building <ArrowUpRight size={18} />
          </a>
          <a className="btn ghost" href={site.linkedin} target="_blank" rel="noopener noreferrer me">
            LinkedIn
          </a>
        </motion.div>
        <ul className="badges" aria-label="Credentials">
          {badges.map((b, k) => (
            <motion.li
              key={b.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1 + k * 0.1, ease }}
            >
              <i />
              <b>{b.label}</b>
              <span>{b.sub}</span>
            </motion.li>
          ))}
        </ul>
      </motion.div>
      <div className="wrap hero-stats">
        {stats.map((s) => (
          <div key={s.label}>
            <b>
              <Counter to={s.value} suffix={s.suffix} />
            </b>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}