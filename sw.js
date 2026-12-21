// GTA 6 Companion service worker v16 — cache app shell, runtime-cache viewed map tiles/photos.
var CACHE='gta6-companion-v16';
var SHELL=['./','./index.html','./manifest.json','./icon-180.svg','./icon-192.svg','./icon-512.svg'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var url=new URL(e.request.url);
  if(e.request.method!=='GET') return;
  // Never cache sync/auth API calls.
  if(url.hostname.indexOf('supabase')>=0) return;
  // Android/Windows update assets: always network.
  if(url.pathname.indexOf('/android/')>=0) return;
  // App shell / navigation: network-first so updates land, cache fallback offline.
  if(e.request.mode==='navigate'||url.pathname.endsWith('/index.html')||url.pathname.endsWith('/gta6-companion/')){
    e.respondWith(fetch(e.request).then(function(r){var cp=r.clone();caches.open(CACHE).then(function(c){c.put('./index.html',cp)});return r}).catch(function(){return caches.match('./index.html')}));
    return;
  }
  // Map tiles + photos + everything else GET: cache-first, fill cache as viewed (iOS limits apply).
  e.respondWith(caches.match(e.request).then(function(hit){
    var net=fetch(e.request).then(function(r){if(r&&r.status===200){var cp=r.clone();caches.open(CACHE).then(function(c){c.put(e.request,cp)})}return r}).catch(function(){return hit});
    return hit||net;
  }));
});
