/* Guarda la app para que abra al instante y también sin internet. Primero la red, si no responde, la copia. */
'use strict';
var CAJA = 'ruleta-a9d6a493', COSAS = ['./', 'index.html', 'sonidos.js', 'manifest.webmanifest', 'icono-192.png', 'icono-180.png', 'icono-512.png'];
self.addEventListener('install', function (ev) {
  ev.waitUntil(caches.open(CAJA).then(function (c) { return c.addAll(COSAS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (ev) {
  ev.waitUntil(caches.keys().then(function (l) {
    return Promise.all(l.filter(function (n) { return n.indexOf('ruleta-') === 0 && n !== CAJA; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (ev) {
  var u = new URL(ev.request.url);
  if (ev.request.method !== 'GET' || u.origin !== location.origin || /\/sala\/|\.mp4$/.test(u.pathname)) return;
  ev.respondWith(caches.open(CAJA).then(function (c) {
    return c.match(ev.request, { ignoreSearch: true }).then(function (guardado) {
      var red = fetch(ev.request).then(function (r) { if (r.ok) c.put(ev.request, r.clone()); return r; });
      if (!guardado) return red;
      /* La página espera un poco a la red por si hay versión nueva; lo demás sale de la copia */
      if (ev.request.mode !== 'navigate') { red.catch(function () {}); return guardado; }
      return Promise.race([red.catch(function () { return guardado; }), new Promise(function (bien) { setTimeout(function () { bien(guardado); }, 2500); })]);
    });
  }));
});
