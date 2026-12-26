// Left and right wheels at different speeds, like a tank. The helmsman of the flag test steers with nothing else.
import test from 'node:test';
import assert from 'node:assert/strict';
import { walk, toFlag } from './world.mjs';
const between = (v, a, b, what) => assert.ok(v >= a && v <= b, `${what}: ${v.toFixed(3)}, expected ${a} to ${b}`);

test('it turns on the spot, to the right, when the left side goes forwards and the right side back', () => between(walk({ right: -1 }).turned, 90, 200, 'degrees'));
test('it finds the flag on the meadow', () => { const t = toFlag('flat', {}, 90); assert.ok(t, 'not in 90 s'); });
