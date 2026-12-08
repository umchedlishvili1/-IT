/* მორიგეობის განრიგი — service worker
   data.json / logs.json / გვერდი: ჯერ ქსელი, ოფლაინში ბოლო შენახული ვერსია.
   სტატიკური ფაილები (ხატულები, xlsx ბიბლიოთეკა): ქეშიდან. */
const V="duty-v1",SHELL=["./","index.html","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET")return;
  const sameOrigin=u.origin===location.origin;
  const isXlsx=u.hostname==="cdnjs.cloudflare.com";
  if(!sameOrigin&&!isXlsx)return;            // GitHub API, ამინდი და სხვა — არ ვეხებით
  if(isXlsx||/\/icons\//.test(u.pathname)){
    e.respondWith(caches.match(r).then(c=>c||fetch(r).then(x=>{const cp=x.clone();caches.open(V).then(ch=>ch.put(r,cp));return x})));
    return;
  }
  e.respondWith(fetch(r,{cache:"no-store"}).then(x=>{if(x.ok){const cp=x.clone();caches.open(V).then(ch=>ch.put(r.url.split("?")[0],cp))}return x})
    .catch(()=>caches.match(r.url.split("?")[0]).then(c=>c||caches.match("index.html"))));
});
