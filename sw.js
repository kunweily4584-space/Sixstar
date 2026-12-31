// 離線功能：網頁優先抓最新版，沒網路或太慢就用上次存的
const P="divination-",V=P+"7899dfb81f",HOME=new URL("./",self.location).href;
const FILES=["./","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(P)&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const q=e.request,u=q.url.split(/[?#]/)[0];
  if(q.method!=="GET"||!u.startsWith(HOME))return;
  if(q.mode==="navigate"&&(u===HOME||u===HOME+"index.html")){
    const net=fetch(HOME,{cache:"no-cache"}).then(async r=>{if(!r.ok||r.redirected)throw Error("bad");await (await caches.open(V)).put(HOME,r.clone());return r});
    e.waitUntil(net.catch(()=>{}));
    const saved=()=>caches.match(HOME);
    e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(()=>no(Error("slow")),3000))]).catch(async()=>await saved()||net));
    return;
  }
  e.respondWith(caches.match(q,{ignoreSearch:true}).then(r=>r||fetch(q)));
});
