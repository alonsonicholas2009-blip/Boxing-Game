// The offline copy (sw.js). Service workers only register on https, so this runs sw.js's own code
// in the page with a stand-in for `self`, against the browser's real Cache Storage.
const { test, expect } = require('@playwright/test');

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'one run is enough');
});

async function loadSw(page) {
  await page.goto('/manifest.webmanifest');
  await page.evaluate(async () => {
    const src = await (await fetch('/sw.js', { cache: 'no-store' })).text();
    const H = {};
    new Function('self', src)({ addEventListener: (t, f) => (H[t] = f), skipWaiting: async () => {}, clients: { claim: async () => {} } });
    window.__sw = {
      src,
      run: async (type, extra = {}) => {
        let p, resp;
        H[type]({ ...extra, waitUntil: x => (p = x), respondWith: x => (resp = x) });
        if (p) await p;
        return resp ? await resp : null;
      },
    };
    for (const k of await caches.keys()) await caches.delete(k);
  });
}

test('every file in FILES exists and gets cached on install', async ({ page }) => {
  await loadSw(page);
  const r = await page.evaluate(async () => {
    await __sw.run('install');
    await __sw.run('activate');
    const names = await caches.keys();
    const cached = (await (await caches.open(names[0])).keys()).map(q => new URL(q.url).pathname);
    return { names, cached, version: __sw.src.match(/VERSION = '([^']+)'/)[1] };
  });
  expect(r.names).toEqual([r.version]);
  for (const f of ['/', '/index.html', '/style.css', '/sal-voice.js', '/game.js', '/manifest.webmanifest']) expect(r.cached).toContain(f);
});

test('every script and stylesheet the page loads is in FILES', async ({ page }) => {
  await page.goto('/');
  const used = await page.evaluate(() => [
    ...[...document.scripts].filter(s => s.src).map(s => s.src),
    ...[...document.querySelectorAll('link[rel=stylesheet]')].map(l => l.href),
  ].map(u => './' + new URL(u).pathname.split('/').pop()));
  const src = await (await page.request.get('/sw.js')).text();
  const files = JSON.parse(src.match(/const FILES = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
  for (const u of used) expect(files, `${u} must be cached for offline play`).toContain(u);
});

test('works offline from the cache, and does not cache errors', async ({ page }) => {
  await loadSw(page);
  const r = await page.evaluate(async () => {
    await __sw.run('install');
    const missing = await __sw.run('fetch', { request: new Request('/does-not-exist.js') });
    await new Promise(z => setTimeout(z, 200));
    const real = window.fetch;
    window.fetch = () => Promise.reject(new TypeError('offline'));
    try {
      const game = await __sw.run('fetch', { request: new Request('/game.js') });
      const page = await __sw.run('fetch', { request: new Request('/some-page') });
      const all = await Promise.all((await caches.keys()).map(async k => (await (await caches.open(k)).keys()).map(q => new URL(q.url).pathname)));
      return { missing: missing.status, game: game.status, gameHasCode: (await game.text()).includes('window.__jb'), fallback: (await page.text()).includes('game.js'), cachedMissing: all.flat().includes('/does-not-exist.js') };
    } finally { window.fetch = real; }
  });
  expect(r.missing).toBe(404);
  expect(r.cachedMissing).toBe(false);
  expect(r.game).toBe(200);
  expect(r.gameHasCode).toBe(true);
  expect(r.fallback).toBe(true);
});
