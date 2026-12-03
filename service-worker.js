const CACHE="bss-data-hunt-responsive-v7";
const OFFLINE_FILES=["./assets/downloads/Paket_Latihan_Spreadsheet_Kelas_VIII.xlsx","./assets/downloads/Ringkasan_Materi_Spreadsheet_Kelas_VIII.pdf","./assets/captions/bab1.vtt","./assets/captions/bab2.vtt","./assets/captions/bab3.vtt"];
self.addEventListener("install",event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(OFFLINE_FILES);await self.skipWaiting();})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)));await self.clients.claim();})()));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin||url.pathname.includes("/api/"))return;
  // Always fetch the app shell and its code/styles from the server. Never replay stale UI.
  if(event.request.mode==="navigate"||/\/(index\.php|js\/app\.js|css\/style\.css|service-worker\.js)$/.test(url.pathname)){
    event.respondWith(fetch(event.request,{cache:"no-store"}).catch(()=>caches.match(event.request)));
    return;
  }
  if(OFFLINE_FILES.some(file=>url.pathname.endsWith(file.replace("./","")))){
    event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request)));
  }
});
