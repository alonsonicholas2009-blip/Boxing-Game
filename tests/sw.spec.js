// The offline copy (sw.js). Service workers only register on https, so this runs sw.js's own code
// in the page with a stand-in for `self`, against the browser's real Cache Storage.
const { test, expect } = require('@playwright/test');

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'one run is enough');
});

test('GitHub Pages will serve files whose names start with _', async () => {
  // Pages runs Jekyll unless .nojekyll exists, and Jekyll drops files like vendor/pixelfx/fx/impacts/_lib.js.
  const fs = require('fs'), path = require('path');
  expect(fs.existsSync(path.join(__dirname, '..', '.nojekyll')), '.nojekyll must stay at the repo root').toBe(true);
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
    await __sw.run('install');  // addAll fails if any file in FILES is missing
    await __sw.run('activate');
    const names = await caches.keys();
    const cached = (await (await caches.open(names[0])).keys()).map(q => new URL(q.url).pathname);
    return { names, cached, version: __sw.src.match(/VERSION = '([^']+)'/)[1] };
  });
  expect(r.names).toEqual([r.version]);
  for (const f of ['/', '/index.html', '/style.css', '/sal-voice.js', '/game.js', '/manifest.webmanifest']) expect(r.cached).toContain(f);
});

test('every file the game loads is in FILES', async ({ page }) => {
  // Watch the network, so files pulled in by `import` (the pixelfx effects) are checked too.
  const used = new Set(), pending = new Set();
  page.on('request', r => {
    const u = new URL(r.url());
    if (u.origin === new URL(page.url() || 'http://localhost').origin || u.hostname === 'localhost') {
      if (/\.(js|css|png|webmanifest)$/.test(u.pathname) && u.pathname !== '/sw.js') { used.add('.' + u.pathname); pending.add(r); }
    }
  });
  const done = r => pending.delete(r);
  page.on('requestfinished', done);
  page.on('requestfailed', done);
  await page.goto('/');
  await page.waitForFunction(() => window.__jb && window.PFX);
  // Wait until every game file requested so far has finished, then a short pause for any late import.
  // (Not 'networkidle': it needs the whole page quiet and timed out when all the tests run together.)
  await expect.poll(() => pending.size, { timeout: 20_000 }).toBe(0);
  await page.waitForTimeout(300);
  await expect.poll(() => pending.size, { timeout: 20_000 }).toBe(0);
  const src = await (await page.request.get('/sw.js')).text();
  const files = src.match(/const FILES = \[([^\]]*)\]/)[1].match(/'[^']+'/g).map(s => s.slice(1, -1));
  expect(used.size).toBeGreaterThan(5);
  for (const u of used) expect(files, `${u} must be in FILES in sw.js for offline play`).toContain(u);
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
