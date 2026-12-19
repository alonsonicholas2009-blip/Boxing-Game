// Offline support: keeps a copy of the game so it opens with no connection.
// Bump VERSION whenever you upload a change to any game file so players get the update.
const VERSION = 'jawbreaker-v36';
const FILES = ['./', './index.html', './style.css', './sal-voice.js', './game.js', './manifest.webmanifest', './favicon.png', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
// 'reload' skips the browser's own HTTP cache, so the offline copy is always one matching set of files.
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network first (so updates arrive), cached copy when offline.
// 'no-cache' makes the browser check with the server every time (a quick "not modified" when nothing changed),
// so a new index.html never runs with an old game.js left in the browser's HTTP cache (GitHub Pages allows 10 minutes).
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
