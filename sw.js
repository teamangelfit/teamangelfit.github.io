// Service worker mínimo: hace la web instalable como app. Los datos siempre se piden a la red.
// v28f: la página se pide siempre a la red sin caché del navegador (antes el iPhone podía seguir con el index viejo)
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request.url, { cache: 'no-store', credentials: 'same-origin' }).catch(() => new Response(
    '<meta name="viewport" content="width=device-width"><p style="font-family:sans-serif;text-align:center;margin-top:40vh">Sin conexión. Vuelve a abrir TAF cuando tengas internet.</p>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
});

// Avisos al móvil (Firebase): muestra los que llegan con la app cerrada. Si Firebase no carga, la app sigue funcionando
try {
  importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js', 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
  firebase.initializeApp({ apiKey: 'AIzaSyCQ5EfwfT6nL5hgKgrdeUeyqS9UI801jic', authDomain: 'taf-app-c9455.firebaseapp.com', projectId: 'taf-app-c9455', storageBucket: 'taf-app-c9455.firebasestorage.app', messagingSenderId: '968765189360', appId: '1:968765189360:web:48fac0424b4717eca32635' });
  var msg = firebase.messaging();
  // v116: si el aviso llega solo con datos (sin «notification»), lo mostramos nosotros
  msg.onBackgroundMessage(function (p) {
    if (p && p.notification) return; // ya lo muestra Firebase solo
    var d = (p && p.data) || {};
    return self.registration.showNotification(d.title || 'TAF', { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.tag || undefined, data: { url: d.link || './' } });
  });
} catch (e) { }

// v116: al tocar el aviso se abre (o se trae al frente) la app
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && (e.notification.data.url || (e.notification.data.FCM_MSG && e.notification.data.FCM_MSG.fcmOptions && e.notification.data.FCM_MSG.fcmOptions.link))) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ('focus' in cs[i]) return cs[i].focus(); }
    return self.clients.openWindow(url);
  }));
});
