import './globals.css';
import 'lenis/dist/lenis.css';
import { Bricolage_Grotesque, Manrope } from 'next/font/google';
import { site, keywords } from '@/lib/data';

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const body = Manrope({ subsets: ['latin'], variable: '--font-body', display: 'swap' });

export const metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  keywords,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: 'CampusSafar Technologies Private Limited',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: site.url,
    siteName: site.name,
    locale: 'en_IN',
    title: site.title,
    description: site.description,
    images: [{ url: '/assets/og-image.jpg', width: 1200, height: 630, alt: 'Mo Abrar Qureshi, Founder and CEO of CampusSafar Technologies' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: site.title,
    description: site.description,
    images: ['/assets/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  icons: { icon: '/assets/favicon.png?v=2', apple: '/assets/favicon.png?v=2' },
  category: 'technology',
  ...(process.env.NEXT_PUBLIC_GSC_TOKEN ? { verification: { google: process.env.NEXT_PUBLIC_GSC_TOKEN } } : {}),
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#07090f' },
    { media: '(prefers-color-scheme: light)', color: '#f5f4ef' },
  ],
};

const themeScript = `try{var t=localStorage.getItem('theme')||'dark';document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}`;

/* Structured data: tells Google who this site is about */
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${site.url}/#person`,
      name: 'Mo Abrar Qureshi',
      alternateName: ['Abrar Qureshi', 'Mo Abrar'],
      url: site.url,
      image: `${site.url}/assets/portrait.jpg`,
      jobTitle: 'Founder and CEO',
      description: site.description,
      worksFor: [
        {
          '@type': 'Organization',
          name: 'CampusSafar Technologies Private Limited',
          alternateName: 'CampusSafar',
          url: 'https://campussafar.com',
        },
        {
          '@type': 'Organization',
          name: 'SF SmartLabs', // TODO: check the exact official spelling
        },
      ],
      sameAs: [
        'https://campussafar.com',
        // TODO: replace with your real profiles, delete the ones you don't have
        'https://www.linkedin.com/in/YOUR-PROFILE',
        'https://github.com/YOUR-USERNAME',
        'https://www.instagram.com/YOUR-HANDLE',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${site.url}/#website`,
      url: site.url,
      name: site.name,
      alternateName: ['Mo Abrar Qureshi', 'Abrar Qureshi'],
      inLanguage: 'en-IN',
      publisher: { '@id': `${site.url}/#person` },
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}