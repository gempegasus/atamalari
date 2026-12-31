// Ortak işaretler (başvurdum, uygun değil, görüldü, sonuç, profil). Netlify Blobs içinde tek belge.
import { getStore } from '@netlify/blobs';
import { createHash, timingSafeEqual } from 'node:crypto';

const YOL = /^(isaretler\/(islam|hasan)\.[A-Za-z0-9_-]{1,120}|kisiler\/(islam|hasan))$/;
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const oz = s => createHash('sha256').update('atama-takip:' + s).digest('hex');
const esit = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export default async req => {
  const depo = getStore({ name: 'atama', consistency: 'strong' });
  const kod = decodeURIComponent(req.headers.get('x-kod') || '').trim();
  const kayitli = await depo.get('kod', { type: 'text' });

  if (!kayitli) { // ilk açan kişi ortak kodu belirler
    if (req.method !== 'POST' || new URL(req.url).searchParams.get('kur') !== '1') return json({ hata: 'kod-yok' }, 428);
    if (kod.length < 6 || kod.length > 64) return json({ hata: 'kod-kisa' }, 400);
    const r = await depo.set('kod', oz(kod), { onlyIfNew: true });
    return r.modified === false ? json({ hata: 'kod-yanlis' }, 401) : json({});
  }
  if (!kod || !esit(kayitli, oz(kod))) return json({ hata: 'kod-yanlis' }, 401);

  if (req.method === 'GET') return json((await depo.get('hepsi', { type: 'json' })) || {});
  if (req.method !== 'POST') return json({ hata: 'yontem' }, 405);

  const ham = await req.text();
  if (ham.length > 65536) return json({ hata: 'buyuk' }, 413);
  let g; try { g = JSON.parse(ham); } catch { return json({ hata: 'json' }, 400); }
  const liste = g?.toplu ?? [g]; // tek işaret ya da topluca
  if (!Array.isArray(liste) || !liste.length || liste.length > 100 || !liste.every(x => x && YOL.test(x.yol) && x.veri && typeof x.veri === 'object' && !Array.isArray(x.veri))) return json({ hata: 'gecersiz' }, 400);

  const yazildi = h => liste.every(x => Object.keys(x.veri).every(a => JSON.stringify(h?.[x.yol]?.[a]) === JSON.stringify(x.veri[a])));
  for (let n = 0; n < 12; n++) { // iki telefon aynı anda yazarsa biri diğerini silmesin
    const e = await depo.getWithMetadata('hepsi', { type: 'json' });
    const h = e?.data || {}, kosullu = !!e?.etag && n < 6; // etiket hiç tutmazsa koşulsuz yazıp doğrula
    if (n && yazildi(h)) return json(h);
    for (const x of liste) h[x.yol] = { ...(h[x.yol] || {}), ...x.veri };
    if (Object.keys(h).length > 4000) return json({ hata: 'dolu' }, 507);
    await depo.setJSON('hepsi', h, !e ? { onlyIfNew: true } : kosullu ? { onlyIfMatch: e.etag } : {});
    await new Promise(z => setTimeout(z, 60 + Math.random() * 240)); // yazılanı bir kez daha okuyup doğrula
  }
  return json({ hata: 'mesgul' }, 503);
};
export const config = { path: '/api/isaretler', rateLimit: { windowLimit: 90, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
