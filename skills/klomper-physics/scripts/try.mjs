// A quick experiment with the physics of index.html:  node skills/klomper-physics/scripts/try.mjs [name=value[,value...]] [flag]
//   any name of SIM.set: helium water rope pace muscle wind windDir gait   ·   also: left right place secs sub   ·   flag: steer for the flag of the place
import { walk, toFlag, world } from '../../../tests/world.mjs';
const flag = process.argv.includes('flag'), known = new Set([...Object.keys(world().SIM.set), 'left', 'right', 'place', 'secs', 'sub']), num = (v) => (v !== '' && Number.isFinite(+v) ? +v : v);
let cases = [{}];
for (const arg of process.argv.slice(2)) { if (arg === 'flag') continue; const [k, v] = arg.split('='); if (!known.has(k) || v === undefined) { console.error(`I don't know "${arg}". Names: ${[...known].join(' ')}`); process.exit(2); } cases = cases.flatMap((c) => v.split(',').map((x) => ({ ...c, [k]: num(x) }))); }
for (const c of cases) { const label = Object.entries(c).map(([k, v]) => `${k}=${v}`).join(' ') || 'as it comes';
  if (flag) { const { place = 'flat', secs = 240, left, right, sub, ...set } = c, t = toFlag(place, set, secs); console.log(`${label}: ${t === null ? `not at the flag in ${secs} s` : `at the flag in ${t.toFixed(0)} s`}`); continue; }
  const r = walk(c); console.log(`${label}: ${r.speed.toFixed(2)} m/s, turned ${r.turned.toFixed(0)} degrees, ${r.turns.toFixed(1)} wheel turns, leaned at most ${r.lean.toFixed(0)} degrees, air carries ${(r.spare * 100).toFixed(0)}% of the feet, a wheel turn lasts ${(60 / (c.pace ?? 8) / r.swing).toFixed(2)} swings`); }
