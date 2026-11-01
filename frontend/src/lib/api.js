export const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const imgUrl = (p) => (!p ? '' : p.startsWith('/uploads') ? `${API}${p}` : p);

export async function getContent() {
  try {
    const opts = process.env.NODE_ENV === 'development' ? { cache: 'no-store' } : { next: { revalidate: 60 } };
    const r = await fetch(`${API}/api/public/content`, opts);
    if (!r.ok) throw new Error('bad response');
    return await r.json();
  } catch {
    return { achievements: [], partners: [], testimonials: [] };
  }
}