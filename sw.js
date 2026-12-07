/* MacheMotion: funciona sin internet y se actualiza sola */
const V='tl-v25';
const SHELL=['./','./index.html','./config.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/favicon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k.startsWith('tl-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(/googleapis\.com$|google\.com$|googleusercontent\.com$/.test(u.hostname)&&!/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return; // Drive y login: siempre por internet
  if(u.origin===location.origin&&(r.mode==='navigate'||/\/(index\.html|config\.js)?$/.test(u.pathname)||u.pathname.endsWith('config.js'))){
    // la app: primero internet (para recibir mejoras), si no hay, la copia guardada
    e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));}return res;}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));return;}
  // fuentes, librería de video, íconos: primero la copia guardada
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));}return res;})));});
