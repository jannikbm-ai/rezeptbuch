/* Coach: offline nutzbar. Nach jeder Änderung an Dateien VERSION erhöhen. */
const VERSION="rb-2026-12-09-marken";
const FILES=["./","index.html","styles.css","app.js","gate.js","tracker.js","backup.js","plan.js","training.js","wheel.js","analyse.js","data/lebensmittel.js","data/rezepte.enc.js","manifest.json","datenschutz.html","impressum.html",
 "fonts/outfit.woff2","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==VERSION).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const req=e.request;if(req.method!=="GET"||new URL(req.url).origin!==location.origin)return;
  /* Zuerst das Netz (neueste Rezepte), offline aus dem Speicher */
  e.respondWith(fetch(req).then(r=>{if(r.ok){const c=r.clone();caches.open(VERSION).then(x=>x.put(req,c))}return r})
    .catch(()=>caches.match(req,{ignoreSearch:true}).then(hit=>hit||(req.mode==="navigate"?caches.match("index.html"):Response.error()))));
});
