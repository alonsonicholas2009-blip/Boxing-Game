// Offline support: keeps a copy of the game so it opens with no connection.
// Bump VERSION whenever you upload a change to any game file so players get the update.
const VERSION = 'jawbreaker-v37';
const FILES = ['./', './index.html', './style.css', './sal-voice.js', './game.js', './manifest.webmanifest', './favicon.png', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  // fight effects (pixelfx): the bridge, its core, and each effect it imports
  './pixelfx-fx.js',
  './vendor/pixelfx/core/index.js', './vendor/pixelfx/core/act.js', './vendor/pixelfx/core/actor.js', './vendor/pixelfx/core/chain.js',
  './vendor/pixelfx/core/color.js', './vendor/pixelfx/core/font.js', './vendor/pixelfx/core/fx.js', './vendor/pixelfx/core/math.js',
  './vendor/pixelfx/core/painter.js', './vendor/pixelfx/core/particles.js', './vendor/pixelfx/core/poses.js', './vendor/pixelfx/core/rig.js',
  './vendor/pixelfx/core/scene.js', './vendor/pixelfx/core/shapes.js', './vendor/pixelfx/core/sim.js',
  './vendor/pixelfx/fx/impacts/_lib.js', './vendor/pixelfx/fx/impacts/hit-spark.js', './vendor/pixelfx/fx/impacts/blunt-hit.js', './vendor/pixelfx/fx/impacts/crit-hit.js',
  './vendor/pixelfx/fx/status/_lib.js', './vendor/pixelfx/fx/status/stunned.js',
  './vendor/pixelfx/fx/ui/_lib.js', './vendor/pixelfx/fx/ui/confetti.js'];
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
