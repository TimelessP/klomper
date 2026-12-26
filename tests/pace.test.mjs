// How fast the wheels may turn depends on how long the ropes are: docs/PHYSICS.md has the whole table.
import test from 'node:test';
import assert from 'node:assert/strict';
import { walk } from './world.mjs';

test('too fast a pace for the length of the ropes, and it goes backwards', () => assert.ok(walk({ pace: 14 }).speed < 0));
test('short ropes stand a pace that long ones do not', () => { assert.ok(walk({ pace: 12, rope: 2.5 }).speed > .3); assert.ok(walk({ pace: 12, rope: 6 }).speed < 0); });
