// TAF Avisos: service worker propio (scope /avisos/). Página siempre de la red; si no hay red, la última guardada.
var SHELL = 'taf-avisos-v1';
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
// Push (Firebase, mismo proyecto que la TAF App)
try {
  importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js', 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
  firebase.initializeApp({ apiKey: 'AIzaSyCQ5EfwfT6nL5hgKgrdeUeyqS9UI801jic', authDomain: 'taf-app-c9455.firebaseapp.com', projectId: 'taf-app-c9455', storageBucket: 'taf-app-c9455.firebasestorage.app', messagingSenderId: '968765189360', appId: '1:968765189360:web:48fac0424b4717eca32635' });
  firebase.messaging().onBackgroundMessage(function (p) {
    if (p && p.notification) return;
    var d = (p && p.data) || {};
    return self.registration.showNotification(d.title || 'TAF Avisos', { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.tag || undefined, data: { url: d.link || './' } });
  });
} catch (e) { }
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var d = e.notification.data || {};
  var url = d.url || (d.FCM_MSG && d.FCM_MSG.fcmOptions && d.FCM_MSG.fcmOptions.link) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if (cs[i].url.indexOf('/avisos/') >= 0 && 'focus' in cs[i]) return cs[i].focus(); }
    return self.clients.openWindow(url);
  }));
});
