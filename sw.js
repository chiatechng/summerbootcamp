const name='aone-BUILD_VERSION';
const shell=['/','/index.html','/portal/main.js','/portal/ui.css','/portal/brand.webp','/portal/subjects.json','/portal/extra.json','/portal/JSS1.json','/portal/icon-192.png','/manifest.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(shell)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k!==name && (k.startsWith('aone-')||k.startsWith('bootcamp-')))await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||!(shell.includes(u.pathname)||['/account.html','/js/app.js','/js/curriculum-data.js','/js/offline-db.js','/js/sheet-api.js','/js/pwa.js','/css/styles.css'].includes(u.pathname)||/^\/portal\/(JSS[123]|SS[123]|College)\.json$/.test(u.pathname)))return;
 e.respondWith((async()=>{const c=await caches.open(name);const hit=await c.match(u.pathname);if(hit)return hit;const res=await fetch(e.request);if(res.ok)await c.put(u.pathname,res.clone());return res;})());
});