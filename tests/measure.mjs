// Prints the tables of docs/PHYSICS.md again:  npm run measure            all of them
//                                             npm run measure -- pace     one of them
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { walk, toFlag } from './world.mjs';
const two = (v) => v.toFixed(2), W = (label, o) => ({ label, o }), F = (place, o = {}) => ({ label: `${place} ${JSON.stringify(o)}`, place, o });
const TABLES = {
  gait: ['wave', 'trot', 'bound', 'hop'].map((gait) => W(gait, { gait })),
  helium: [80, 85, 90, 95, 100, 105, 110, 115, 120].map((helium) => W(`${helium} %`, { helium })),
  pace: [2.5, 3.5, 4.3, 6].flatMap((rope) => [6, 8, 10, 12, 14].map((pace) => W(`rope ${rope} m, ${pace} turns a minute`, { rope, pace }))),
  steps: [8, 12, 16, 24, 32].map((sub) => W(`${sub} small steps`, { sub })),
  headwind: [0, 1, 2, 3, 4].map((wind) => W(`${wind} m/s`, { wind, windDir: 180 })),
  steering: [[1, 1], [1, .3], [.3, 1], [1, -1], [-1, -1]].map(([left, right]) => W(`left ${left}, right ${right}`, { left, right })),
  flags: [...['flat', 'gentle', 'pond', 'scrub', 'steep'].map((p) => F(p)), ...[5, 5.5, 6].flatMap((rope) => [3.5, 4, 4.5].map((wind) => F('steep', { rope, wind, windDir: 0 })))],
};
if (process.send) process.on('message', ({ place, o }) => { if (place) { const t = toFlag(place, o); process.send(t ? `${t.toFixed(0)} s` : 'not in 240 s'); } else { const r = walk(o); process.send(`${two(r.speed)} m/s, turned ${r.turned.toFixed(0)} degrees, air carries ${two(r.spare)} of the feet, one wheel turn = ${two(60 / (o.pace ?? 8) / r.swing)} swings`); } process.disconnect(); });
else { const pick = process.argv.slice(2), names = Object.keys(TABLES).filter((n) => !pick.length || pick.includes(n)), jobs = names.flatMap((n) => TABLES[n]); let next = 0;
  const work = async () => { while (next < jobs.length) { const j = jobs[next++]; j.out = await new Promise((done, fail) => { const c = fork(fileURLToPath(import.meta.url)); c.once('message', done); c.once('error', fail); c.send({ place: j.place, o: j.o }); }); } };
  await Promise.all(Array.from({ length: Math.max(1, Math.floor(availableParallelism() * .7)) }, work)); for (const n of names) { console.log(`\n${n}`); for (const j of TABLES[n]) console.log(`  ${j.label.padEnd(44)} ${j.out}`); } }
