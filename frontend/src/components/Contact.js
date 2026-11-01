'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Check, ArrowUpRight } from 'lucide-react';
import { Heading, Reveal } from './ui';
import { API } from '@/lib/api';
import { site } from '@/lib/data';

const empty = { name: '', email: '', subject: '', message: '', website: '' };

export default function Contact() {
  const [f, setF] = useState(empty);
  const [st, setSt] = useState({ s: 'idle', m: '' });
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setSt({ s: 'loading', m: '' });
    try {
      const r = await fetch(`${API}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(f),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.message || 'Something went wrong. Please try again.');
      setSt({ s: 'ok', m: '' });
      setF(empty);
    } catch (err) {
      setSt({ s: 'err', m: err.message });
    }
  }

  return (
    <section id="contact" className="sec">
      <div className="wrap contact">
        <div className="contact-copy">
          <Heading kicker="Contact" title="Let’s build something real." />
          <Reveal delay={0.15}>
            <p>Have a business that needs software built properly, or want to collaborate? Send a message and it reaches me directly.</p>
            <a className="btn line" href={site.linkedin} target="_blank" rel="noopener noreferrer me">
              Connect on LinkedIn <ArrowUpRight size={18} />
            </a>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <div className="form">
            <AnimatePresence mode="wait">
              {st.s === 'ok' ? (
                <motion.div key="ok" className="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                  <div className="tick">
                    <Check />
                  </div>
                  <h3>Message sent</h3>
                  <p style={{ color: 'var(--muted)', marginTop: '.4rem' }}>Thanks for reaching out. I’ll get back to you soon.</p>
                  <button className="btn line" style={{ marginTop: '1.2rem' }} onClick={() => setSt({ s: 'idle', m: '' })}>
                    Send another
                  </button>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} style={{ display: 'grid', gap: '1rem' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="row2">
                    <input className="in" placeholder="Your name" value={f.name} onChange={on('name')} required maxLength={100} />
                    <input className="in" type="email" placeholder="Your email" value={f.email} onChange={on('email')} required maxLength={150} />
                  </div>
                  <input className="in" placeholder="Subject" value={f.subject} onChange={on('subject')} maxLength={150} />
                  <textarea className="in" placeholder="Tell me about your project" value={f.message} onChange={on('message')} required minLength={10} maxLength={3000} />
                  <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" placeholder="Website" value={f.website} onChange={on('website')} />
                  {st.s === 'err' && <p className="note err">{st.m}</p>}
                  <button className="btn primary" disabled={st.s === 'loading'} style={{ justifySelf: 'start' }}>
                    {st.s === 'loading' ? 'Sending…' : 'Send message'} <Send size={17} />
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <p>© {new Date().getFullYear()} Mo Abrar Qureshi · Founder & CEO, CampusSafar Technologies Pvt Ltd</p>
        <nav aria-label="Footer">
          <a href={site.campussafar} target="_blank" rel="noopener noreferrer">CampusSafar</a>
          <a href={site.in2fest} target="_blank" rel="noopener noreferrer">In2Fest</a>
          <a href={site.linkedin} target="_blank" rel="noopener noreferrer me">LinkedIn</a>
          <a href="#top">Back to top</a>
        </nav>
      </div>
    </footer>
  );
}