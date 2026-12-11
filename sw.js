const VERSION='sfd-v44';
const CACHE='sfd-'+VERSION;
// v43+ update path (unchanged in v44): never let the HTTP cache (GitHub Pages sends max-age=600) or an old copy answer for the app shell.
// Same-origin GETs are revalidated with the server on every load (cheap 304 when unchanged); sw.js itself is fetched with no-store.
// Saves live in localStorage and are never touched here.
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>fetch('./index.html',{cache:'no-cache'}).then(r=>{if(r&&r.ok)return c.put('./index.html',r);})).catch(()=>{}).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('sfd-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  let u;try{u=new URL(r.url);}catch(_){return;}
  if(u.origin!==self.location.origin)return;
  const mode=u.pathname.endsWith('/sw.js')?'no-store':'no-cache';
  e.respondWith(fetch(r.url,{cache:mode,credentials:'same-origin'}).then(res=>{if(res&&res.ok&&res.type!=='opaque'){const c=res.clone();caches.open(CACHE).then(cache=>cache.put(r,c)).catch(()=>{});}return res;}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));
});
