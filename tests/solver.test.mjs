// If the small steps of the solver moved the machine, more or fewer of them would change its speed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { walk } from './world.mjs';
const between = (v, a, b, what) => assert.ok(v >= a && v <= b, `${what}: ${v.toFixed(3)}, expected ${a} to ${b}`);

for (const sub of [12, 24]) test(`it walks as fast with ${sub} small steps a frame: the solver isn't what moves it`, () => between(walk({ sub }).speed, .3, .45, 'm/s'));
