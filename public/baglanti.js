// Sayfanın beklediği veri arayüzünü Netlify üzerinde sağlar: ilanlar veri.json'dan, işaretler /api/isaretler'den.
{
const dinle={},depo={};let isaretHazir=false,kod='',bekleyen=null;
try{kod=localStorage.getItem('atama-kod')||''}catch{}
const snap=(p,d)=>({id:p.split('/')[1],exists:!!d,data:()=>d,metadata:{fromCache:false,hasPendingWrites:false}});
const yay=ko=>(dinle[ko]||[]).forEach(f=>f());
const hazir={ilanlar:false,durum:false,kisiler:false,isaretler:false};
async function ilanCek(){
 for(const u of [window.ATAMA?.veri&&ATAMA.veri+'?t='+Math.floor(Date.now()/3e5),'veri.json'].filter(Boolean)){
  try{const r=await fetch(u,{cache:'no-store'});if(!r.ok)continue;const v=await r.json();if(!Array.isArray(v.ilanlar)||!v.ilanlar.length)continue;
   if(depo['durum/tarama']&&v.tarama?.zaman<depo['durum/tarama'].zaman)return;
   for(const p in depo)if(p.startsWith('ilanlar/'))delete depo[p];
   v.ilanlar.forEach(i=>depo['ilanlar/'+i.id]=i);depo['durum/tarama']=v.tarama;hazir.ilanlar=hazir.durum=true;yay('ilanlar');yay('durum');return}catch{}}
}
let son='',sira=0;
function al(h){const s=JSON.stringify(h);if(s===son&&isaretHazir)return;son=s;
 for(const p in depo)if(/^(isaretler|kisiler)\//.test(p))delete depo[p];Object.assign(depo,h);isaretHazir=hazir.kisiler=hazir.isaretler=true;yay('kisiler');yay('isaretler')}
async function istek(yontem,govde,kur){
 const r=await fetch('/api/isaretler'+(kur?'?kur=1':''),{method:yontem,headers:{'x-kod':encodeURIComponent(kod)},body:govde?JSON.stringify(govde):undefined});
 if(r.status===428){sor(true);throw{code:'kod'}}if(r.status===401){sor(false);throw{code:'kod'}}if(!r.ok)throw{code:'unavailable'};return r.json()}
async function isaretCek(){const n=++sira;try{const h=await istek('GET');if(n===sira)al(h)}catch{}}
let acik=false;
async function sor(ilk){if(acik)return;acik=true;
 while(!window.atamaBen)await new Promise(z=>setTimeout(z,150)); // önce "Bu telefon kimin?"

 const d=document.createElement('dialog');d.innerHTML=`<form><h2>${ilk?'Ortak kodu belirle':'Ortak kodu gir'}</h2><p class="mut" style="margin-top:6px">${ilk?'İşaretler bu kodla korunur. Kodu diğer kişiye de ver, onun telefonunda da aynı işaretler görünür. En az 6 karakter olsun, başka yerde kullandığın bir şifreyi yazma.':'İşaretleri görmek ve kaydetmek için diğer kişiyle ortak kullandığınız kodu yaz.'}</p><label for="ortak-kod">Ortak kod</label><input class="in" id="ortak-kod" autocomplete="off" autocapitalize="none" minlength="6" maxlength="64" required><p role="alert" class="mut" id="ortak-hata" style="margin-top:8px"></p><div class="act"><button class="btn p">Devam et</button><button type="button" class="btn" style="grid-column:1/-1">Şimdilik yalnız ilanlara bak</button></div></form>`;
 document.body.append(d);d.showModal();
 const kapat=()=>{d.close();d.remove()};
 d.querySelector('button[type=button]').onclick=()=>{sustur=true;kapat();acik=false};d.addEventListener('cancel',()=>{sustur=true;acik=false;setTimeout(()=>d.remove())});
 d.querySelector('form').onsubmit=async e=>{e.preventDefault();const eski=kod;kod=d.querySelector('input').value.trim();
  try{const h=await istek(ilk?'POST':'GET',null,ilk);try{localStorage.setItem('atama-kod',kod)}catch{}kapat();acik=false;al(h);document.dispatchEvent(new Event('visibilitychange'))}
  catch(x){kod=eski;d.querySelector('#ortak-hata').textContent=x.code==='kod'?'Kod yanlış, yeniden dene.':'Bağlanılamadı, yeniden dene.'}}}
let sustur=false;
const db={
 async toplu(l){++sira;const n=sira,h=await istek('POST',{toplu:l});if(n===sira)al(h)},
 collection:ko=>({onSnapshot(f){const c=()=>{if(hazir[ko])f({docs:Object.keys(depo).filter(p=>p.startsWith(ko+'/')).map(p=>snap(p,depo[p])),metadata:{fromCache:false}})};(dinle[ko]??=[]).push(c);c()}}),
 doc:p=>({onSnapshot(f){const ko=p.split('/')[0],c=()=>{if(hazir[ko])f(snap(p,depo[p]))};(dinle[ko]??=[]).push(c);c()},
  async set(veri){++sira;const n=sira,h=await istek('POST',{yol:p,veri});if(n===sira)al(h)}})};
// Eski zip sürümünde bu tarayıcıya konmuş işaretleri yeni düzene taşı
try{if(!localStorage.getItem('atama-tasindi')){const b=JSON.parse(localStorage.getItem('atama-bekleyen')||'{}');
 for(const k of['islam','hasan']){const e=JSON.parse(localStorage.getItem('atama-'+k)||'null');if(!e)continue;
  for(const a of['gorulen','basvuru','uygunDegil','sonuc'])for(const id in e[a]||{})(b[`isaretler/${k}.${id}`]??={})[a]=e[a][id];
  const a={};if(e.profil)a.profil=e.profil;if(e.destek!==undefined)a.destek=e.destek;if(Object.keys(a).length)b['kisiler/'+k]=a}
 localStorage.setItem('atama-bekleyen',JSON.stringify(b));localStorage.setItem('atama-tasindi','1')}}catch{}
window.claude={use:async()=>db};
ilanCek();isaretCek();
setInterval(()=>{if(!document.hidden)ilanCek()},3e5);
setInterval(()=>{if(!document.hidden&&!acik&&!sustur)isaretCek()},15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!acik){ilanCek();if(!sustur)isaretCek()}});
}
