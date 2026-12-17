// GEO LAB 8 v6.4 — static GitHub Pages, scoped to its repository.
const PREFIX='geo-lab-8:'+self.registration.scope+':';
const CACHE=PREFIX+'6.4.0';
const FILES=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const INDEX=new URL('./index.html',self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(FILES.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys()) if(key.startsWith(PREFIX)&&key!==CACHE) await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   try{
    const response=await fetch(req,{cache:'no-cache'});
    if(response.ok && response.headers.get('content-type')?.includes('text/html')){
     const url=new URL(req.url);
     const root=new URL(self.registration.scope);
     if(url.pathname===root.pathname||url.pathname===new URL(INDEX).pathname) await cache.put(INDEX,response.clone());
    }
    if(response.ok)return response;
   }catch(err){}
   return await cache.match(INDEX)||Response.error();
  })());
  return;
 }
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const hit=await cache.match(req);
  if(hit)return hit;
  return fetch(req);
 })());
});
