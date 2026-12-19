// Fight effects (pixelfx-fx.js): they load, they draw during a fight, and the game is fine without them.
const { test, expect } = require('@playwright/test');
const { openGame, enterMenu } = require('./helpers');

async function startExhibition(page) {
  await enterMenu(page);
  await page.locator('.mm3bar').getByText('Exhibition', { exact: true }).click();
  await page.getByRole('button', { name: 'Tale of the tape' }).click();
  await page.getByRole('button', { name: 'Fight!' }).click();
  await page.waitForFunction(() => window.__jb.FT.on && window.__jb.FT.mode === 'fight' && window.__jb.F1, null, { timeout: 15_000 });
}

test('effects load and draw every kind of hit, stars and confetti without errors', async ({ page }) => {
  test.setTimeout(90_000);
  const errors = await openGame(page);
  await page.waitForFunction(() => !!window.PFX, null, { timeout: 10_000 });
  await startExhibition(page);
  // Count how many pixels each draw call adds to the fight's scene.
  const drawn = await page.evaluate(async () => {
    const J = window.__jb, wait = ms => new Promise(r => setTimeout(r, ms));
    let touched = 0;
    const d = PFX.draw;
    PFX.draw = (ctx, o) => { const before = ctx.getImageData(0, 0, 480, 270).data; d(ctx, o); const after = ctx.getImageData(0, 0, 480, 270).data; for (let i = 0; i < after.length; i += 16) if (after[i] !== before[i]) touched++; };
    for (const k of ['jab', 'big', 'body', 'power', 'kd']) PFX.hit(240, 140, k === 'body' ? -1 : 1, k, 220);
    J.F2.state = 'hurt'; J.F2.hurtT = 300; J.F2.imm = 300; J.F2.hp = 30;  // dazed: stars
    await wait(400);
    const hits = touched;
    J.F2.state = 'idle'; J.F2.hp = 100;
    // a real win: knock him down until it's over, then watch for confetti
    for (let i = 0; i < 60 && !J.FT.ending; i++) { if (J.F2.state !== 'down') J.kdTest(); await wait(300); }
    touched = 0;
    await wait(500);
    return { hits, confetti: touched, won: !!(J.FT.ending && J.FT.ending.win) };
  });
  expect(drawn.won, 'the scripted knockdowns should end the fight').toBe(true);
  expect(drawn.hits, 'hit effects and stars should change the picture').toBeGreaterThan(50);
  expect(drawn.confetti, 'confetti should change the picture').toBeGreaterThan(20);
  expect(errors).toEqual([]);
});

test('?fx=off plays the game with its own sparks', async ({ page }) => {
  const errors = await openGame(page);
  await page.goto('/?fx=off');
  await page.waitForFunction(() => window.__jb && window.__jb.A);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => typeof window.PFX)).toBe('undefined');
  await startExhibition(page);
  await page.waitForTimeout(1000);
  expect(errors).toEqual([]);
});

test('an error inside an effect switches the effects off instead of breaking the fight', async ({ page }) => {
  const errors = await openGame(page);
  await page.waitForFunction(() => !!window.PFX, null, { timeout: 10_000 });
  await startExhibition(page);
  const r = await page.evaluate(async () => {
    const J = window.__jb;
    const ok = PFX.hit(NaN, NaN, 1, 'power', { not: 'a number' });   // nonsense input
    PFX.draw(null, {});                                              // and a broken draw call
    await new Promise(z => setTimeout(z, 300));
    return { pfx: typeof window.PFX, fightOn: J.FT.on, ok };
  });
  expect(r.pfx).toBe('undefined');
  expect(r.fightOn).toBe(true);
  // the warning is expected; nothing else may go wrong
  expect(errors.filter(e => !/pixelfx effects switched off/.test(e))).toEqual([]);
});
