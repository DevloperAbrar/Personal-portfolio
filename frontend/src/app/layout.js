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

const themeScript = `try{var t=localStorage.getItem('theme')||'light';document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__bip=e;window.dispatchEvent(new Event('bip'))})`;

/* Structured data: tells Google who this site is about */


export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
 
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}