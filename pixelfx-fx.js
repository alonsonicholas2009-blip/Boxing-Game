// Fight effects from pixelfx (https://github.com/patch-gg/pixelfx, commit 5294518, MIT licensed: see
// vendor/pixelfx/LICENSE and NOTICE.md). Landed punches, stars over a dazed fighter, and confetti when the player wins.
// game.js calls window.PFX.hit() and window.PFX.draw(); if this module never loads (an old browser), the game
// keeps its own simple spark. Add ?fx=off to the address to play without these effects.
// If you add an effect or a vendor file, also add it to FILES in sw.js so it works offline.
import { createFrame, clearFrame, createFx, composite } from './vendor/pixelfx/core/index.js';
import * as hitSpark from './vendor/pixelfx/fx/impacts/hit-spark.js';
import * as bluntHit from './vendor/pixelfx/fx/impacts/blunt-hit.js';
import * as critHit from './vendor/pixelfx/fx/impacts/crit-hit.js';
import * as stunned from './vendor/pixelfx/fx/status/stunned.js';
import * as confetti from './vendor/pixelfx/fx/ui/confetti.js';

const W = 480, H = 270; // the fight's scene buffer (NW x NH in game.js)

if (new URLSearchParams(location.search).get('fx') !== 'off') {
  const frame = createFrame(W, H), img = new ImageData(W, H), lightImg = new ImageData(W, H);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const lcv = document.createElement('canvas'); lcv.width = W; lcv.height = H;
  const lg = lcv.getContext('2d');
  const L32 = new Uint32Array(lightImg.data.buffer);
  const live = [], stars = new Map();
  let last = performance.now(), confettiFor = null;
  const seed = () => (Math.random() * 1e9) | 0;

  const impl = {
    /** A landed punch at scene point (x, y) on a fighter standing at floorY. Returns true so the game skips its old spark. */
    hit(x, y, dir, kind, floorY = y + 20) {
      const mod = kind === 'power' || kind === 'kd' ? critHit : kind === 'body' ? bluntHit : hitSpark;
      // The impacts sit on the floor and burst `height` above it, so debris falls to the canvas under the fighter.
      // Effects face right; mirror them when the puncher faces left. Jabs get a lighter glow.
      live.push(createFx(mod, { x, y: floorY, height: Math.max(4, floorY - y), flip: dir < 0, seed: seed(), light: kind === 'jab' ? 0.6 : 1 }));
      // simulated fights (botFight) land punches without drawing; keep only the newest few
      if (live.length > 10) live.splice(0, live.length - 10);
      return true;
    },
    /** Called once per frame from drawStage, after the fighters and before the vignette. */
    draw(ctx, { F1, F2, FT, hitPt, floorPt }) {
      const now = performance.now(), dt = FT.paused ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      // seeing stars over a wobbled fighter, or one getting up from a knockdown
      for (const e of [F1, F2]) {
        if (!e) continue;
        const dazed = (e.state === 'hurt' && e.hp < 42) || e.state === 'getup';
        let s = stars.get(e);
        if (dazed) {
          const h = hitPt(e, false);
          if (!s || s.done()) { s = createFx(stunned, { x: h.x, y: h.y - 14, seed: seed(), actor: { y: 0, w: 30 } }); stars.set(e, s); live.push(s); }
          s.options.x = h.x; s.options.y = h.y - 14;
        } else if (s) { s.stop(); stars.delete(e); }
      }
      // confetti when the player wins
      if (FT.ending && FT.ending.win && FT.mode === 'fight') {
        // the poppers bang either side of the winner and the paper settles round his feet
        if (confettiFor !== FT.ending && F1) { confettiFor = FT.ending; const f = floorPt(F1); live.push(createFx(confetti, { x: f.x, y: f.y - 6, seed: seed() })); }
      } else if (!FT.ending) confettiFor = null;

      for (let i = live.length - 1; i >= 0; i--) if (live[i].done()) live.splice(i, 1);
      if (!live.length) return;
      clearFrame(frame);
      for (const fx of live) { fx.update(dt); fx.draw(frame); }
      // solid pixels are painted over the scene; glow is added on top of it, as pixelfx means it to be
      composite(frame, img.data, null, 0);
      g.putImageData(img, 0, 0);
      ctx.drawImage(cv, 0, 0);
      const Lb = frame.light;
      for (let i = 0; i < Lb.length; i++) L32[i] = Lb[i] & 0xffffff ? (Lb[i] | 0xff000000) : 0;
      lg.putImageData(lightImg, 0, 0);
      const op = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'lighter';
      try { ctx.drawImage(lcv, 0, 0); } finally { ctx.globalCompositeOperation = op; }
    },
  };

  // An effect must never stop a fight: on any error, switch the effects off and let the game carry on with its own spark.
  const off = (e) => { console.warn('pixelfx effects switched off:', e); delete window.PFX; };
  window.PFX = {
    hit(...a) { try { return impl.hit(...a); } catch (e) { off(e); return false; } },
    draw(...a) { try { impl.draw(...a); } catch (e) { off(e); } },
  };
}
