# Jawbreaker Boxing: notes for Claude Code

A retro pixel-art boxing career game (in the spirit of games like Prizefighters). You create a boxer, train in a gym you build up, fight amateur tournaments, turn pro, and chase world titles across 17 divisions. It runs entirely in the browser and is played mostly on a phone held sideways.

Live site: https://alonsonicholas2009-blip.github.io/Boxing-Game/

## How the project is put together

- **The game is four files, loaded in this order:**
  - `index.html`: the page itself (meta tags, HTML structure, service-worker registration). About 5 KB.
  - `style.css`: all the CSS, including the embedded base64 fonts. About 270 KB.
  - `sal-voice.js`: Coach Sal's recorded voice clips (`window.SAL_VO`), one long line of base64. About 1.5 MB. You rarely need to open it.
  - `game.js`: all the game code, about 4,200 lines. It includes the title art.
  - These are ordinary (non-module) scripts, so the top-level names in `game.js` are globals, just as they were when the code was inline.
- **The dazed stars come from pixelfx** (MIT, https://github.com/patch-gg/pixelfx). `pixelfx-fx.js` is a small module that loads the library's `core` and its `stunned` effect from `vendor/pixelfx/` and sets `window.PFX`. `game.js` calls `PFX.draw` once a frame in `drawStage`; without `window.PFX` (old browser, an error, or `?fx=off` in the address) there are simply no stars. Keep `vendor/pixelfx/LICENSE` and `NOTICE.md` with the files.
  - pixelfx's punch impacts and win confetti were tried (Dec 2026) and the owner preferred the game's own punch spark, knockdown and win effects. Only the stars were kept.
  - To add an effect: copy its file and its category's `_lib.js` into `vendor/pixelfx/fx/<category>/`, import it in `pixelfx-fx.js`, and add both files to `FILES` in `sw.js`. The tests fail if a loaded file is missing from `FILES`. `.nojekyll` must stay at the repo root, or GitHub Pages won't serve the `_lib.js` files.
- **No build step and no dependencies.** GitHub Pages serves the `main` branch root as-is, so pushing to `main` publishes.
- **The site is a PWA:** `manifest.webmanifest`, the icons and `sw.js`. People can install it to their home screen, and `sw.js` keeps an offline copy.
  - **Every time you ship a change, bump `VERSION` in `sw.js`** (for example `jawbreaker-v33` → `jawbreaker-v34`), or installed copies on phones can keep showing the old game.
  - If you split the game into more files, add them to the `FILES` list in `sw.js`.
- The `<head>` of `index.html` carries the site meta tags, the manifest link and the service-worker registration. Keep them.

### Run it locally
```
npm run serve
```
Then open http://localhost:4173. (Any static server works, for example `python3 -m http.server 8000`.) The service worker only registers on https, so local testing always loads fresh code.

To check the phone view, use the browser's device toolbar in **landscape, about 525 × 295** (the player's real screen), and also a desktop size like 1280 × 720. Everything is laid out in `em` units that scale with the frame, so the game should look the same at any 16:9 size.

## Rules the owner cares about (follow these)

1. **No scrolling and no pagination.** Every screen and overlay must fit on one page, and overlays must not be too big on a phone. If something doesn't fit, make it more compact rather than adding a scrollbar.
2. **Phone first.** Test at about 525 × 295 landscape. Small text overlapping other text is the most common complaint.
3. **Original art only.** Don't copy copyrighted images or game assets. Don't use real boxers or real people's likenesses (for example, no real BoxRec fighters), and don't imitate a real actor's voice.
4. **Pixel art should look like pixel art.** The gym and fighters are low-res pixel art. Smooth, high-res UI styles were tried and felt out of place next to it.
5. **Mockups are not releases.** When asked for design ideas or mockups, show images and don't push to `main` until the owner picks one.
6. **Old saves must keep loading.** Players have careers saved in `localStorage`. When adding fields, give them defaults when a save is loaded; never assume a new field exists.

## Where things are in `game.js`

Search for the name. Everything below is in `game.js` except the first row.

| Area | What to search for |
|---|---|
| Coach Sal's voice clips (big base64 block) | `window.SAL_VO`, in `sal-voice.js` |
| Save and load helpers, keys `jb2_career`, `jb2_settings` | `const load=`, `const saveC=`, `const SET=` |
| Divisions, default looks | `const DIVS`, `const HERO`, `const COACH=` |
| Overall cap by age and experience | `const AGECAP`, `function capFix` |
| Fight XP and progression | `function fightXP`, `function applyTraining` |
| Fighter drawing (front view, in-fight) | `function drawFrontFig`, `function figW` |
| Fight AI styles and difficulty | `const AISTY`, `function aiParams` |
| Punches, damage, knockdowns | `function tryHit`, `function knockdown` |
| Judges and round scoring (10-point must) | `const JUDGES`, `function scoreRound`, `function judges` |
| Fight-night side goals | `const STK` |
| Fight loop | `function upFight` |
| Between-rounds screen and corner | `function showBetween`, `function cornerUI` |
| Simulated computer-vs-computer fights | `function botFight` |
| Boot / title screen | `function drawBoot` |
| All button actions (`data-a="..."` → `A.name`) | `const A={` |
| Cutscenes (walkout, weigh-in, locker room, loss, birthday...) | `function playCS`, `function postCS` |
| Screens (one function per screen) | `SCR.home`, `SCR.hub`, `SCR.shop`, ... after `const SCR={}` |
| Render loop | `function render(` |
| Main menu ("Main Event" broadcast with a pixel ring) | `function mmScreen`, `function mevDraw` |
| Older side-view menu fight (currently unused) | `function rsDraw` |
| Gym shop items and thumbnails | `const GITEMS`, `function itemThumb` |
| Gym backgrounds | `const BGF` |
| Coach Sal tutorial | `const TS=`, `function tutTick`, `const SAL_LOOK` |
| Test hook | `window.__jb=` (last lines) |

### How the UI works
- Each screen is a function in `SCR` that returns an HTML string. `render()` puts it in `#view`.
- Buttons use `data-a="action"` (plus an optional `data-v="value"`), and one click handler calls `A[action](value)`.
- Pixel scenes (gym, fights, cutscenes) are drawn on canvases. Pixel text uses `ptext()`. Call `setView(g,1,0,0)` on a canvas context before using `ptext` on it.

### Test hook
`window.__jb` exposes internals for testing, for example `G` (UI state), `C` (current career), `SET`, `A`, `FT` / `F1` / `F2` (live fight), `botFight`, `playCS`, `MEV`, `RS`. In the browser console you can, for example, set `__jb.C.money=50000` and then call `__jb.A.go('hub')`.

Playwright tests live in `tests/` (see `tests/README.md`). Run `npm test` after a change; it starts its own server and runs every test at phone and desktop size. `package.json` and `node_modules` exist only for the tests: the game itself still has no build step or dependencies.

## Things that are easy to break

- **Coach Sal's voice:** clips in `SAL_VO` are looked up by a hash of the exact line text (`salHash`). If you change the wording of a tutorial line, its recorded clip won't match, and the game falls back to a synthetic voice. Keep the text identical, or record a new clip.
- **iPhone audio:** it needs the unlock code that's already there (audio session, a silent loop, resuming on tap). Test sound on an iPhone after audio changes.
- **Fight balance** has been tuned by simulating many `botFight` matches. Current targets: about one knockdown every 5–6 rounds, and roughly 40–55% of fights ending by KO. Jabs and blocked punches can't knock anyone down. A fighter who gets up comes back with low stamina while the other one recovers. Re-check these numbers after changing damage.
  - The knobs are `const BAL` in `game.js`: `hpk` (share of damage that comes off health, 0.74), `sw` (how fast cuts and swelling build, 0.82; this drives doctor stoppages) and `stay` (extra chance to stay up at zero health, 0). They're on `__jb.BAL` for simulations.
  - To measure, run `botFight` on close matchups (the division's top 12 sorted by rating, each against those 1–4 places away), a few hundred fights, in one synchronous loop. Two traps found in Dec 2026: champions are listed in a random order, so pairing by list position changes the matchups on every page load; and pausing between fights lets the main menu's animation touch the shared fight state, which skews results.
- **Shop:** opening the gym shop must not put the gym into edit/build mode unless the player bought something.
- **Fonts and title art are embedded as base64** so the game works offline. Don't swap them for links to Google Fonts or other websites.

## Ideas the owner has liked / might want next
- (Done: the main menu's top-left name strip, `function mmFeature`, shows the next opponent, rival or division champion.)
