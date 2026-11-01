import { site, slides } from '@/lib/data';
import { getContent, imgUrl } from '@/lib/api';

export const revalidate = 3600;

export default async function sitemap() {
  const c = await getContent();
  const abs = (p) => (p.startsWith('http') ? p : `${site.url}${p}`);
  const images = [
    '/assets/hero.jpg',
    '/assets/portrait.jpg',
    ...slides.map((s) => s.img),
    ...c.achievements.filter((a) => a.image).map((a) => imgUrl(a.image)),
  ].map(abs);
  return [{ url: site.url, lastModified: new Date(), changeFrequency: 'weekly', priority: 1, images }];
}