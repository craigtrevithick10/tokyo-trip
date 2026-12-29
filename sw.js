/* Keeps the empty shell on the phone so it opens with no internet. The private file is kept by the page itself. */
const C='shell-1',F=['./','index.html','boot.js','manifest.webmanifest','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('.trip'))return;
e.respondWith(caches.open(C).then(async c=>{const k=e.request.mode==='navigate'?'index.html':e.request,h=await c.match(k,{ignoreSearch:true});const n=fetch(e.request).then(r=>{if(r.ok)c.put(k,r.clone());return r});if(h){e.waitUntil(n.catch(()=>{}));return h}return n}))});
