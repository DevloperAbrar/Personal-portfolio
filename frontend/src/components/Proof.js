'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { Reveal, Heading } from './ui';
import { imgUrl } from '@/lib/api';
import { defaultAchievements } from '@/lib/data';

function Achievements({ items }) {
  const [open, setOpen] = useState(null);
  const list = items.length ? items : defaultAchievements;

  useEffect(() => {
    if (!open) return;
    if (window.__lenis) window.__lenis.stop();
    const k = (e) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', k);
    return () => {
      if (window.__lenis) window.__lenis.start();
      window.removeEventListener('keydown', k);
    };
  }, [open]);

  return (
    <section id="impact" className="sec">
      <div className="wrap">
        <Heading kicker="Impact" title="Recognition and milestones." />
        <div className="agrid">
          {list.map((a, i) => (
            <Reveal key={a._id} delay={(i % 3) * 0.08}>
              <button className="acard" onClick={() => setOpen(a)}>
                {a.image && (
                  <span className="aimg">
                    <img src={imgUrl(a.image)} alt={`${a.title}, Mo Abrar Qureshi`} width="800" height="600" loading="lazy" />
                  </span>
                )}
                <span className="ameta">
                  <em>{a.category}</em>
                  <time>{a.date}</time>
                </span>
                <h3>{a.title}</h3>
                <p>{a.description}</p>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div className="lb" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)} role="dialog" aria-modal="true" aria-label={open.title}>
            <figure onClick={(e) => e.stopPropagation()}>
              <button className="lb-x" onClick={() => setOpen(null)} aria-label="Close">
                <X />
              </button>
              {open.image && <img src={imgUrl(open.image)} alt={`${open.title}, Mo Abrar Qureshi`} />}
              <figcaption>
                <h3>{open.title}</h3>
                <p>{open.description}</p>
              </figcaption>
            </figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function MarqueeRow({ list, reverse, label }) {
  let half = [...list];
  while (half.length < 8) half = [...half, ...list];
  const loop = [...half, ...half];
  return (
    <div className={`mq ${reverse ? 'rev' : ''}`} aria-label={label}>
      <div className="mq-track">
        {loop.map((p, i) => {
          const inner = (
            <>
              {p.image && <img src={imgUrl(p.image)} alt="" loading="lazy" />}
              <b>{p.name}</b>
            </>
          );
          return p.url ? (
            <a className="logo-tile" key={`${p._id}-${i}`} href={p.url} target="_blank" rel="noopener noreferrer" tabIndex={i < half.length ? 0 : -1}>
              {inner}
            </a>
          ) : (
            <span className="logo-tile" key={`${p._id}-${i}`}>
              {inner}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function Partners({ items }) {
  if (!items.length) return null;
  const clients = items.filter((p) => p.kind !== 'worked');
  const worked = items.filter((p) => p.kind === 'worked');
  const first = clients.length ? clients : items;

  return (
    <section id="partners" className="sec alt trust">
      <div className="wrap">
        <Reveal>
          <span className="kicker">Trusted by</span>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="trust-h">Institutions and businesses that run on our software.</h2>
        </Reveal>
      </div>

      <Reveal delay={0.2}>
        <MarqueeRow list={first} label="Clients" />
        {clients.length > 0 && worked.length > 0 && <MarqueeRow list={worked} reverse label="Worked with" />}
      </Reveal>

      <ul className="sr-only">
        {items.map((p) => (
          <li key={p._id}>
            {p.name}
            {p.sector ? `, ${p.sector}` : ''}. {p.description}
          </li>
        ))}
      </ul>
    </section>
  );
}

const kinds = { client: 'Client', mentor: 'Mentor & Advisor', industry: 'Industry' };

function Testimonials({ items }) {
  const row = useRef(null);
  if (!items.length) return null;
  const scroll = (d) => row.current.scrollBy({ left: d * row.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <section id="words" className="sec">
      <div className="wrap tbar">
        <Heading kicker="Recommendations" title="What mentors and clients say." />
        <div className="tnav">
          <button className="icon-btn" onClick={() => scroll(-1)} aria-label="Previous">
            <ChevronLeft size={18} />
          </button>
          <button className="icon-btn" onClick={() => scroll(1)} aria-label="Next">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <div className="trow" ref={row} data-lenis-prevent>
        {items.map((t) => (
          <figure className="tcard" key={t._id}>
            <div className="ttop">
              <Quote size={30} />
              <span className={`tkind ${t.kind || 'client'}`}>{kinds[t.kind] || 'Client'}</span>
            </div>
            <blockquote>{t.quote}</blockquote>
            <figcaption className="who">
              {t.image ? <img src={imgUrl(t.image)} alt={t.name} loading="lazy" /> : <span className="ini">{t.name.charAt(0)}</span>}
              <div>
                <b>{t.name}</b>
                <span>{t.role}</span>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export default function Proof({ content }) {
  return (
    <>
      <Achievements items={content.achievements || []} />
      <Partners items={content.partners || []} />
      <Testimonials items={content.testimonials || []} />
    </>
  );
}