// TAF PC: página siempre de la red; sin red, la última guardada.
var SHELL = 'taf-pc-v1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  var key = new URL('./', self.registration.scope).href;
  e.respondWith(fetch(e.request.url, { cache: 'no-store' }).then(function (r) {
    if (r && r.ok) { var c = r.clone(); caches.open(SHELL).then(function (ca) { ca.put(key, c); }); }
    return r;
  }).catch(function () { return caches.open(SHELL).then(function (ca) { return ca.match(key); }); }));
});
