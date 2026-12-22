import { site } from '@/lib/data';

const LOGOS = [
  ['dpiit', 'DPIIT Recognised'], ['mca', 'Private Limited Company'], ['udyam', 'Udyam Registered'],
  ['gem', 'GeM Seller'], ['aic', 'Incubated at AIC Prestige'],
];

const C = {
  en: {
    venturesT: 'What I am building', noteT: 'Why I build',
    ventures: [
      ['In2Fest', 'Management software, a website and local discovery for gyms, sports academies and studios.'],
      ['Idea2Software', 'Our own SaaS products and custom software, built around how a business works.'],
    ],
    note: 'My first product was built for education. When I visited institutes, I learned it did not fit what they needed then. That taught me to listen first and build second. Today I work on software that solves a problem someone actually has.',
  },
  hi: {
    venturesT: 'मैं क्या बना रहा हूँ', noteT: 'मैं क्यों बनाता हूँ',
    ventures: [
      ['In2Fest', 'जिम, स्पोर्ट्स एकेडमी और स्टूडियो के लिए मैनेजमेंट सॉफ़्टवेयर, वेबसाइट और लोकल पहचान।'],
      ['Idea2Software', 'हमारे अपने SaaS प्रोडक्ट और कस्टम सॉफ़्टवेयर, कारोबार के काम के हिसाब से।'],
    ],
    note: 'मेरा पहला प्रोडक्ट शिक्षा के लिए था। संस्थानों में जाकर पता चला कि वह उस समय उनकी ज़रूरत पर सही नहीं बैठता। वहीं से सीखा कि पहले सुनो, फिर बनाओ। आज मैं उन्हीं समस्याओं पर सॉफ़्टवेयर बनाता हूँ जो लोगों के सामने सच में हैं।',
  },
};

export function Recognition() {
  return (
    <ul className="x-recog" aria-label="Recognition and registrations">
      {LOGOS.map(([key, label]) => (
        <li key={key}><img src={`/assets/recog-${key}.png`} alt="" /><span>{label}</span></li>
      ))}
    </ul>
  );
}

export function Ventures({ lang }) {
  const t = C[lang];
  const extra = [[site.in2fest, 'in2fest'], [site.i2s, 'i2s']];
  return (
    <section id="ventures">
      <h2>{t.venturesT}</h2>
      {t.ventures.map(([name, text], i) => (
        <a className="x-venture" key={name} href={extra[i][0]} target="_blank" rel="noreferrer">
          <img src={`/assets/venture-${extra[i][1]}.jpg`} alt={`${name} product screens`} loading="lazy" />
          <div><h3>{name}</h3><p>{text}</p></div>
        </a>
      ))}
    </section>
  );
}

export function Note({ lang }) {
  return (
    <section className="x-note">
      <h2>{C[lang].noteT}</h2>
      <p className="big">{C[lang].note}</p>
    </section>
  );
}