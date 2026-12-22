'use client';
import { useEffect, useState } from 'react';

const WEEK = 7 * 24 * 60 * 60 * 1000;

export default function InstallApp({ lang }) {
  const [prompt, setPrompt] = useState(null);
  const [show, setShow] = useState(false);
  const [help, setHelp] = useState(false);
  const [ios, setIos] = useState(false);
  const hi = lang === 'hi';

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) return;
    try { if (Date.now() - Number(localStorage.getItem('install-later')) < WEEK) return; } catch {}
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const save = (e) => { e.preventDefault(); setPrompt(e); };
    const done = () => setShow(false);
    window.addEventListener('beforeinstallprompt', save);
    window.addEventListener('appinstalled', done);
    const timer = setTimeout(() => setShow(true), 3000);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', save);
      window.removeEventListener('appinstalled', done);
    };
  }, []);

  if (!show) return null;

  const later = () => {
    try { localStorage.setItem('install-later', String(Date.now())); } catch {}
    setShow(false);
  };

  const install = async () => {
    if (!prompt) return setHelp(true);
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === 'accepted') setShow(false);
    else later();
  };

  const manual = ios
    ? (hi ? 'Share बटन दबाएँ, फिर “Add to Home Screen” चुनें।' : 'Tap Share, then “Add to Home Screen”.')
    : (hi ? 'ब्राउज़र के मेन्यू में “Install app” या “Add to Home screen” चुनें।' : 'Open the browser menu and choose “Install app” or “Add to Home screen”.');

  return (
    <aside className="x-install" aria-label="Install app">
      <strong>{hi ? 'ऐप इंस्टॉल करें' : 'Install app'}</strong>
      <p>{help ? manual : hi ? 'होम स्क्रीन से सीधे खोलें, बिना ब्राउज़र बार के।' : 'Open it from your home screen, without the browser bar.'}</p>
      <div>
        {!help && <button type="button" className="go" onClick={install}>{hi ? 'इंस्टॉल' : 'Install'}</button>}
        <button type="button" onClick={later}>{hi ? 'अभी नहीं' : 'Not now'}</button>
      </div>
    </aside>
  );
}