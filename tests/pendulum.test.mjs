// A foot on its rope is a pendulum, and a pendulum keeps time by its length alone.
import test from 'node:test';
import assert from 'node:assert/strict';
import { world, run } from './world.mjs';
const near = (a, b, tolerance, what) => assert.ok(Math.abs(a - b) <= tolerance, `${what}: ${a.toFixed(3)}, expected ${b.toFixed(3)} give or take ${tolerance}`);

for (const L of [3, 4.3, 5.5]) test(`a foot on ${L} m of rope swings in the time of a pendulum, and pulls with its weight`, () => {
  const { SIM: S, RIG } = world(), up = 40; S.set.rope = L; S.start('flat'); const D = S.deck, H = S.hull; for (const b of [D, H, S.pilot]) b.y += up; for (const f of S.feet) { f.body.y += up; for (let a = 1; a < f.X.length; a += 3) f.X[a] += up; for (let a = 1; a < f.wx.length; a += 3) f.wx[a] += up; }
  for (const b of [D, H]) b.w = b.jx = b.jy = b.jz = 1e-9; S.set.helium = 1; const y = D.y, hy = H.y, hold = () => { for (const [b, at] of [[D, y], [H, hy]]) { b.x = b.z = 0; b.y = at; b.vx = b.vy = b.vz = b.ax = b.ay = b.az = 0; b.q = [0, 0, 0, 1]; b.mat(); } }; run(S, 4, hold);
  const f = S.feet[0]; f.body.vx += .5; for (let a = 0; a < f.wv.length; a += 3) f.wv[a] += .5; for (let a = 0; a < f.U.length; a += 3) f.U[a] += .5 * a / f.U.length; S.rim(f); const x0 = S.rx, t = []; let last = f.body.x - x0; run(S, 25, (i) => { hold(); const x = f.body.x - x0; if (last < 0 && x >= 0) t.push(i / 60); last = x; });
  near((t.at(-1) - t[0]) / (t.length - 1), 2 * Math.PI * Math.sqrt((L + .05 + RIG.FOOT.hy * 1.05) / 9.81), .1, 'seconds'); near(f.pull / 9.81, f.kg + RIG.FOOT.shell + RIG.ROPE.kg * L, .5, 'kilograms');
});
