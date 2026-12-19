// The game loads all its files, boots and shows the main menu without errors.
const { test, expect } = require('@playwright/test');
const { openGame, enterMenu, expectNoPageScroll } = require('./helpers');

test('loads every game file with no errors', async ({ page }) => {
  const errors = await openGame(page);
  const info = await page.evaluate(() => ({
    sheets: [...document.styleSheets].map(s => s.href && new URL(s.href).pathname),
    cssRules: [...document.styleSheets].reduce((n, s) => n + s.cssRules.length, 0),
    salClips: Object.keys(window.SAL_VO || {}).length,
    hook: typeof window.__jb,
  }));
  expect(info.sheets).toContain('/style.css');
  expect(info.cssRules).toBeGreaterThan(1000);
  expect(info.salClips).toBeGreaterThan(0);
  expect(info.hook).toBe('object');
  expect(errors).toEqual([]);
});

test('boot screen leads to the main menu', async ({ page }) => {
  const errors = await openGame(page);
  await expect(page.locator('#boot')).toBeVisible();
  await enterMenu(page);
  await expect(page.locator('.mm3title h1')).toHaveText('JAWBREAKER');
  for (const t of ['Career mode', 'Exhibition', 'Roster editor', 'Hall of Fame', 'Settings']) {
    await expect(page.locator('.mm3bar').getByText(t, { exact: true })).toBeVisible();
  }
  await expectNoPageScroll(page);
  expect(errors).toEqual([]);
});

test('embedded fonts load (no web font links)', async ({ page }) => {
  await openGame(page);
  await enterMenu(page);
  await page.evaluate(() => document.fonts.ready);
  const external = await page.evaluate(() =>
    [...document.querySelectorAll('link[rel=stylesheet]')].map(l => l.href).filter(h => !h.startsWith(location.origin)));
  expect(external, 'fonts must stay embedded for offline play').toEqual([]);
  expect(await page.evaluate(() => document.fonts.check('1em "Bebas Neue"'))).toBe(true);
});
