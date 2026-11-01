'use client';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Check } from 'lucide-react';
import { Reveal, Heading, Counter, ease } from './ui';
import { about, facts, journey, ventures, faq } from '@/lib/data';

function About() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [40, -40]);
  return (
    <section id="about" className="sec" ref={ref}>
      <div className="wrap about">
        <motion.figure
          className="portrait"
          initial={{ clipPath: 'inset(100% 0 0 0)' }}
          whileInView={{ clipPath: 'inset(0% 0 0 0)' }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 1.2, ease }}
        >
          <motion.img style={{ y }} src="/assets/portrait.jpg" alt="Portrait of Mo Abrar Qureshi, Founder and CEO of CampusSafar Technologies" width="1200" height="1500" loading="lazy" />
        </motion.figure>
        <div className="about-copy">
          <Heading kicker="About" title="A founder who ships real software." />
          {about.map((t, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <p>{t}</p>
            </Reveal>
          ))}
          <Reveal delay={0.2}>
            <dl className="facts">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Journey() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] });
  const h = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  return (
    <section id="journey" className="sec alt">
      <div className="wrap">
        <Heading kicker="Journey" title="From a college lab to a growing company." />
        <div className="tl" ref={ref}>
          <div className="tl-line">
            <motion.i style={{ height: h }} />
          </div>
          {journey.map((j, i) => (
            <Reveal key={`${j.when}-${j.title}`} className={`tl-item ${i % 2 ? 'r' : 'l'}`}>
              <span className="tl-when">{j.when}</span>
              <h3>{j.title}</h3>
              <div className="tl-org">{j.org}</div>
              <p>{j.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const spot = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--sx', e.clientX - r.left + 'px');
  e.currentTarget.style.setProperty('--sy', e.clientY - r.top + 'px');
};

function Ventures() {
  return (
    <section id="ventures" className="sec">
      <div className="wrap">
        <Heading kicker="Ventures" title="What I’m building right now." />
        <div className="vx-grid">
          {ventures.map((v, i) => (
            <Reveal key={v.name} delay={i * 0.1}>
              <article className="vx" onMouseMove={spot}>
                <div className="vx-top">
                  <span className="vx-tag">{v.tag}</span>
                  <a className="vx-go" href={v.url} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${v.name}`}>
                    <ArrowUpRight size={20} />
                  </a>
                </div>

                <div className="vx-head">
                  <span className="vx-mark">{v.mark}</span>
                  <div>
                    <h3>{v.name}</h3>
                    <span className="vx-by">{v.by}</span>
                  </div>
                </div>

                <p className="vx-text">{v.text}</p>

                <div className="vx-stat">
                  <b>
                    <Counter to={v.stat.value} suffix={v.stat.suffix} />
                  </b>
                  <span>{v.stat.label}</span>
                </div>

                <ul className="vx-list">
                  {v.points.map((p) => (
                    <li key={p}>
                      <i>
                        <Check size={13} strokeWidth={3} />
                      </i>
                      {p}
                    </li>
                  ))}
                </ul>

                <a className="btn primary vx-cta" href={v.url} target="_blank" rel="noopener noreferrer">
                  Visit {v.urlLabel} <ArrowUpRight size={18} />
                </a>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="sec alt">
      <div className="wrap narrow">
        <Heading kicker="FAQ" title="Quick answers." />
        {faq.map((f) => (
          <Reveal key={f.q}>
            <details className="qa">
              <summary>
                {f.q}
                <span />
              </summary>
              <p>{f.a}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export default function Story() {
  return (
    <>
      <About />
      <Journey />
      <Ventures />
    </>
  );
}