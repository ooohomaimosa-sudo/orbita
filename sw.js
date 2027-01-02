/* Орбита: service worker. Offline cache for the app files + gentle "come back and play" reminders. */
const CACHE='orbita-v1.23.1';
const MEDIA58='orbita-media-58';
const SHELL=['icons231.webp','planets231.webp','panels231.webp','canyon231.webp','scenes123.webp','art58/orbi71.webp','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','badge-96.png','icon-ny-192.png','icon-ny-512.png','icon-ny-maskable-512.png','apple-touch-icon-ny.png'];
// Event art and album cards load when selected. A missing
// optional icon must not cancel installation or replace the last usable game.
const home53=new URL('index.html',self.registration.scope).href;
const folder53=new URL('./',self.registration.scope).pathname;
function valid53(res,kind){
 if(!res?.ok||res.status===206)return false;
 const mime=(res.headers.get('content-type')||'').toLowerCase();
 if(kind==='menu')return mime.startsWith('audio/')||mime.startsWith('video/mp4')||mime.startsWith('application/octet-stream');
 return kind==='page'?mime.startsWith('text/html'):kind==='icon'?mime.startsWith('image/'):!mime.startsWith('text/html')
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const store=await caches.open(CACHE);
 const page=await fetch(home53,{cache:'no-cache'});
 if(!valid53(page,'page'))throw Error('Missing game page');
 await store.put(home53,page);
 await Promise.allSettled(SHELL.filter(s=>/\.(png|webp|webmanifest)$/.test(s)).map(async file=>{
  const path=new URL(file,self.registration.scope).href;
  const r=await fetch(path,{cache:'no-cache'});
  if(!valid53(r,file.endsWith('.webmanifest')?'manifest':'icon'))return;
  if(file.startsWith('art58/'))await (await caches.open(MEDIA58)).put(path,r);else await store.put(path,r)
 }));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();
 // Retain selected tracks from the previous release, without retaining its HTML.
 const previous='orbita-v1.22.5.7';
 if(keys.includes(previous))try{
  const src=await caches.open(previous),dest=await caches.open(MEDIA58);
  for(const key of await src.keys()){
   if(!key.url.startsWith(self.registration.scope+'sound57/'))continue;
   const res=await src.match(key);
   if(valid53(res,'track'))await dest.put(key,res).catch(()=>{})
  }
 }catch{}
 await Promise.all(keys.filter(k=>k.startsWith('orbita-v')&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==location.origin||!url.pathname.startsWith(folder53)||req.headers.has('range'))return;
 const path=url.pathname.slice(folder53.length);
 if(path==='flight58.html')return;
 // Packed level music is optional, immutable by folder version and fetched
 // as a whole only after a pilot selects it. No up-front catalog download.
 // The Home Screen player asks for a full AAC file, never a partial range.
 // Store only the requested menu theme, even on a first launch.
 const isMenu=/^menu-(admin|music|newyear)\.m4a$/.test(path)&&!req.destination;
 const kind=isMenu?'menu':/^sound57\/[ab](?:[0-9]|[12][0-9]|3[01])\.mp3$/.test(path)?'track':
   (!path||path==='index.html')&&req.mode==='navigate'?'page':
   (req.destination==='image'||/\.(png|webp|svg|jpe?g|ico)$/i.test(path))?'icon':
   path==='manifest.webmanifest'?'manifest':'';
 if(!kind)return;
 const key=kind==='page'?home53:req;
 e.respondWith((async()=>{
  const cache=await caches.open(kind==='track'||path.startsWith('art58/')?MEDIA58:CACHE).catch(()=>null);
  const old=async()=>cache&&cache.match(key).catch(()=>null);
  if(kind==='menu'||kind==='icon'||kind==='track'){
   const cached=await old();
   if(valid53(cached,kind))return cached
  }
  // Don't strand a returning player on a stalled connection. Explicit
  // refreshes and release links still request the latest page first.
  if(kind==='page'&&cache&&!url.searchParams.has('v')&&req.cache!=='reload'&&req.cache!=='no-cache'){
   const response=fetch(req,{cache:'no-cache'}).catch(()=>null);
   let timer;
   const timeout=new Promise(resolve=>{timer=setTimeout(()=>resolve('late'),900)});
   const early=await Promise.race([response,timeout]);clearTimeout(timer);
   const cached=await old();
   const usable=valid53(cached,'page');
   const changed=r=>!usable||!r.headers.get('etag')||r.headers.get('etag')!==cached.headers.get('etag');
   if(early==='late'&&usable){
    e.waitUntil(response.then(r=>{
     if(valid53(r,'page')&&changed(r))return cache.put(key,r)
    }).catch(()=>{}));
    return cached
   }
   const live=await response;
   if(valid53(live,'page')){
    if(changed(live))e.waitUntil(cache.put(key,live.clone()).catch(()=>{}));
    return live
   }
   if(usable)return cached;
   return live&&!live.ok?live:Response.error()
  }

  let live;
  try{live=await fetch(req,{cache:'no-cache'})}catch{}
  if(valid53(live,kind)){
   if(cache)try{e.waitUntil(cache.put(key,live.clone()).catch(()=>{}))}catch{}
   return live
  }
  const fallback=await old();
  if(valid53(fallback,kind))return fallback;
  return live&&!live.ok?live:Response.error()
 })())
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
