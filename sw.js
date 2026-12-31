/* Орбита: service worker. Offline cache for the app files + gentle "come back and play" reminders. */
const CACHE='orbita-v1.22.5.2';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','badge-96.png','icon-ny-192.png','icon-ny-512.png','icon-ny-maskable-512.png','apple-touch-icon-ny.png',
 'events/season125/race.webp',
 'events/season125/guide.webp',
 'events/season125/fusion.webp',
 'events/season125/orbit-'+(Math.max(0,Math.floor((Date.now()-Date.UTC(2026,11,30,18))/1209600000))%5)+'.webp',
 'events/season125/album.webp',
 'events/season125/comet.webp',
 'events/season125/expedition.webp',
 'events/season125/ray.webp',
 'events/season125/vault.webp',
 'events/2027-01/aurora.webp',
 'events/2027-01/dome.webp',
 'events/2027-01/express.webp',
 'events/2027-01/fox.webp',
 'events/2027-01/guardian.webp',
 'events/2027-01/owl.webp',
 'events/2027-01/skate.webp',
 'events/2027-01/whale.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('orbita-v')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// network first, so updates arrive right away; the cache keeps the game working offline
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;const url=new URL(req.url);if(url.origin!==location.origin||/\.(m4a|mp4)$/.test(url.pathname))return;
  e.respondWith(fetch(req,{cache:'no-store'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp))}return r}).catch(()=>caches.match(req).then(r=>r||caches.match('index.html'))));
});
const MESSAGES=[
  ['Твой корабль заждался 🚀','Двигатели прогреты, туннель открыт. Полетели?'],
  ['Басы скучают без тебя','В туннеле слишком тихо. Поймай пару басов!'],
  ['Пилот, ты где?','Астероиды уже думают, что победили. Докажи им обратное.'],
  ['В ангаре ждут улучшения','Пара полётов, и корабль станет быстрее и прочнее.'],
  ['Три звезды ещё свободны','Рекорд на «Сложно» сам себя не поставит.'],
  ['Туннель снова открыт','Медиатека ждёт: выбери трек, который ещё не проходил.'],
];
const DAY=24*3600*1000,stateKey=n=>new URL(n,self.registration.scope).href;
async function remind(){
  const c=await caches.open('orbita-state');
  const num=async k=>{const r=await c.match(stateKey(k));return r?+(await r.text())||0:0};
  const now=Date.now();if(now-await num('__last-play')<DAY*.8||now-await num('__last-remind')<DAY*.8)return; // only if they have not played or been reminded today
  const[title,body]=MESSAGES[Math.floor(Math.random()*MESSAGES.length)];
  await self.registration.showNotification(title,{body,icon:'icon-192.png',badge:'badge-96.png',tag:'orbita-remind',data:{url:'./'}});
  await c.put(stateKey('__last-remind'),new Response(String(now)));
}
// Older Android installs may have a local reminder. Never run both systems together.
self.addEventListener('periodicsync',e=>{
 if(e.tag==='orbita-remind')e.waitUntil((async()=>{
  if(self.registration.pushManager&&await self.registration.pushManager.getSubscription())return;
  await remind()
 })())
});
self.addEventListener('push',e=>{
 e.waitUntil((async()=>{
  let d={};try{d=e.data?.json()||{}}catch{}
  const [title,body]=MESSAGES[Math.floor(Math.random()*MESSAGES.length)];
  const kind=['abuse','back','news','test'].includes(d.kind)?d.kind:'back';
  const tag='orbita-'+kind+(kind==='news'?'-'+String(d.id||'').slice(0,55):'');
  let shown=false;
  try{
   await self.registration.showNotification(typeof d.title==='string'?d.title.slice(0,72):title,{
   body:typeof d.body==='string'?d.body.slice(0,180):body,
   lang:'ru',icon:new URL('icon-192.png',self.registration.scope).href,
   badge:new URL('badge-96.png',self.registration.scope).href,
   tag,data:{kind,id:String(d.id||'').slice(0,64)}
   });
   shown=true
  }finally{
   // Keep one receipt locally, without the message, endpoint or any keys.
   if(kind==='test'&&/^test-\d{13}$/.test(d.id))try{
    const record={id:d.id,shown};
    const cache=await caches.open('orbita-state');
    await cache.put(stateKey('__test-result'),new Response(JSON.stringify(record)));
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const w of windows)if(w.url.startsWith(self.registration.scope))w.postMessage({type:'orbita-test-result',...record})
   }catch{}
  }
 })())
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 e.waitUntil((async()=>{
  const home=self.registration.scope,windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const w of windows){
   if(w.url.startsWith(home)&&w.focus)try{await w.focus();return}catch{}
  }
  await self.clients.openWindow(home)
 })())
});
