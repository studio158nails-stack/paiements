// Met l'appli en cache pour qu'elle s'ouvre même sans réseau.
// Les envois vers Google ne passent jamais par le cache.
const CACHE = 'paiements-v3';
const POLICES = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];
const FICHIERS = ['./', './index.html', './config.js', './manifest.webmanifest',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin !== location.origin && !POLICES.includes(url.origin)) return;
  // Réseau d'abord (pour récupérer les mises à jour), cache si hors ligne
  e.respondWith(
    fetch(e.request).then(r => {
      const copie = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copie));
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
