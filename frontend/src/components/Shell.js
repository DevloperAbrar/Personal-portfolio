'use client';
import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Menu, X } from 'lucide-react';
import Lenis from 'lenis';

const links = [
  ['About', '#about'],
  ['Journey', '#journey'],
  ['Ventures', '#ventures'],
  ['Skills', '#skills'],
  ['Impact', '#impact'],
  ['Contact', '#contact'],
];

export default function Shell({ children }) {
  const [theme, setTheme] = useState('dark');
  const [top, setTop] = useState(true);
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme || 'dark');
  }, []);

  useEffect(() => {
    let lenis;
    let id;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      lenis = new Lenis({ lerp: 0.1 });
      window.__lenis = lenis;
      const raf = (t) => {
        lenis.raf(t);
        id = requestAnimationFrame(raf);
      };
      id = requestAnimationFrame(raf);
    }
    const onScroll = () => setTop(window.scrollY < 60);
    const onMove = (e) => {
      document.documentElement.style.setProperty('--mx', e.clientX + 'px');
      document.documentElement.style.setProperty('--my', e.clientY + 'px');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(id);
      if (lenis) lenis.destroy();
      window.__lenis = null;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  const toggle = () => {
    const t = theme === 'dark' ? 'light' : 'dark';
    setTheme(t);
    document.documentElement.dataset.theme = t;
    try {
      localStorage.setItem('theme', t);
    } catch {}
  };

  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    const target = href === '#top' ? 0 : document.querySelector(href);
    if (target === null) return;
    if (window.__lenis) window.__lenis.scrollTo(target, { offset: -70 });
    else if (target === 0) window.scrollTo({ top: 0, behavior: 'smooth' });
    else target.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <motion.div className="progress" style={{ scaleX: bar }} />
      <div className="glow" />
      <header className={`nav ${top ? 'top' : ''}`}>
        <div className="wrap nav-in">
          <a href="#top" className="brand" onClick={(e) => go(e, '#top')} aria-label="Mo Abrar Qureshi, home">
            <span className="mono">MAQ</span>
            <span className="brand-name">Mo Abrar Qureshi</span>
          </a>
          <nav className="links" aria-label="Primary">
            {links.map(([l, h]) => (
              <a key={h} href={h} onClick={(e) => go(e, h)}>
                {l}
              </a>
            ))}
          </nav>
          <div className="nav-actions">
            <button className="icon-btn" onClick={toggle} aria-label="Switch theme">
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="icon-btn menu" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.div className="drawer" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
              {links.map(([l, h]) => (
                <a key={h} href={h} onClick={(e) => go(e, h)}>
                  {l}
                </a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      <main id="top">{children}</main>
    </>
  );
}