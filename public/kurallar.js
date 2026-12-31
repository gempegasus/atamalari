// İlan metnindeki şartı kişinin bilgileriyle karşılaştırır.
// Sonuç: r = 'u' uyuyor, 'x' uymuyor, 'k' kişi kontrol etmeli. alan = girilirse şartın kendiliğinden denetleneceği bilgi.
(function(g){
const low=s=>String(s||'').toLocaleLowerCase('tr'),tr=n=>String(n).replace('.',',');
const yas=(d,t)=>{const a=new Date(d+'T00:00:00Z'),b=new Date(t+'T00:00:00Z');let y=b.getUTCFullYear()-a.getUTCFullYear();if(b.getUTCMonth()<a.getUTCMonth()||(b.getUTCMonth()===a.getUTCMonth()&&b.getUTCDate()<a.getUTCDate()))y--;return y};
const BELGE={hijyen:['MEB hijyen belgesi',/hijyen/],asci:['Aşçılık belgesi',/aşçılık belge|aşçılık sertifika/],src:['SRC belgesi',/\bsrc\b/],psiko:['Psikoteknik belgesi',/psikoteknik/],kazan:['Kazan yakma ve bakımı ustalık belgesi',/kazan/],boya:['Boya badana belgesi',/boya/],bilgisayar:['Bilgisayar işletmenliği sertifikası',/bilgisayar.*(sertifika|belge)/],ilkyardim:['İlk yardımcı sertifikası',/ilk yardım(cı)? (sertifika|belge)/],forklift:['Forklift / iş makinesi belgesi',/forklift|iş makinesi/],myk:['MYK mesleki yeterlilik belgesi',null]};
const DENEYIM={temizlik:['Temizlik veya yemekhane',/temizlik|yemekhane/],guvenlik:['Özel güvenlik',/güvenlik görevli|özel güvenlik/],sofor:['Şoförlük',/şoför|sürücülük/],asci:['Aşçılık',/aşçı/],saglik:['Sağlık (ambulans, hastane)',/ambulans|sağlık alan|hastane/],buro:['Büro',/büro/]};
function kapsar(p,ist){ // ehliyet sınıfı yeterli mi: true / false / null (bilinmiyor)
 const l=p.ehliyetler||[],e=p.ehliyet;const var_=l.length?l:e&&!['yok','var'].includes(e)?[e]:[];
 if(!var_.length)return e==='yok'?false:null;
 const K={B:['B','BE','C1','C','CE','D1','D','DE'],BE:['BE','CE','DE'],C1:['C1','C','CE'],C:['C','CE'],CE:['CE'],D1:['D1','D','DE'],D:['D','DE'],DE:['DE']}[ist]||[ist];
 return var_.some(x=>K.includes(x))}
function motor(p,ist){if(!p.motor)return null;const K={M:['M','A1','A2','A'],A1:['A1','A2','A'],A2:['A2','A'],A:['A']}[ist]||[];return K.includes(p.motor)}
function sartCoz(p,s,c){
 const l=low(s),k=(alan,t)=>({r:'k',t:t||s,alan}),u=t=>({r:'u',t:s+(t?` (${t})`:'')}),x=t=>({r:'x',t:s+(t?` (${t})`:'')});let m;
 c=c||{};const gun=c.bitis||new Date().toISOString().slice(0,10);
 // ayrıntısı ilanda olan şartlara karar verilmez
 if(/resm[iî] ilanda|ekli listesinde|iş?kur ilanında|ilanın(d|ın)a? ayrı|i̇şkur ilanında|oradan kontrol|listede mi/.test(l))return k();
 // yalnız belirli kontenjan
 if(/eski hükümlü/.test(l))return p.kontenjan==='hukumlu'?u():p.kontenjan&&p.kontenjan!=='hukumlu'?x('bu kontenjanda değil'):k('kontenjan');
 if(/engelli (kadro|kontenjan|aday|belge)|yalnız engelli|engelliler için/.test(l))return p.kontenjan==='engelli'?u():p.kontenjan&&p.kontenjan!=='engelli'?x('bu kontenjanda değil'):k('kontenjan');
 // boy - kilo
 if(/aşan kısm/.test(l)&&(m=l.match(/(\d+)\s*(kg|kilo)/))){if(!p.boy||!p.kilo)return k(!p.boy?'boy':'kilo');const f=Math.round(Math.abs(p.boy-100-p.kilo)*10)/10;return f<=+m[1]?u(`fark ${tr(f)} kg`):x(`fark ${tr(f)} kg`)}
 if(/\bboy/.test(l)&&/\d[.,]\d\d/.test(l)){
  const e=l.match(/erkek[^\d]*(\d[.,]\d\d)/),h=l.match(/kad[ıi]n[^\d]*(\d[.,]\d\d)/),n=l.match(/(\d[.,]\d\d)/);
  const v=p.cinsiyet==='kadin'?(h||(!e&&n)):p.cinsiyet==='erkek'?(e||(!h&&n)):null;
  if(!v)return p.cinsiyet?{r:'u',t:s+' (bu cinsiyet için boy şartı yazmıyor)'}:k('cinsiyet');
  if(!p.boy)return k('boy');const ist=Math.round(parseFloat(v[1].replace(',','.'))*100),b=`boy ${tr((p.boy/100).toFixed(2))} m`;
  if(p.boy<ist)return x(b);return/kilo|oran/.test(l)?k(null,`${s} (${b}, boy uyuyor; kilo oranını ilandan kontrol et)`):u(b)}
 // güvenlik kartı
 if(/güvenlik/.test(l)&&/kimli[kğ]|kart/.test(l)&&!/kamera/.test(l)){
  if(!p.guvenlik)return k('guvenlik');if(p.guvenlik==='yok')return x('kart yok');
  if(p.guvenlikBitis&&p.guvenlikBitis<gun)return x('kartın süresi başvuru bitmeden doluyor');
  if(/silahlı/.test(l)&&!/silahsız/.test(l)&&p.guvenlik!=='silahli')return x('kart silahsız');
  return p.guvenlikBitis?u(p.guvenlik==='silahli'?'silahlı kart var':'silahsız kart var'):{...u('kart var, süresini kontrol et'),alan:'guvenlikBitis'}}
 // motosiklet ve araç ehliyeti
 if(/motosiklet|motor ehliyet|\ba[12]? sınıfı/.test(l)){m=l.match(/\b(a1|a2|a|m) sınıfı/);const v=motor(p,(m?m[1]:'a2').toUpperCase());return v==null?k('motor'):v?u(p.motor+' sınıfı var'):x(p.motor==='yok'?'motor ehliyeti yok':p.motor+' sınıfı var')}
 if(/ehliyet|sürücü belge/.test(l)&&(m=l.match(/\b(be|b|c1|ce|c|d1|de|d) sınıfı/))){const v=kapsar(p,m[1].toUpperCase());if(v==null)return k('ehliyet');if(!v)return x('bu sınıf yok');
  const y=l.match(/(\d+)\s*yıl/);if(!y)return u();if(!p.ehliyetTarih)return k('ehliyetTarih');const yy=yas(p.ehliyetTarih,gun);return yy>=+y[1]?u(yy+' yıllık'):x(yy+' yıllık')}
 // askerlik
 if(/askerli/.test(l)){if(p.cinsiyet==='kadin')return u();if(!p.askerlik)return k('askerlik');if(['yapti','muaf'].includes(p.askerlik))return u(p.askerlik==='yapti'?'yapıldı':'muaf');
  if(p.askerlik==='tecilli'&&/tecil|ertele|ilişi/.test(l))return u('tecilli');return/yapmış|tamamla/.test(l)&&!/tecil|ertele|muaf|ilişi/.test(l)?x(p.askerlik==='tecilli'?'tecilli':'yapılmadı'):k()}
 // yaş
 if(/yaş/.test(l)){const Y=t=>yas(p.dogum,t);
  if(m=l.match(/(\d{2})\s*[-–]\s*(\d{2})\s*yaş/)){if(!p.dogum)return k('dogum');const y=Y(gun);return y>=+m[1]&&y<=+m[2]?u(y+' yaş'):x(y+' yaş')}
  if(m=l.match(/(\d{2})\s*yaşın[ıi] (doldurmuş|tamamlamış|bitirmiş)/)){if(!p.dogum)return k('dogum');return Y(gun)>=+m[1]?u(Y(gun)+' yaş'):x(Y(gun)+' yaş')}
  if(m=l.match(/(\d{2})\s*yaş(ın[ıi] (doldurmamış|tamamlamamış|geçmemiş|aşmamış|bitirmemiş)| sınır|tan küçük)/)){if(!p.dogum)return k('dogum');const n=+m[1],y=Y(gun);
   if(/ilk başvuru/.test(l)&&c.baslangic){const z=Y(c.baslangic);return z<n?u('o gün '+z+' yaş'):x('o gün '+z+' yaş')}if(y<n)return u(y+' yaş');if(/geçerli mi/.test(l))return k(null,`${s} (${y} yaş)`);return Y(c.baslangic||gun)>=n&&(c.baslangic||y>n)?x(y+' yaş'):k(null,`${s} (${y} yaş)`)}
  return k()}
 // öğrencilik
 if(/öğrenci/.test(l)&&/olmamak|bulunmamak|kaydı/.test(l)){if(!p.ogrenci)return k('ogrenci');if(p.ogrenci==='degil')return u('öğrenci kaydı yok');
  if(/aktif|pasif|kaydı olma|ön lisans\/lisans öğrenci/.test(l))return x('öğrenci kaydı var');if(/örgün/.test(l))return p.ogrenci==='orgun'?x('örgün öğrenci'):p.ogrenci==='acik'?u('açıköğretim'):k();return k()}
 // deneyim: şartta alan yoksa kadro adından anlaşılır
 if(/deneyim|tecrübe/.test(l)&&!/kamera/.test(l)){const bul=t=>Object.keys(DENEYIM).find(a=>DENEYIM[a][1].test(t)),a=bul(l)||bul(low(c.unvan));m=l.match(/(\d+)\s*(yıl|ay|gün)/);
  if(!a||(!m&&!bul(l)))return k();const v=p.deneyim?.[a];if(v==null||v==='')return k('deneyim');const ist=m?+m[1]/{yıl:1,ay:12,gün:360}[m[2]]:.01;
  return+v+1e-9>=ist?u(`${tr(v)} yıl var`):x(+v?`${tr(v)} yıl var`:'deneyim yok')}
 // vardiya, sağlık, ikamet, dil
 if(/vardiya/.test(l))return p.vardiya==='evet'?u():p.vardiya==='hayir'?x('vardiyalı çalışamıyor'):k('vardiya');
 if(/rapor|beden kitle/.test(l)){if(/beden kitle/.test(l)&&p.boy&&p.kilo)return k(null,`${s} (endeks ${tr((p.kilo/(p.boy/100)**2).toFixed(1))})`);return k()}
 if(/sağlık (durumu|sorunu)|engel(i)? .*(hastalı|sağlık)/.test(l))return p.saglik==='yok'?u():k(p.saglik?null:'saglik');
 if(/ikamet/.test(l)){if(!p.il)return k('il');return l.includes(low(p.il))?u():k(null,`${s} (kayıtlı il ${p.il})`)}
 if((m=l.match(/dil puanı en az (\d+)/))){if(p.dil==null||p.dil==='')return k('dil');return+p.dil>=+m[1]?u('puan '+tr(p.dil)):x('puan '+tr(p.dil))}
 if(/kpss (puanı|sonuç belgesi) isteniyor/.test(l))return p.puan?u('puan '+tr(p.puan)):k();
 // belgeler
 if(/belge|sertifika/.test(l)){const ist=Object.keys(BELGE).filter(b=>BELGE[b][1]&&BELGE[b][1].test(l)),v=p.belgeler||[],diger=String(p.belgeDiger||'').split(',').map(z=>low(z.trim())).filter(z=>z.length>3);
  if(diger.some(z=>l.includes(z)))return u('belge var');if(!ist.length)return k();const yok=ist.filter(b=>!v.includes(b));
  if(!yok.length)return u('belge var');return p.belgeTamam?x('yok: '+yok.map(b=>BELGE[b][0]).join(', ')):k('belgeler')}
 return k()}
g.KURAL={sartCoz,kapsar,motor,yas,BELGE,DENEYIM};
})(typeof window==='undefined'?globalThis:window);
