const CACHE='gymlog-shell-'+'BUILD_VERSION';
const ROOT=new URL('./',self.location.href).href;
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(FILES.map(f=>new Request(new URL(f,ROOT),{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('gymlog-shell-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(r.mode==='navigate'&&u.href.startsWith(ROOT)){
  e.respondWith((async()=>{const c=await caches.open(CACHE);try{const res=await fetch(r,{cache:'no-store'});if(res.ok){await c.put('./index.html',res.clone());return res}}catch(err){}return await c.match('./index.html')||Response.error()})());return;
 }
 if(u.href.startsWith(ROOT)||['fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname))e.respondWith((async()=>{const c=await caches.open(CACHE);const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok||res.type==='opaque')await c.put(r,res.clone());return res})());
});
