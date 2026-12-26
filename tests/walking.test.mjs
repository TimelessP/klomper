// The question the whole thing is about. If one of these fails after a change to the physics, find out which law gave way before touching the numbers.
// Each test file runs beside the others, so the slow walks are spread over several.
import test from 'node:test';
import assert from 'node:assert/strict';
import { walk } from './world.mjs';
const between = (v, a, b, what) => assert.ok(v >= a && v <= b, `${what}: ${v.toFixed(3)}, expected ${a} to ${b}`);

test('it walks', () => between(walk().speed, .3, .45, 'm/s'));
test('it walks backwards', () => between(walk({ left: -1, right: -1 }).speed, -.48, -.32, 'm/s'));
test('all eight feet together go nowhere', () => between(walk({ gait: 'hop' }).speed, -.05, .05, 'm/s'));
