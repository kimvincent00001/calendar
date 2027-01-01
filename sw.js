/* 月曆 app service worker：上網時攞最新版，離線時用快取 */
const CACHE='muji-cal-v1';
const ASSETS=['./calendar.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];

self.addEventListener('install',function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){return c.addAll(ASSETS);}).then(function(){return self.skipWaiting();})
  );
});

self.addEventListener('activate',function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
    }).then(function(){return self.clients.claim();})
  );
});

self.addEventListener('fetch',function(e){
  const req=e.request;
  if(req.method!=='GET') return;
  e.respondWith(
    fetch(req).then(function(res){
      if(res&&res.ok&&new URL(req.url).origin===self.location.origin){
        const copy=res.clone();
        caches.open(CACHE).then(function(c){c.put(req,copy);});
      }
      return res;
    }).catch(function(){
      return caches.match(req).then(function(r){return r||caches.match('./calendar.html');});
    })
  );
});
