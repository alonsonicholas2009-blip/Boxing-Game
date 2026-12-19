// Dazed stars (pixelfx-fx.js): they load, they draw over a wobbled fighter, and the game is fine without them.
const { test, expect } = require('@playwright/test');
const { openGame, enterMenu } = require('./helpers');

async function startExhibition(page) {
  await enterMenu(page);
  await page.locator('.mm3bar').getByText('Exhibition', { exact: true }).click();
  await page.getByRole('button', { name: 'Tale of the tape' }).click();
  await page.getByRole('button', { name: 'Fight!' }).click();
  await page.waitForFunction(() => window.__jb.FT.on && window.__jb.FT.mode === 'fight' && window.__jb.F1, null, { timeout: 15_000 });
}

test('stars circle a wobbled fighter, and only then', async ({ page }) => {
  const errors = await openGame(page);
  await page.waitForFunction(() => !!window.PFX, null, { timeout: 10_000 });
  await startExhibition(page);
  // Count how many pixels the stars add to the fight's scene, before and while the opponent is dazed.
  const drawn = await page.evaluate(async () => {
    const J = window.__jb, wait = ms => new Promise(r => setTimeout(r, ms));
    let touched = 0;
    const d = PFX.draw;
    PFX.draw = (ctx, o) => { const before = ctx.getImageData(0, 0, 480, 270).data; d(ctx, o); const after = ctx.getImageData(0, 0, 480, 270).data; for (let i = 0; i < after.length; i += 16) if (after[i] !== before[i]) touched++; };
    J.F1.ai = null; J.F2.ai = null;  // nobody throws a punch, so nobody gets wobbled by accident
    await wait(300);
    const calm = touched; touched = 0;
    J.F2.state = 'hurt'; J.F2.hurtT = 300; J.F2.imm = 300; J.F2.hp = 30;
    await wait(400);
    return { calm, dazed: touched };
  });
  expect(drawn.calm, 'no stars while nobody is hurt').toBe(0);
  expect(drawn.dazed, 'stars should appear over a dazed fighter').toBeGreaterThan(20);
  expect(errors).toEqual([]);
});

test('?fx=off plays the game without the stars', async ({ page }) => {
  const errors = await openGame(page);
  await page.goto('/?fx=off');
  await page.waitForFunction(() => window.__jb && window.__jb.A);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => typeof window.PFX)).toBe('undefined');
  await startExhibition(page);
  await page.waitForTimeout(1000);
  expect(errors).toEqual([]);
});

test('an error inside the effect switches it off instead of breaking the fight', async ({ page }) => {
  const errors = await openGame(page);
  await page.waitForFunction(() => !!window.PFX, null, { timeout: 10_000 });
  await startExhibition(page);
  const r = await page.evaluate(async () => {
    const J = window.__jb;
    PFX.draw(null, {});  // a broken draw call
    await new Promise(z => setTimeout(z, 300));
    return { pfx: typeof window.PFX, fightOn: J.FT.on };
  });
  expect(r.pfx).toBe('undefined');
  expect(r.fightOn).toBe(true);
  expect(errors.filter(e => !/pixelfx effects switched off/.test(e))).toEqual([]);
});
