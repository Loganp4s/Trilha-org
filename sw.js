const CACHE='trilha-shell-v42';
const QUESTIONS_CACHE='trilha-questions-v2';
const SHELL=['/','/index.html','/manifest.webmanifest','/icon.svg','/icon-192.png','/icon-512.png'];
const QUESTIONS=['/questions-1.js','/questions-2.js','/questions-3.js','/questions-4.js','/questions-5.js','/questions-6.js','/questions-7.js'];
self.addEventListener('install',event=>{
  event.waitUntil(Promise.all([
    caches.open(CACHE).then(cache=>cache.addAll(SHELL)),
    caches.open(QUESTIONS_CACHE).then(async cache=>{
      for(const url of QUESTIONS){ if(!(await cache.match(url))) await cache.add(url); }
    })
  ]));
  self.skipWaiting();
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(
    keys.filter(key=>key!==CACHE&&key!==QUESTIONS_CACHE).map(key=>caches.delete(key))
  )).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin)return;
  if(url.pathname.startsWith('/api/'))return;
  if(request.mode==='navigate'){
    // Cache primeiro (abre instantaneo), atualiza em segundo plano
    event.respondWith(caches.match('/index.html').then(cached=>{
      const network=fetch(request).then(response=>{
        const copy=response.clone();
        caches.open(CACHE).then(cache=>cache.put('/index.html',copy));
        return response;
      }).catch(()=>cached);
      return cached||network;
    }));
    return;
  }
  const cacheName=QUESTIONS.includes(url.pathname)?QUESTIONS_CACHE:CACHE;
  event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{
    if(response.ok){const copy=response.clone();caches.open(cacheName).then(cache=>cache.put(request,copy));}
    return response;
  })));
});
