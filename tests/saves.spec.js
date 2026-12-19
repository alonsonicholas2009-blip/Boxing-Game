// CLAUDE.md rule 6: old saves must keep loading.
const { test, expect } = require('@playwright/test');
const { openGame, enterMenu, createCareer, goTo } = require('./helpers');

async function savedCareer(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('jb2_career')));
}

test('a career survives a reload and Continue', async ({ page }) => {
  const errors = await openGame(page);
  await enterMenu(page);
  await createCareer(page, { name: 'Reload Test' });
  await page.evaluate(() => window.__jb.A.go('home'));
  await page.reload();
  await page.waitForFunction(() => window.__jb && window.__jb.A);
  await enterMenu(page);
  await page.locator('.mm3bar').getByText('Continue career').click();
  await page.waitForFunction(() => window.__jb.G.scr === 'hub');
  expect(await page.evaluate(() => window.__jb.C.name)).toBe('Reload Test');
  expect(errors).toEqual([]);
});

test('a save missing optional fields still loads and plays a week', async ({ page }) => {
  // Build a real save, then remove fields that older versions of the game did not write.
  const errors = await openGame(page);
  await enterMenu(page);
  await createCareer(page, { name: 'Old Save' });
  const save = await savedCareer(page);
  for (const k of ['rival', 'booked', 'inbox', 'spons', 'offers', 'scen', 'comebacks']) delete save[k];

  await page.evaluate(s => {
    localStorage.setItem('jb2_career', JSON.stringify(s));
    window.__jb.C = null;
    window.__jb.A.go('home');
  }, save);
  await page.locator('.mm3bar').getByText('Continue career').click();
  await page.waitForFunction(() => window.__jb.G.scr === 'hub');
  for (const s of ['hub', 'offers', 'rank', 'profile']) await goTo(page, s);
  await page.evaluate(() => window.__jb.advance(1));
  await goTo(page, 'hub');
  expect(await page.evaluate(() => window.__jb.C.name)).toBe('Old Save');
  expect(errors).toEqual([]);
});
