'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, MotionConfig } from 'framer-motion';
import { T, IMG } from '@/lib/i18n';
import { site } from '@/lib/data';
import { API, imgUrl } from '@/lib/api';
import { Recognition, Ventures, Note } from './Extra';
import InstallApp from './InstallApp';

const IDS = ['story', 'journey', 'ventures', 'gallery', 'contact'];
const ease = [0.2, 0.7, 0.2, 1];

function Photo({ src, alt, className = '' }) {
  return (
    <motion.div className={`ph ${className}`} initial="hide" whileInView="show" viewport={{ once: true, amount: 0.05 }}>
      <motion.div className="ph-in" transition={{ duration: 1, ease }}
        variants={{ hide: { clipPath: 'inset(0 0 100% 0)' }, show: { clipPath: 'inset(0 0 0% 0)' } }}>
        <img src={src} alt={alt} loading="lazy" />
      </motion.div>
    </motion.div>
  );
}

export default function Site({ content }) {
  const [lang, setLang] = useState('en');
  const [theme, setTheme] = useState('light');
  const [menu, setMenu] = useState(false);
  const [zoom, setZoom] = useState(null);
  const [status, setStatus] = useState('');
  const line = useRef(null);
  const { scrollYProgress } = useScroll({ target: line, offset: ['start 70%', 'end 60%'] });
  const t = T[lang];
  const { achievements = [], partners = [], testimonials = [] } = content;

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme || 'light');
    try { if (localStorage.getItem('lang') === 'hi') setLang('hi'); } catch { }
  }, []);
  useEffect(() => { document.documentElement.lang = lang === 'hi' ? 'hi' : 'en-IN'; }, [lang]);
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setZoom(null);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);

  const save = (k, v) => { try { localStorage.setItem(k, v); } catch { } };
  const flipLang = () => { const n = lang === 'en' ? 'hi' : 'en'; setLang(n); save('lang', n); };
  const flipTheme = () => {
    const n = theme === 'light' ? 'dark' : 'light';
    setTheme(n); document.documentElement.dataset.theme = n; save('theme', n);
  };

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus('sending');
    try {
      const r = await fetch(`${API}/api/contact`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!r.ok) throw new Error();
      form.reset(); setStatus('ok');
    } catch { setStatus('err'); }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="x">
        <header className="x-nav">
          <a href="#top" className="x-brand">{t.name}</a>
          <nav className={menu ? 'open' : ''}>
            {IDS.map((id, i) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>{t.nav[i]}</a>)}
          </nav>
          <button onClick={flipLang}>{lang === 'en' ? 'हिन्दी' : 'English'}</button>
          <button onClick={flipTheme} aria-label="Switch theme">{theme === 'light' ? '☾' : '☀'}</button>
          <button className="x-burger" onClick={() => setMenu(!menu)} aria-label="Menu" aria-expanded={menu}>{menu ? '✕' : '☰'}</button>
        </header>

        <main id="top">
          <section className="x-hero">
            <div>
              <h1>
                <span className="sr">{t.name}. </span>
                {t.head.map((l, i) => (
                  <span className="mask" key={lang + i}>
                    <motion.span initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ delay: i * 0.15, duration: 0.9, ease }}>{l}</motion.span>
                  </span>
                ))}
              </h1>
              <p><strong>{t.name}</strong><br />{t.role}</p>
              <a className="x-btn" href="#contact">{t.cta}</a>
            </div>
            <Photo className="tall" src={IMG.hero} alt="Mo Abrar Qureshi" />
          </section>

          <Recognition />
          <section id="story" className="x-split">
            <Photo className="tall" src={IMG.story} alt="Mo Abrar Qureshi at his desk" />
            <div><h2>{t.storyT}</h2><p className="big">{t.story}</p></div>
          </section>

          <section id="journey">
            <h2>{t.journeyT}</h2>
            <ol className="x-line" ref={line}>
              <motion.i style={{ scaleY: scrollYProgress }} />
              {t.journey.map(([when, title, text]) => (
                <li key={title}><time>{when}</time><div><h3>{title}</h3><p>{text}</p></div></li>
              ))}
            </ol>
          </section>
          <Note lang={lang} />
          <Ventures lang={lang} />

          <section id="gallery">
            <h2>{t.galleryT}</h2>
            <div className="x-grid">
              {IMG.gallery.map((src) => (
                <button key={src} onClick={() => setZoom(src)}><Photo src={src} alt="Mo Abrar Qureshi at MITS Gwalior and CampusSafar" /></button>
              ))}
            </div>
          </section>

          {achievements.length > 0 && (
            <section>
              <h2>{t.awardsT}</h2>
              <div className="x-grid">
                {achievements.map((a) => (
                  <article key={a._id}>
                    {a.image && <Photo src={imgUrl(a.image)} alt={a.title} />}
                    <h3>{a.title}</h3><p>{a.description}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {partners.length > 0 && (
            <section>
              <h2>{t.partnersT}</h2>
              <p className="big">{partners.map((p) => p.name).join(', ')}</p>
            </section>
          )}

          {testimonials.length > 0 && (
            <section>
              <h2>{t.wordsT}</h2>
              {testimonials.map((q) => (
                <blockquote key={q._id}><p className="big">{q.quote}</p><cite>{q.name}, {q.role}</cite></blockquote>
              ))}
            </section>
          )}

          <section>
            <h2>{t.faqT}</h2>
            {t.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </section>

          <section id="contact" className="x-split">
            <div>
              <h2>{t.contactT}</h2>
              <a href={site.linkedin} target="_blank" rel="noreferrer me">LinkedIn</a>
            </div>
            <form onSubmit={submit}>
              <input name="name" placeholder={t.fields[0]} aria-label={t.fields[0]} required />
              <input name="email" type="email" placeholder={t.fields[1]} aria-label={t.fields[1]} required />
              <textarea name="message" rows="5" minLength={10} placeholder={t.fields[2]} aria-label={t.fields[2]} required />
              <input name="website" className="sr" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <button className="x-btn" disabled={status === 'sending'}>{status === 'sending' ? t.sending : t.send}</button>
              <p role="status">{status === 'ok' ? t.ok : status === 'err' ? t.err : ''}</p>
            </form>
          </section>
        </main>

        <footer>
          © {new Date().getFullYear()} {t.name}. <a href={site.campussafar}>CampusSafar Technologies Pvt Ltd</a>
          <InstallApp lang={lang} />
        </footer>

        {zoom && <button className="x-zoom" onClick={() => setZoom(null)} aria-label="Close"><img src={zoom} alt="" /></button>}
      </div>
    </MotionConfig>
  );
}