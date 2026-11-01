import Shell from '@/components/Shell';
import Hero from '@/components/Hero';
import ScrollShowcase from '@/components/ScrollShowcase';
import Story, { Faq } from '@/components/Story';
import Skills from '@/components/Skills';
import Proof from '@/components/Proof';
import Contact, { Footer } from '@/components/Contact';
import { getContent, imgUrl } from '@/lib/api';
import { site, slides, faq, skills } from '@/lib/data';

const abs = (p) => (p.startsWith('http') ? p : `${site.url}${p}`);

export default async function Home() {
  const content = await getContent();
  const personId = `${site.url}/#person`;
  const orgId = `${site.url}/#org`;
  const slideImgs = slides.flatMap((s) => [{ img: s.img, alt: s.alt }, ...(s.extra || [])]);

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${site.url}/#website`, url: site.url, name: site.name, inLanguage: 'en-IN' },
      {
        '@type': 'ProfilePage',
        '@id': `${site.url}/#profile`,
        url: site.url,
        name: site.title,
        mainEntity: { '@id': personId },
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: site.name,
        alternateName: ['Mo Abrar', 'Abrar Qureshi', 'Abrar'],
        url: site.url,
        image: { '@type': 'ImageObject', url: abs('/assets/portrait.jpg'), caption: `${site.name}, Founder and CEO of CampusSafar Technologies` },
        jobTitle: 'Founder, Director & CEO',
        description: site.description,
        worksFor: { '@id': orgId },
        alumniOf: { '@type': 'CollegeOrUniversity', name: 'Madhav Institute of Technology and Science, Gwalior' },
        homeLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: 'Khargone', addressRegion: 'Madhya Pradesh', addressCountry: 'IN' } },
        sameAs: [site.linkedin, site.campussafar, site.in2fest],
        knowsAbout: skills,
      },
      {
        '@type': 'Organization',
        '@id': orgId,
        name: 'CampusSafar Technologies Pvt Ltd',
        alternateName: ['CampusSafar', 'SF SmartLabs'],
        url: site.campussafar,
        founder: { '@id': personId },
        foundingDate: '2024',
        address: { '@type': 'PostalAddress', addressLocality: 'Khargone', addressRegion: 'Madhya Pradesh', addressCountry: 'IN' },
      },
      {
        '@type': 'FAQPage',
        mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
      ...slideImgs.map((s) => ({ '@type': 'ImageObject', contentUrl: abs(s.img), caption: s.alt, creditText: site.name })),
      ...content.achievements
        .filter((a) => a.image)
        .map((a) => ({ '@type': 'ImageObject', contentUrl: abs(imgUrl(a.image)), caption: `${a.title}, ${site.name}`, creditText: site.name })),
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, '\\u003c') }} />
      <Shell>
        <Hero />
        <ScrollShowcase />
        <Story />
        <Skills />
        <Proof content={content} />
        <Faq />
        <Contact />
        <Footer />
      </Shell>
    </>
  );
}