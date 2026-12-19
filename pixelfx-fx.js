// Dazed stars from pixelfx (https://github.com/patch-gg/pixelfx, commit 5294518, MIT licensed: see
// vendor/pixelfx/LICENSE and NOTICE.md): stars and birds circle the head of a wobbled fighter, or one getting up.
// game.js calls window.PFX.draw() once a frame from drawStage; if this module never loads (an old browser),
// the fight simply has no stars. Add ?fx=off to the address to play without them.
// If you add an effect or a vendor file, also add it to FILES in sw.js so it works offline.
import { createFrame, clearFrame, createFx, composite } from './vendor/pixelfx/core/index.js';
import * as stunned from './vendor/pixelfx/fx/status/stunned.js';

const W = 480, H = 270; // the fight scene buffer in game.js (NW x NH)

if (new URLSearchParams(location.search).get('fx') !== 'off') {
  const frame = createFrame(W, H), img = new ImageData(W, H), lightImg = new ImageData(W, H);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const lcv = document.createElement('canvas'); lcv.width = W; lcv.height = H;
  const lg = lcv.getContext('2d');
  const L32 = new Uint32Array(lightImg.data.buffer);
  const live = [], stars = new Map();
  let last = performance.now();
  const seed = () => (Math.random() * 1e9) | 0;

  /** Called once per frame from drawStage, after the fighters and before the vignette. */
  function draw(ctx, { F1, F2, FT, hitPt }) {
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
  }

  // An effect must never stop a fight: on any error, switch the stars off and let the game carry on.
  window.PFX = {
    draw(...a) { try { draw(...a); } catch (e) { console.warn('pixelfx effects switched off:', e); delete window.PFX; } },
  };
}
