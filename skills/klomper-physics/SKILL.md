---
name: klomper-physics
description: Change, check or explain the physics of the Klomper (sections 5 and 6 of index.html) - rigid bodies, ropes, water in the feet, friction, wheels, lift, wind, pond, bushes - and keep it honest. Has a map of the solver, the traps that cost days, a script for quick experiments, and how to keep docs/PHYSICS.md true. Use it whenever you touch SIM, RIG, LAND or Body, add a force or a part, tune how it walks, investigate "why does it slide, float, explode or walk backwards", or quote a speed.
---

# The physics of the Klomper

The rule is in `AGENTS.md`: every push has an equal push back. The outside forces are gravity, air, pond, bushes and ground.
If you are about to add another one, stop and ask what in the real world would do it.

## Map of §6

Units are metres, kilograms, seconds. x is forward, y is up, z is right. Side 0 is left (feet 0 to 3), side 1 is right
(4 to 7), each front to back. A wheel turns forwards when its angle `th` goes *down*.

| Thing | Where |
|---|---|
| Sizes and masses that don't change | `RIG` |
| What a player can change | `SIM.set`, and `SIM.fill[8]` for the water of one foot |
| What the controls ask for | `SIM.left`, `SIM.right` (-1 to 1), `SIM.picked`, `SIM.walk` |
| What the instruments read | `SIM.stats()`: `speed`, `spare`, `pitch`, `roll`, `tight` |

`SIM.step(1/60)` runs `gear` (wheels to their gait), `forces` (lift, wind, pond, bushes), then `SUB` = 16 small steps. Each
small step predicts every place, corrects them in this order, and takes the speeds from the places:

`stay` (lines to the envelope) → `stand` (wizard) → `drive` (motor) → `rope` → `fluid` and `walls` (water) → `clank` (feet
against feet) → `ground` → `land` (deck and envelope on the ground)

- A body is moved by `push(p, arm)` in a small step, and by `force(f, arm)` before it. Never write to `x` or `vx`.
- A correction between two things needs both: `A.push(-l*n)` and `B.push(+l*n)`, with `l = depth / (A.ease(n) + B.ease(n))`.
- `arm()`, `give()` and `rim()` leave their answer in shared places (`O.x`, `SIM.rx`). Copy it before the next call.

## Try something

```sh
node skills/klomper-physics/scripts/try.mjs                         # as it comes
node skills/klomper-physics/scripts/try.mjs rope=5.5 pace=7 left=1 right=.3
node skills/klomper-physics/scripts/try.mjs place=steep flag wind=4 windDir=0 rope=5.5   # steer for the flag
node skills/klomper-physics/scripts/try.mjs pace=8,10,12,14         # one after another
```

For a new question write a small script on `tests/world.mjs` (`world()`, `run()`, `walk()`, `toFlag()`). Keep it in a scratch
folder unless it guards something; then make it a test. Run independent cases as separate processes, and split slow test
files, because Node runs files side by side but the tests in one file one after another.

## Does it hold?

1. `npm test`. `laws` and `pendulum` hold the parts against textbook formulas; the others ask whether it still walks, steers
   and fails where it should.
2. If it walks *better*, be suspicious first. Momentum in empty space must stay at zero, and the speed must not depend on
   `SUB` (`npm run measure -- steps`).
3. Test neighbours. One setting that works is an anecdote: the steep slope was climbed with 5.5 m of rope and 4 m/s of wind,
   and most settings close to that failed.
4. `npm run measure`, then update `docs/PHYSICS.md`, the findings in the first comment of `index.html`, and any text in the
   page that quotes a number. Keep measured, chosen and guessed apart in what you write.

## Traps we fell into

- **Water that explodes.** Drops beside a wall have fewer neighbours and look too thin, so the solver packs them until they
  burst. The walls therefore count as water (`WALL`), `SIM.dense` belongs to that, and `pour()` lets every filling settle.
  Change one of the three and run the water level test.
- **Creeping.** Corners solved in the same order every step push a resting foot along. The order alternates (`SIM.odd`).
- **Snapping.** Setting an angle, a length or a mass at once is a jerk with energy from nowhere. Let it get there: `gear()`
  for wheels, `ease` in `forces()` for helium, water and ropes.
- **Pace and rope belong together.** A foot is a pendulum. When a wheel turn lasts less than about 1.35 swings, the machine
  walks backwards. That isn't a bug.
- **Slow clock.** A slower clock takes shorter frames with fewer small steps, so each small step stays as long as ever.
- **`Math.hypot`, destructuring and new arrays** in the inner loops nearly doubled the time of a step. §5 has its own `hypot`.

## Saves

`SIM.save()` writes the whole state and `SIM.load()` refuses what doesn't fit. New values in `SIM.set` load by themselves, with
the default for older saves. If you change the number of drops or rope points, raise `v` in both: old saves then start afresh.
