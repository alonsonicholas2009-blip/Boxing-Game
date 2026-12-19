// Shared helpers for the Jawbreaker Playwright tests.
const { expect } = require('@playwright/test');

// Settings that keep tests quick and quiet: no tutorial, no install tip, no cutscenes, no sound.
const TEST_SETTINGS = { tutDone: 1, tutAsked: 1, seenHelp: true, cuts: false, sound: false, music: false, fmus: false };

// Console errors that are expected and not the game's fault.
const IGNORED_CONSOLE = [
  /service ?worker/i,
  /fetching the script/i,
  /favicon/i,
];

/**
 * Opens the game with clean storage (seeded once per test, so reloads keep the save).
 * Returns an `errors` array that collects page errors and console errors.
 */
async function openGame(page, { settings = {}, career = null } = {}) {
  const errors = [];
  page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
  page.on('console', m => {
    if (m.type() === 'error' && !IGNORED_CONSOLE.some(r => r.test(m.text()))) errors.push(`console: ${m.text()}`);
  });
  await page.addInitScript(([set, car]) => {
    if (sessionStorage.getItem('__jbSeeded')) return;
    sessionStorage.setItem('__jbSeeded', '1');
    localStorage.clear();
    localStorage.setItem('jb2_settings', JSON.stringify(set));
    localStorage.setItem('jb_install', JSON.stringify({ never: 1 }));
    if (car) localStorage.setItem('jb2_career', JSON.stringify(car));
  }, [{ ...TEST_SETTINGS, ...settings }, career]);
  await page.goto('/');
  await page.waitForFunction(() => window.__jb && window.__jb.A);
  return errors;
}

/** Leaves the boot screen and waits for the main menu. The boot screen only takes a tap once it is "ready". */
async function enterMenu(page) {
  await page.locator('#boot.ready').click();
  await page.waitForFunction(() => { const b = document.getElementById('boot'); return !b || b.classList.contains('out') || getComputedStyle(b).display === 'none'; });
  await expect(page.locator('.mm3')).toBeVisible();
}

/** Starts a new career straight from the game's own create-career action. */
async function createCareer(page, { name = 'Test Boxer', path = 'pro', age = 22 } = {}) {
  await page.evaluate(({ name, path, age }) => {
    const { A, G } = window.__jb;
    A.newCareer();
    Object.assign(G.cr, { name, path, age, step: 4 });
    A.startCareer();
  }, { name, path, age });
  await page.waitForFunction(() => window.__jb.C && window.__jb.G.scr === 'hub');
}

/** Goes to a screen through the game's own navigation. */
async function goTo(page, screen) {
  await page.evaluate(s => window.__jb.A.go(s), screen);
  await page.waitForFunction(s => window.__jb.G.scr === s, screen);
}

/** Rule 1 from CLAUDE.md: the page itself never scrolls. */
async function expectNoPageScroll(page) {
  const m = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight,
    w: window.innerWidth, h: window.innerHeight,
  }));
  expect(m.sw, 'page is wider than the screen').toBeLessThanOrEqual(m.w + 1);
  expect(m.sh, 'page is taller than the screen').toBeLessThanOrEqual(m.h + 1);
}

module.exports = { TEST_SETTINGS, openGame, enterMenu, createCareer, goTo, expectNoPageScroll };
