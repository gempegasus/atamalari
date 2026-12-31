// Sonuç taraması için: başvurulan ilanların kimlikleri. Kimin başvurduğu ve diğer işaretler burada yer almaz.
import { getStore } from '@netlify/blobs';
export default async () => {
  const h = (await getStore({ name: 'atama', consistency: 'strong' }).get('hepsi', { type: 'json' })) || {};
  const ids = new Set();
  for (const [yol, m] of Object.entries(h)) if (yol.startsWith('isaretler/') && m?.basvuru && !m.sonuc) ids.add(yol.slice(yol.indexOf('.') + 1));
  return new Response(JSON.stringify({ basvurulan_ilanlar: [...ids].sort() }), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
};
export const config = { path: '/api/basvurulan', method: 'GET', rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
