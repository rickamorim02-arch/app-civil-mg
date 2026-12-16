const CACHE='civil-mg-v27';
const FILES=["./index.html","./manifest.webmanifest","./pcmg-192.png","./pcmg-512.png","./conteudos/criminologia.js","./conteudos/administrativo.js","./conteudos/civil.js","./conteudos/constitucional-1.js","./conteudos/constitucional-2.js","./conteudos/penal-1.js","./conteudos/penal-2.js","./conteudos/processual-penal.js","./conteudos/topicos.js","./conteudos/dh-1.js","./conteudos/dh-2.js","./conteudos/dh-3.js","./conteudos/estatistica.js","./conteudos/legislacao-especial.js","./conteudos/legislacao-penal.js","./conteudos/lei-organica.js","./conteudos/medicina-legal-1.js","./conteudos/medicina-legal-2.js","./conteudos/medicina-legal-3.js","./conteudos/informatica-1.js","./conteudos/informatica-2.js","./conteudos/portugues-1.js","./conteudos/portugues-2.js","./conteudos/portugues-3.js","./conteudos/rlm-1.js","./conteudos/rlm-2.js","./conteudos/rlm-3.js","./conteudos/rlm-4.js","./conteudos/rlm-5.js"];
const pref='pcmg-preferencias', flag='./modo-offline';
const root=new URL('./',self.location.href);
const urls=new Set(FILES.map(f=>new URL(f,root).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(FILES.map(f=>new Request(new URL(f,root),{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  await self.clients.claim();
  for(const k of await caches.keys())if(k.startsWith('civil-mg-v')&&k!==CACHE)await caches.delete(k);
})()));
self.addEventListener('fetch',e=>{
  const req=e.request, u=new URL(req.url);
  if(req.method!=='GET'||u.origin!==root.origin)return;
  u.search='';u.hash='';
  if(u.href===root.href)u.pathname+='index.html';
  if(!urls.has(u.href)||(!req.destination&&req.cache==='reload'))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE), saved=await c.match(u.href);
    if(saved&&(await caches.match(flag,{cacheName:pref})||self.navigator.onLine===false))return saved;
    try{
      const r=await fetch(req,{signal:AbortSignal.timeout(6000)});
      if(!r.ok||r.redirected||(/\.js$/.test(u.pathname)&&!/javascript/i.test(r.headers.get('content-type')||'')))return saved||r;
      try{await c.put(u.href,r.clone())}catch{}
      return r;
    }catch{return saved||Response.error()}
  })());
});
