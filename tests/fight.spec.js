// Fights: an exhibition fight starts and runs, and simulated fights stay in the tuned balance range.
const { test, expect } = require('@playwright/test');
const { openGame, enterMenu } = require('./helpers');

test('an exhibition fight starts and punches work', async ({ page }) => {
  const errors = await openGame(page);
  await enterMenu(page);
  await page.locator('.mm3bar').getByText('Exhibition', { exact: true }).click();
  await page.getByRole('button', { name: 'Tale of the tape' }).click();
  await page.getByRole('button', { name: 'Fight!' }).click();
  await page.waitForFunction(() => window.__jb.FT.on && window.__jb.FT.mode === 'fight', null, { timeout: 15_000 });
  await expect(page.locator('#hud')).toBeVisible();
  // Punches only count once the "Fight!" intro is over; under load that takes longer than its usual 1.7 s.
  await page.waitForFunction(() => window.__jb.FT.intro <= 0, null, { timeout: 15_000 });
  if (test.info().project.use.hasTouch) {
    // Phone: tap the on-screen punch buttons, the way players do.
    await expect(page.locator('#tpad [data-p="jab"]')).toBeVisible();
    for (const p of ['jab', 'cross', 'jab', 'cross', 'jab', 'cross']) { await page.locator(`#tpad [data-p="${p}"]`).tap(); await page.waitForTimeout(150); }
  } else {
    for (const k of ['j', 'k', 'l', 'j', 'k', 'i']) { await page.keyboard.press(k); await page.waitForTimeout(120); }
  }
  await page.waitForTimeout(1500);
  const thrown = await page.evaluate(() => window.__jb.FT.st.pt);
  expect(thrown, 'player punches should be counted').toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

// CLAUDE.md: about one knockdown every 5–6 rounds, and roughly 40–55% of fights ending by KO.
// A small sample is noisy, so the bounds here are wide: they catch a broken damage change, not fine tuning.
test('simulated fights stay near the balance targets', async ({ page }) => {
  test.setTimeout(240_000);
  test.skip(test.info().project.name !== 'desktop', 'balance only needs one run');
  await openGame(page);
  const r = await page.evaluate(() => {
    // Sorted by rating: the champions come first in a random order, which used to change the matchups on every run.
    const J = window.__jb, L = J.divList(10).filter(f => !f.me).slice(0, 12).sort((x, y) => y.rating - x.rating);
    const P = []; for (let d = 1; d <= 4; d++) for (let x = 0; x + d < 12; x++) P.push([x, x + d]);  // close matchups
    let ko = 0, kd = 0, rounds = 0, n = 0;
    for (let i = 0; i < 40; i++) {
      const [x, y] = P[(i * 7) % P.length], a = L[x], b = L[y];
      const res = J.botFight(J.oppDef(a), J.oppDef(b), 10, J.oppDef(a).ovr);
      if (!res) continue;
      n++;
      if (/KO/.test(res.method)) ko++;
      kd += (res.kd.p || 0) + (res.kd.o || 0);
      rounds += res.round || 10;
    }
    return { n, koRate: ko / n, roundsPerKd: kd ? rounds / kd : Infinity };
  });
  console.log(`balance: ${r.n} fights, KO rate ${(r.koRate * 100).toFixed(0)}%, a knockdown every ${r.roundsPerKd.toFixed(1)} rounds`);
  expect(r.n).toBe(40);
  expect(r.koRate).toBeGreaterThan(0.15);
  expect(r.koRate).toBeLessThan(0.85);
  expect(r.roundsPerKd).toBeGreaterThan(2);
  expect(r.roundsPerKd).toBeLessThan(15);
});
