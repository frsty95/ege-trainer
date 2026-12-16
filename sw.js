/* Офлайн-режим: кладём все файлы сайта в кэш при первом открытии. При обновлении сайта увеличь VERSION. */
const VERSION = 'ege-v1';
const FILES = [
  './', './index.html', './manifest.json', './css/style.css',
  './js/app.js', './js/generators.js',
  './data/russian.js', './data/math.js', './data/informatics.js', './data/sources.js',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Сначала сеть (чтобы получать обновления), при отсутствии интернета — кэш.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
