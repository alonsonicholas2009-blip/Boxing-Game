// The main-menu name strip (mmFeature): who it shows, and that it fits on a phone.
const { test, expect } = require('@playwright/test');
const { openGame, enterMenu, createCareer } = require('./helpers');

/** Rewrites the saved career, returns to the menu and reads the strip. */
async function stripFor(page, mutate) {
  return page.evaluate(src => {
    const J = window.__jb;
    const s = JSON.parse(localStorage.getItem('jb2_career'));
    if (src) (0, eval)(`(${src})`)(s);
    localStorage.setItem('jb2_career', JSON.stringify(s));
    J.A.go('home');
    const e = document.querySelector('.mm3chy');
    return e ? [...e.children].map(x => x.textContent) : null;
  }, mutate ? mutate.toString() : null);
}

test('no career: shows a champion from the default roster', async ({ page }) => {
  await openGame(page);
  await enterMenu(page);
  const strip = page.locator('.mm3chy');
  await expect(strip).toBeVisible();
  await expect(strip.locator('small')).toContainText(/champion/i);
  await expect(strip.locator('b')).not.toBeEmpty();
});

test('career: next fight, then rival, then champion, then top contender', async ({ page }) => {
  const errors = await openGame(page);
  await enterMenu(page);
  await createCareer(page);
  await page.evaluate(() => window.__jb.A.go('home'));

  const champ = await stripFor(page, null);
  expect(champ[0]).toMatch(/champion$/i);

  const rival = await stripFor(page, s => { const D = s.world.divs[s.div]; s.rival = D.ids.find(i => i !== D.champ); });
  expect(rival[0]).toBe('Your rival');

  const next = await stripFor(page, s => { const D = s.world.divs[s.div]; s.booked = { week: s.week + 2, o: { id: D.ids[5], kind: 'even' } }; });
  expect(next[0]).toBe('Next fight');
  expect(next[2]).toContain('in 2 weeks');

  const am = await stripFor(page, s => { s.booked = { week: s.week, o: { kind: 'am', f: { name: 'Am Opponent' }, label: 'City Open · Final' } }; });
  expect(am).toEqual(['Next fight', 'Am Opponent', 'City Open · Final']);

  const contender = await stripFor(page, s => { delete s.booked; delete s.rival; const D = s.world.divs[s.div]; D.champ = 'YOU'; D.belts = ['YOU', 'YOU', 'YOU', 'YOU']; });
  expect(contender[0]).toBe('Top contender');

  const noWorld = await stripFor(page, s => { delete s.world; });
  expect(noWorld[0]).toMatch(/champion$/i);

  expect(errors).toEqual([]);
});

test('a very long name stays inside the strip and clear of the title', async ({ page }) => {
  await openGame(page);
  await enterMenu(page);
  await createCareer(page);
  await page.evaluate(() => window.__jb.A.go('home'));
  await stripFor(page, s => { const D = s.world.divs[s.div]; const id = D.ids[3]; s.rival = id; s.world.f[id].name = 'Maximiliano Wolfenbarger-Castellanos'; });
  const box = await page.locator('.mm3chy').boundingBox();
  const vp = page.viewportSize();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width, 'strip should stay in the left quarter').toBeLessThanOrEqual(vp.width * 0.26);
  const clipped = await page.locator('.mm3chy b').evaluate(e => e.scrollWidth > e.clientWidth);
  expect(clipped, 'long names are cut with an ellipsis, not allowed to spill').toBe(true);
});
