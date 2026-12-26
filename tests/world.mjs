// The physics out of the page, alone: §5 THE GROUND and §6 PHYSICS of index.html need no browser and no graphics.
// Every call builds a new world, so tests don't disturb each other.
import fs from 'node:fs';
const page = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const from = page.indexOf('// §5 THE GROUND'), to = page.indexOf('// §7 LAYERS & INPUT');
if (from < 0 || to < from) throw new Error('index.html has no §5 and §6 where they should be');
const source = page.slice(from, to), NATURE = 'const G = 9.81, AIR = 1.225, HELIUM = .1785, SEA = 1000;';

/** empty: no gravity and no air, for counting momentum */
export function world({ empty = false } = {}) {
  if (!source.includes(NATURE)) throw new Error('the constants of nature are not where the tests look for them');
  const src = empty ? source.replace(NATURE, 'const G = 0, AIR = 1e-9, HELIUM = 1e-10, SEA = 1000;') : source;
  return new Function(`${src}; LAND.build(); return { SIM, LAND, RIG };`)();
}
export const DEG = Math.PI / 180;
export const run = (S, seconds, each) => { for (let i = 0; i < seconds * 60; i++) { S.step(1 / 60); each?.(i); } };

/** five seconds to come to rest, then both levers up (or as told) for a while. Speed along the first heading, and what happened on the way */
export function walk({ secs = 40, left = 1, right = 1, place = 'flat', sub = 16, ...set } = {}) {
  const { SIM: S, RIG } = world(); S.SUB = sub; Object.assign(S.set, set); S.start(place); run(S, 5);
  const x = S.deck.x, z = S.deck.z, h = S.head, th = S.feet[0].th; let turned = 0, last = h, lean = 0; S.left = left; S.right = right;
  run(S, secs, () => { const d = S.head - last; last = S.head; turned += Math.atan2(Math.sin(d), Math.cos(d)); lean = Math.max(lean, Math.abs(S.pitch), Math.abs(S.roll)); });
  return { speed: ((S.deck.x - x) * Math.cos(h) + (S.deck.z - z) * Math.sin(h)) / secs, turned: turned / DEG, turns: (th - S.feet[0].th) / (2 * Math.PI), spare: S.spare, lean, swing: 2 * Math.PI * Math.sqrt((S.now.rope + .05 + RIG.FOOT.hy * 1.05) / 9.81) };
}

/** a simple helmsman steers for the flag of a place. Seconds, or null when it takes more than `most` */
export function toFlag(place, set = {}, most = 240) {
  const { SIM: S, LAND } = world(); Object.assign(S.set, set); S.start(place); run(S, 50 / 60); const f = LAND.PLACES[place].flag;
  for (let i = 0; i < most * 60; i++) { const dx = f[0] - S.deck.x, dz = f[1] - S.deck.z; if (Math.hypot(dx, dz) < 3) return i / 60;
    const e = Math.atan2(dz, dx) - S.head, t = Math.max(-1, Math.min(1, Math.atan2(Math.sin(e), Math.cos(e)) * 2)); S.left = t < 0 ? 1 + t * .8 : 1; S.right = t > 0 ? 1 - t * .8 : 1; S.step(1 / 60); }
  return null;
}
