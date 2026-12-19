# Tests

Playwright tests that open the real game in Chromium and click through it. They fail on any page error.

## Set up once

Needs Node.js. Then, in the project folder:

```
npm install
npx playwright install chromium
```

## Run

```
npm test
```

Every test runs twice: at the phone size (525 × 295, touch) and at desktop size (1280 × 720). `npm run test:phone` runs only the phone size, and `npm run test:headed` shows the browser while it runs. After a failure, `npx playwright show-report` opens a report with screenshots and a trace.

The tests start their own server (`tests/serve.js`, port 4173), so nothing else needs to be running.

## What's covered

| File | Checks |
|---|---|
| `load.spec.js` | All files load, boot screen → main menu, fonts stay embedded |
| `screens.spec.js` | Menu and career screens open with no errors and no page scrolling; the shop doesn't enter build mode |
| `saves.spec.js` | A career survives reload + Continue; a save missing optional fields still loads and plays a week |
| `menu-strip.spec.js` | The menu name strip picks the right person and stays in its corner on a phone |
| `fight.spec.js` | An exhibition fight starts and punches land; 40 simulated fights stay near the balance targets |
| `sw.spec.js` | The offline copy: every file the game loads (including ones pulled in by `import`) is in `FILES`, install caches them, offline works, errors aren't cached |
| `effects.spec.js` | The pixelfx dazed stars appear over a wobbled fighter (and not otherwise); `?fx=off` works; an effect error switches them off without breaking the fight |

Tests start with clean storage and these settings: no tutorial, no install tip, no cutscenes, no sound (see `TEST_SETTINGS` in `helpers.js`). `window.__jb` (the test hook at the end of `game.js`) is how they reach the game's state.
