// Every main screen of a career opens without errors and without making the page scroll.
const { test, expect } = require('@playwright/test');
const { openGame, enterMenu, createCareer, goTo, expectNoPageScroll } = require('./helpers');

// Screens that can be opened at any time during a pro career.
// (Not here: 'promo', 'post', 'prefight', 'mini', 'legacy', 'retire' need an offer, a fight or a finished career first.)
const CAREER_SCREENS = ['hub', 'train', 'shop', 'offers', 'rank', 'world', 'p4p', 'division', 'profile', 'history', 'team', 'empire', 'trophy'];
// Screens reachable from the main menu without a career.
const MENU_SCREENS = ['ex', 'roster', 'hof', 'settings'];

test('main-menu screens open cleanly', async ({ page }) => {
  const errors = await openGame(page);
  await enterMenu(page);
  for (const s of MENU_SCREENS) {
    await goTo(page, s);
    await expect(page.locator('#view'), `screen "${s}" is empty`).not.toBeEmpty();
    await expectNoPageScroll(page);
  }
  expect(errors).toEqual([]);
});

test('career screens open cleanly', async ({ page }) => {
  const errors = await openGame(page);
  await enterMenu(page);
  await createCareer(page);
  for (const s of CAREER_SCREENS) {
    await goTo(page, s);
    await expect(page.locator('#view'), `screen "${s}" is empty`).not.toBeEmpty();
    await expectNoPageScroll(page);
  }
  expect(errors, 'errors while visiting career screens').toEqual([]);
});

test('amateur career starts and opens the hub', async ({ page }) => {
  const errors = await openGame(page);
  await enterMenu(page);
  await createCareer(page, { path: 'am', age: 17 });
  expect(await page.evaluate(() => window.__jb.C.phase)).toBe('am');
  await expectNoPageScroll(page);
  expect(errors).toEqual([]);
});

test('shop opens without entering build mode', async ({ page }) => {
  // CLAUDE.md: opening the gym shop must not put the gym into edit/build mode unless the player bought something.
  const errors = await openGame(page);
  await enterMenu(page);
  await createCareer(page);
  await goTo(page, 'shop');
  await goTo(page, 'hub');
  await expect(page.locator('.gscr.build')).toHaveCount(0);
  expect(errors).toEqual([]);
});
