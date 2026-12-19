// Checks for the review fixes: readable roster, stoppage times, judges, names, milestones.
const { test, expect } = require('@playwright/test');
const { openGame, enterMenu, createCareer, goTo } = require('./helpers');

test('roster names are readable and nothing is cut off', async ({ page }) => {
  const errors = await openGame(page);
  await enterMenu(page);
  await goTo(page, 'roster');
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => {
    const v = document.getElementById('view'), name = document.querySelector('.rrow b');
    const scale = innerWidth / 1280;  // everything scales with the frame; compare against desktop size
    const cut = [...document.querySelectorAll('.redit button, .redit input, .rlist .rrow')].filter(e => { const b = e.getBoundingClientRect(); return b.height > 0 && b.bottom > innerHeight + 1; }).length;
    return { px: parseFloat(getComputedStyle(name).fontSize) / scale, fs: +(v.style.getPropertyValue('--fs') || 1), cut };
  });
  expect(r.px, 'roster names at desktop-equivalent size').toBeGreaterThan(14);
  expect(r.fs, 'the roster should not need shrinking').toBeGreaterThanOrEqual(0.9);
  expect(r.cut, 'controls below the bottom edge').toBe(0);
  await page.evaluate(() => window.__jb.A.rtab('look'));
  await expect(page.locator('.rpairs')).toBeVisible();
  expect(errors).toEqual([]);
});

test('a stoppage records the time elapsed in the round', async ({ page }) => {
  const errors = await openGame(page);
  await enterMenu(page);
  await page.locator('.mm3bar').getByText('Exhibition', { exact: true }).click();
  await page.getByRole('button', { name: 'Tale of the tape' }).click();
  await page.getByRole('button', { name: 'Fight!' }).click();
  await page.waitForFunction(() => window.__jb.FT.on && window.__jb.FT.mode === 'fight', null, { timeout: 15_000 });
  const t = await page.evaluate(async () => {
    const J = window.__jb; J.FT.clock = 150;  // 30 seconds into the round
    J.F2.kdR = 2;
    for (let i = 0; i < 40 && !J.FT.res; i++) { if (J.F2.state !== 'down') J.kdTest(); await new Promise(r => setTimeout(r, 250)); J.FT.clock = Math.max(J.FT.clock, 150); }
    return J.FT.res && { time: J.FT.res.time, judges: J.FT.jn };
  });
  expect(t.time).toBe('0:30');
  // three separate judges on the panel (pickJudges also makes their scoring styles differ)
  expect(new Set(t.judges).size).toBe(3);
  expect(errors).toEqual([]);
});

test('no division repeats a surname, and the record shows milestones', async ({ page }) => {
  const errors = await openGame(page);
  await enterMenu(page);
  await createCareer(page);
  const r = await page.evaluate(() => {
    // division fighters only (extra opponents the game adds later, like 'j0', are not part of the cap)
    const J = window.__jb, D = J.C.world.divs, names = Object.values(D).flatMap(d => d.ids).map(id => J.C.world.f[id].name);
    let dupDiv = 0;
    for (const di of Object.keys(D)) { const ln = D[di].ids.map(id => J.C.world.f[id].name.split(' ').slice(1).join(' ')); if (new Set(ln).size !== ln.length) dupDiv++; }
    const counts = {}; for (const n of names) { const l = n.split(' ').slice(1).join(' '); counts[l] = (counts[l] || 0) + 1; }
    return { dupDiv, max: Math.max(...Object.values(counts)) };
  });
  expect(r.dupDiv, 'divisions with a repeated surname').toBe(0);
  expect(r.max, 'most uses of one surname across the world').toBeLessThanOrEqual(5);
  await goTo(page, 'history');
  await expect(page.locator('.mstones')).toBeVisible();
  expect(errors).toEqual([]);
});

test('over the weight limit: signing a fight prompts a cut, and Training has the weight controls', async ({ page }) => {
  const errors = await openGame(page);
  await enterMenu(page);
  await createCareer(page);
  await page.evaluate(() => { const J = window.__jb; J.C.weight += 6; J.A.offer(0); });
  await page.evaluate(() => window.__jb.A.book());
  await expect(page.locator('#wask .wask')).toBeVisible();
  expect(await page.evaluate(() => !!window.__jb.C.booked), 'not booked until the player chooses').toBe(false);
  // "Cut weight in Training" lands on Training with the weight panel; cutting gets you on weight
  await page.locator('#wask [data-a="wGo"]').click();
  await expect(page.locator('#wask')).toHaveCount(0);
  await expect(page.locator('.wpnl')).toBeVisible();
  for (let i = 0; i < 2; i++) await page.locator('.wpnl [data-a="weight"][data-v="-3"]').click();
  expect(await page.evaluate(() => { const J = window.__jb; return J.C.weight; })).toBeLessThanOrEqual(147);
  // "Sign anyway" books the fight even while over
  await page.evaluate(() => { const J = window.__jb; J.C.weight += 6; J.A.offer(0); J.A.book(); });
  await page.locator('#wask [data-a="wSkip"]').click();
  expect(await page.evaluate(() => !!window.__jb.C.booked)).toBe(true);
  expect(errors).toEqual([]);
});

test('the roster and the rankings show every fighter in the division', async ({ page }) => {
  const errors = await openGame(page);
  await enterMenu(page);
  await createCareer(page);
  const shown = async (list, rowSel) => page.evaluate(([list, rowSel]) => {
    const box = document.querySelector(list).getBoundingClientRect(), rows = [...document.querySelectorAll(rowSel)];
    const vis = rows.filter(r => { const b = r.getBoundingClientRect(); return b.width > 0 && b.bottom <= Math.min(box.bottom, innerHeight) + 1 && b.right <= box.right + 1; });
    return { rows: rows.length, vis: vis.length };
  }, [list, rowSel]);
  const n = await page.evaluate(() => window.__jb.divList(window.__jb.C.div).length);
  await goTo(page, 'rank');
  const rk = await shown('.rk2', '.rk2 tbody tr');
  expect(rk.rows, 'rankings list every fighter').toBe(n);
  expect(rk.vis, 'rankings rows on screen').toBe(n);
  await page.evaluate(() => window.__jb.A.roster());
  const ro = await shown('.rlist', '.rrow');
  expect(ro.vis, 'roster rows on screen').toBe(ro.rows);
  expect(errors).toEqual([]);
});

test('the roster editor can vacate a belt, and a career fills it with a fight', async ({ page }) => {
  const errors = await openGame(page);
  await enterMenu(page);
  await createCareer(page);
  await page.evaluate(() => window.__jb.A.roster());
  const D = () => page.evaluate(() => { const { C } = window.__jb; return C.world.divs[C.div].belts.slice(); });
  const before = await D();
  const holder = before.find(h => h && h !== 'YOU');
  const i = before.indexOf(holder);
  await page.locator(`.rrow[data-v="${holder}"]`).click();
  await page.locator(`[data-a="rbelt"][data-v="${i}"]`).click();
  expect((await D())[i], 'the belt is vacant').toBeNull();
  await expect(page.locator(`[data-a="rbelt"][data-v="${i}"]`)).toHaveClass(/vac/);
  await expect(page.locator('.rlist .note')).toContainText('Vacant');
  // the vacancy is kept in the saved roster
  expect(await page.evaluate(() => { const T = JSON.parse(localStorage.getItem('jb2_roster')); return T[window.__jb.C.div][0].vac; })).toContain(i);
  // a few weeks on, the top contenders have fought for it
  const filled = await page.evaluate((i) => { const { C, A } = window.__jb; A.rback(); for (let w = 0; w < 10; w++) { C.booked = null; window.__jb.advance(1); } return C.world.divs[C.div].belts[i]; }, i);
  expect(filled, 'someone won the vacant belt').toBeTruthy();
  expect(errors).toEqual([]);
});
