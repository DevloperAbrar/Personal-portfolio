import Site from '@/components/Site';
import { getContent } from '@/lib/api';
import { site } from '@/lib/data';
import { T } from '@/lib/i18n';
import './site.css';

export default async function Home() {
  const content = await getContent();
  const person = `${site.url}/#person`;
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${site.url}/#website`, url: site.url, name: site.name },
      { '@type': 'ProfilePage', url: site.url, mainEntity: { '@id': person } },
      {
        '@type': 'Person', '@id': person, name: site.name, alternateName: ['Abrar Qureshi', 'Mo Abrar'],
        url: site.url, image: `${site.url}/assets/portrait.jpg`, jobTitle: 'Founder, Director & CEO',
        worksFor: { '@type': 'Organization', name: 'CampusSafar Technologies Private Limited', url: site.campussafar, foundingDate: '2026-07-07' },
        sameAs: [site.linkedin, site.campussafar, site.in2fest],
      },
      { '@type': 'FAQPage', mainEntity: T.en.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ],
  };
  return (
    <>
      <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Mukta:wght@400;600&family=Tiro+Devanagari+Hindi&display=swap" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, '\\u003c') }} />
      <Site content={content} />
    </>
  );
}