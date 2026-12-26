# The physics of a walking balloon

What we built, why it had to be built that way, and what came out. The code is in `index.html`, §5 (the ground) and §6
(the physics). Those two sections use no graphics and no browser, so the tests can run them alone.

Every number under *Results* comes from `npm run measure`, and the laws are checked by `npm test`.

![Eight clear cans of water hanging on ropes, some standing on the grass and some swinging](feet.jpg)

## The question

[The brief](brief.md) describes a helium envelope that carries a deck and most of the weight of eight water cans. The cans
hang on ropes from the rims of eight wheels, 1 m across. Can turning the wheels make the whole thing walk?

It is easy to write a program in which it does. Move the deck forward whenever a wheel turns, and it "walks". So the rule
for this simulation was:

> Nothing moves unless something pushes it, and whatever pushes is pushed back just as hard.

If the machine didn't walk under that rule, the simulation was to say so.

## The machine

| Part | As it comes |
|---|---|
| Envelope | ellipsoid 11.2 x 7.8 x 7.8 m, 357 m³, skin 40 kg |
| Net lift of the helium | 373 kg |
| Deck with its wheels | 94 kg (62 + 8 x 4) |
| Wizard | 74 kg |
| Ropes | 8 x 4.3 m at 0.11 kg/m, 3.8 kg |
| Feet | 8 cans of 2.6 kg with 28 kg of water each, 245 kg |
| Magic (the motor) | at most 260 N m for the four wheels of one side |

The deck, the envelope's skin, the wizard and the ropes weigh 212 kg, so 161 kg of lift is left over. That carries **66% of
the weight of the feet**. This share decides nearly everything. At 0% the deck sinks, and at 100% nothing stands on the
ground any more.

## What we modelled, and why each part was needed

**Rigid bodies.** The envelope, the deck and each foot have their own mass, inertia and spin. A foot has to be able to
drag, tilt and fall over, because a foot that can't fail to stand makes walking look easier than it is.

**One solver for everything.** We use extended position based dynamics (XPBD) with 16 small steps in every sixtieth of a
second. It stays stable with stiff ropes and light parts pulling on heavy ones. Every correction goes to both sides,
weighted by mass and inertia, which is how the rule above is kept.

**Ropes that are ropes.** Each is a chain of ten small weights. It can pull, hang slack, and lie on the ground, over its own
foot or against the deck. It can't push. With a rigid rod instead, a wheel could press a foot down and vault over it, and
that would be a different machine.

**The wheel pushes back.** The magic turns a wheel against the deck, so the deck gets the same torque the other way round.
The torque is limited: too heavy a load and the wheel stands still. The four wheels of a side share one chain.

**Water in the feet.** Each foot is a hollow box with 40 drops in it (position based fluids). The drops press on each
other and on the walls, and that is the only way the foot gets their weight. So it sloshes, its centre of gravity moves,
and it tips when it should.

**Friction.** Coulomb friction holds up to a limit (grip x load), then the foot slides. Grip is 0.6 on grass, 0.72 on rough
stone and 0.35 in mud. Nothing but this friction moves the machine along on land.

**Air.** Lift is Archimedes' law. The envelope drags in the wind, and it has to push air aside whenever it speeds up. That
"added mass" is 45% of the 437 kg of air it displaces, so it feels three times as heavy to push as it weighs.

**Pond and bushes.** In the pond a foot gets lift and drag on each part that is under water, and that is what paddles.
Bushes push back softly and hold on.

**The wizard** is a point mass of 74 kg that walks by friction with the deck. Walking forwards pushes the deck backwards.

## Is it honest? The checks

| Check | Simulation | Expected |
|---|---|---|
| Momentum in empty space after cranking, walking and a jump | 0.000 kg m/s | 0 |
| Pendulum time, rope 3 / 4.3 / 5.5 m | 3.71 / 4.35 / 4.88 s | 3.65 / 4.30 / 4.83 s |
| Rope pull with a 31.1 kg load | 31.0 kg | 31.1 kg |
| Foot on a slope of 20 and 28 degrees, grip 0.6 | holds (creeps 2 to 3 cm/s) | holds up to 31 degrees |
| Foot on a slope of 40 degrees, speed after 1 s | 2.29 m/s | 1.80 m/s for a sliding block |
| Foot thrown along the ground at 3 m/s, distance | 0.74 m | 0.76 m |
| Foot set down leaning 45 degrees | rocks upright | upright |
| Water under a floating foot of 22.6 kg | 23.5 l | 22.6 l |
| Height of 28 l of water in a foot | 0.240 m | 0.230 m |

Two of these aren't perfect, and we know it. Angular momentum in empty space drifts by a few kg m²/s instead of staying
at zero. And on a steep slope a foot slides about a quarter faster than a solid block would.

We also asked whether the solver itself moves the machine. If it did, more or fewer small steps would change the speed:

| Small steps per frame | 8 | 12 | 16 | 24 | 32 |
|---|---|---|---|---|---|
| Speed, m/s | 0.35 | 0.39 | 0.38 | 0.37 | 0.39 |

## Results

Each walk lasts 40 seconds on the flat meadow after 5 seconds of rest. Speeds are along the first heading.

### It walks, by rolling

Speed is **0.38 m/s** at 8 turns a minute. The rim of a wheel is 3.14 m round, which would give 0.42 m/s if no foot ever
slipped, so the machine gets 91% of that. A standing foot holds the lower end of its rope, the rim above it moves back, and
the deck moves forward. The ropes work like the spokes of a wheel with no rim.

The magic uses 29% of its 260 N m on average. That comes to about 63 watts for each side.

### The gait matters

| Gait | Wave: one foot after another | Trot: every other foot | Bound: front half, back half | All together |
|---|---|---|---|---|
| Speed, m/s | 0.38 | 0.20 | 0.33 | 0.01 |

With all eight in step the wheels have to lift every foot at once, and they stall. No foot would be left on the ground to
pull against either.

### There is a right amount of helium

| Helium, % | 80 | 85 | 90 | 95 | 100 | 105 | 110 | 115 | 120 |
|---|---|---|---|---|---|---|---|---|---|
| Air carries, share of the feet | 0.35 | 0.43 | 0.51 | 0.58 | 0.66 | 0.73 | 0.81 | 0.89 | 0.96 |
| Speed, m/s | -0.09 | -0.07 | 0.03 | 0.32 | 0.38 | 0.38 | 0.40 | 0.37 | 0.12 |

It walks well when the air carries six to nine tenths of the feet. With less, the machine sags and its feet drag. With
more, hardly anything presses on the ground, and friction needs something to press.

### The ropes set the speed limit

This is the result we like best. Speed in m/s, by rope and pace:

| Rope | One swing of a foot | 6 turns/min | 8 | 10 | 12 | 14 |
|---|---|---|---|---|---|---|
| 2.5 m | 3.4 s | 0.14 | 0.28 | 0.49 | **0.59** | -0.16 |
| 3.5 m | 3.9 s | 0.06 | 0.34 | **0.54** | -0.13 | -0.71 |
| 4.3 m | 4.3 s | 0.15 | **0.38** | 0.33 | -0.41 | -0.61 |
| 6 m | 5.0 s | 0.22 | **0.31** | -0.34 | -0.46 | -0.61 |

Turn the wheels too fast and it walks *backwards*. The limit isn't a fixed pace: longer ropes reach it sooner. Compare the
time of one wheel turn with the time a foot needs to swing there and back, and all four ropes agree:

- one turn lasts **1.39 swings or longer**: it goes forwards;
- one turn lasts **1.28 swings or shorter**: it goes backwards.

Our reading is that a foot is a pendulum. When the wheel turns nearly as fast as the pendulum likes to swing, the foot no
longer follows the wheel and comes down at the wrong moment. The table fits that, but doesn't prove it.

### Steering, wind, water and hills

| Levers, left and right | 1, 1 | 1, 0.3 | 0.3, 1 | 1, -1 | -1, -1 |
|---|---|---|---|---|---|
| Turned in 40 s, degrees (+ is right) | -2 | 72 | -85 | 136 | 0 |
| Speed, m/s | 0.38 | 0.18 | 0.19 | -0.04 | -0.41 |

It steers like a tank, and can turn on the spot.

| Headwind, m/s | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| Speed, m/s | 0.38 | 0.32 | 0.20 | 0.03 | -0.40 |

The envelope is a big sail on small feet. A light breeze of 3 m/s stops it.

For the five places, a simple program steered for the flag:

| Place | Meadow | Gentle slope (5.6 degrees) | Pond, paddling | Scrub | Steep slope (24 degrees) |
|---|---|---|---|---|---|
| Time to the flag | 35 s | 101 s | 83 s | 85 s | not in 240 s |

The steep slope has been climbed, but only just. With 5.5 m ropes and the wind behind it, 4 m/s took 91 s and 3.5 m/s took
140 s. Seven other mixes of 5 to 6 m of rope and 3.5 to 4.5 m/s of wind failed. We count that as luck with those settings,
and not as a method.

## What went wrong on the way

- **Exploding water.** At first the drops were poured in too tightly. They burst apart like a spring and threw a foot five
  metres up. The machine "walked", but on energy from nowhere, and we threw those results away. The cause was that a drop
  beside a wall has fewer neighbours, so the solver thought the water there was too thin. Now the walls count as water, and
  every filling settles before it is let go.
- **Creeping feet.** A resting foot slid 4 mm a second, because its corners were always solved in the same order. The order
  now alternates.
- **Too small a balloon.** The first envelope needed 140% helium to walk. We made it bigger, so that its best setting is
  close to 100%.
- **Snapping wheels.** A change of gait used to set the wheels to their new angles at once, which jerks the ropes. Now the
  gearing turns them there, and what one wheel gains the others of its side lose.

## What it doesn't tell you

- Ropes pass through each other. Real ones would tangle, and that may be the hardest problem of a real Klomper.
- The envelope keeps its shape: no dents, no leaks, no flapping.
- Forty drops give the right weight and slosh, but no ripples. The pond pushes the feet, and the feet make no waves in it.
- Drag, added mass, grip and the bushes use plausible round values that we chose. Nobody measured them on a real machine.
- A small change at the start can change a walk noticeably, as walking with tumbling feet is touchy. Read the second
  decimal of a speed as a hint.

So the answer is: with these masses, and by these laws, a balloon can walk. Whether one could be built is still open.

## Changing the physics

Run `npm test` after every change. If the machine suddenly walks better, first look for a push that has no equal push back.

## Sources

- M. Macklin and others, *Small Steps in Physics Simulation*, 2019.
- M. Müller and others, *Detailed Rigid Body Simulation with Extended Position Based Dynamics*, 2020.
- M. Macklin and M. Müller, *Position Based Fluids*, 2013.
- S. Gibson, *Constrained Elastic Surface Nets*, 1998, for the skin drawn round the drops.
