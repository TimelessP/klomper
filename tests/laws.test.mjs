// Does the simulation obey the laws it claims to? Each part is held against a formula from a textbook.
import test from 'node:test';
import assert from 'node:assert/strict';
import { world, run, DEG } from './world.mjs';
const near = (a, b, tolerance, what) => assert.ok(Math.abs(a - b) <= tolerance, `${what}: ${a.toFixed(3)}, expected ${b.toFixed(3)} give or take ${tolerance}`);

test('in empty space, cranking, walking and jumping leave the momentum at zero', () => {
  const { SIM: S, RIG } = world({ empty: true }), up = 500; S.start('flat');
  const lift = (o) => { o.y += up; }; [S.hull, S.deck, S.pilot].forEach(lift); for (const f of S.feet) { lift(f.body); for (let a = 1; a < f.X.length; a += 3) f.X[a] += up; for (let a = 1; a < f.wx.length; a += 3) f.wx[a] += up; }
  const momentum = () => { const p = [0, 0, 0], add = (m, x, y, z) => { p[0] += m * x; p[1] += m * y; p[2] += m * z; }, body = (b) => add(b.m, b.vx, b.vy, b.vz), rope = RIG.ROPE.kg * S.now.rope / (RIG.ROPE.n + 1);
    [S.hull, S.deck, S.pilot].forEach(body); for (const f of S.feet) { body(f.body); for (let a = 0; a < f.U.length; a += 3) add(rope, f.U[a], f.U[a + 1], f.U[a + 2]); for (let a = 0; a < f.wv.length; a += 3) add(f.dm, f.wv[a], f.wv[a + 1], f.wv[a + 2]); } return Math.hypot(...p); };
  S.left = 1; S.right = -.5; S.walk.x = 1; run(S, 5); assert.ok(momentum() < .01, `after cranking: ${momentum()}`);
  S.jump(); S.walk.x = 0; S.left = S.right = 0; run(S, 5); assert.ok(momentum() < .01, `after a jump: ${momentum()}`);
});

/* one loose foot on made-up ground */
function loose(slope, y, kg, { tilt = 0, vx = 0, flood = false } = {}) {
  const w = world(), { SIM: S, LAND } = w; S.set.water = kg; S.start('flat'); LAND.at = function (x) { this.gx = slope; this.gz = 0; return flood ? -9 : x * slope; }; LAND.near = () => ({ bushes: [], rocks: [] });
  const f = S.feet[0], b = f.body, a = Math.atan(slope) + tilt; b.x = b.z = 0; b.y = y; b.q = [0, 0, Math.sin(a / 2), Math.cos(a / 2)]; b.mat(); S.pour(f); b.vx = vx; for (let k = 0; k < f.wv.length; k += 3) f.wv[k] = vx; return { ...w, f, b };
}
function alone({ SIM: S, f, b }, secs) { const h = 1 / 960; S.wx = S.wz = 0;
  for (let i = 0; i < secs * 960; i++) { if (i % 16 === 0) S.outside(f); if (i % 8 === 0) S.neighbours(f); S.odd = i & 1; b.begin(h); const { wx, wp, wv } = f; for (let k = 0; k < wx.length; k += 3) { wv[k + 1] -= 9.81 * h; for (let q = 0; q < 3; q++) { wp[k + q] = wx[k + q]; wx[k + q] += wv[k + q] * h; } }
    S.fluid(f); S.walls(f); f.X.fill(1e3); f.P.fill(1e3); S.ground(f, h); b.end(h); for (let k = 0; k < wx.length; k++) wv[k] = (wx[k] - wp[k]) / h; if (S.odd) S.thick(f, h * 2); }
  return { x: b.x, v: Math.hypot(b.vx, b.vy), tip: Math.acos(Math.max(-1, Math.min(1, b.R[4]))) / DEG }; }

for (const deg of [20, 28]) test(`friction holds a foot on a slope of ${deg} degrees`, () => { const s = Math.tan(deg * DEG), w = loose(s, .245 / Math.cos(deg * DEG), 28); assert.ok(alone(w, 1).v < .05); });
test('beyond the angle of friction (31 degrees) a foot slides', () => { const deg = 40, w = loose(Math.tan(deg * DEG), .245 / Math.cos(deg * DEG), 28); const v = alone(w, 1).v; assert.ok(v > 1.5 && v < 2.6, `${v} m/s, a sliding block would do 1.80`); });
for (const v of [2, 3]) test(`a foot thrown along the ground at ${v} m/s stops where friction says`, () => { const w = loose(0, .241, 28, { vx: v }); near(alone(w, 3).x, v * v / 2 / .6 / 9.81, .05, 'metres'); });
test('a foot set down leaning by 45 degrees rocks back upright', () => { near(alone(loose(0, .36, 28, { tilt: 45 * DEG }), 3).tip, 0, 2, 'degrees'); });
test('a floating foot displaces its own weight of water (Archimedes)', () => { const { LAND, RIG } = world(), w = loose(0, LAND.WATER, 20, { flood: true }), F = RIG.FOOT; alone(w, 12); near(w.f.wet * 8 * F.hx * F.hy * F.hz * 1000, 20 + F.shell, 2, 'litres'); });

test('28 litres stand as high in a foot as they should', () => { const { SIM: S, RIG } = world(); S.start('flat'); const f = S.feet[0], b = f.body, h = 1 / 960, hold = () => { b.x = b.z = 0; b.y = 50; b.q = [0, 0, 0, 1]; b.mat(); b.vx = b.vy = b.vz = b.ax = b.ay = b.az = 0; }; hold(); S.pour(f); let mean = 0, n = 0;
  for (let i = 0; i < 1600; i++) { if (i % 8 === 0) S.neighbours(f); for (let a = 0; a < f.wx.length; a += 3) { f.wv[a + 1] -= 9.81 * h; for (let k = 0; k < 3; k++) { f.wp[a + k] = f.wx[a + k]; f.wx[a + k] += f.wv[a + k] * h; } } S.fluid(f); S.walls(f); hold(); for (let k = 0; k < f.wx.length; k++) f.wv[k] = (f.wx[k] - f.wp[k]) / h; if (i & 1) { S.thick(f, h * 2); hold(); } if (i > 1200) { let m = 0; for (let a = 1; a < f.wx.length; a += 3) m += f.wx[a] - 50; mean += m / f.N; n++; } }
  near((mean / n + RIG.FOOT.hy) * 2, .028 / (4 * RIG.FOOT.hx * RIG.FOOT.hz), .025, 'metres'); });

test('a kept machine goes on as if nothing had happened, and broken ones are refused', () => { const { SIM: S } = world(); S.start('flat'); S.left = S.right = 1; run(S, 6); const kept = JSON.parse(JSON.stringify(S.save())); run(S, 2); const x = S.deck.x; assert.ok(S.load(kept)); S.left = S.right = 1; run(S, 2); near(S.deck.x, x, .05, 'metres'); for (const bad of [null, {}, { v: 1, place: 'flat', feet: [] }, { ...kept, deck: [NaN] }]) assert.equal(S.load(bad), false); });
