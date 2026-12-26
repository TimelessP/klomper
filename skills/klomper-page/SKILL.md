---
name: klomper-page
description: Change the page of the Klomper (index.html outside the physics) - the picture in three.js, the levers and the plan of the deck, input by mouse, touch, keyboard and gamepad, sheets, messages, texts, sound, saves and settings - and add a place, a gait, a slider or a message. Comes with a static checker. Use it for any visual or interface change, for a control that is hard to use, for layout on phones or square screens, and before handing over a change to index.html.
---

# The page of the Klomper

Run `node skills/klomper-page/scripts/check-page.mjs index.html` after every edit. It parses the script and compares the
section index with the banners. A new section needs both.

## Recipes

- **A slider or choice for the machine:** a default in `SIM.set` (§6), and a line in `SHEETS.rig` (§17) with `R0(...)`. Saving
  and "Put every number back" follow by themselves. Let the physics ease towards the value.
- **A setting of the page:** a default in `SET` (§4) and a line in `SHEETS.settings`. Values of the wrong type are ignored on
  loading, so check choices in `GAME.boot` the way `fps` and `picture` are.
- **A gait:** an entry in `RIG.GAITS`. The sheet and the G key find it. Measure it before you describe it.
- **A place:** an entry in `LAND.PLACES` with where it starts, `dir`, its flag and what it `says`. Shape the ground in
  `LAND.raw`; mesh and feet both read that. Try it with `try.mjs place=... flag`.
- **More bushes or stones:** add them after the present ones. They share one seeded row of random numbers, so anything put in
  earlier moves everything after it.
- **A message:** a row in `TELL.NEWS` (§16): name, how long it must be true, when, what it says, whether it warns. Order is
  importance. It goes away by itself when it is no longer true.

## How it should behave

- **Every device alone is enough:** mouse without keyboard, touch, keyboard, trackpad, gamepad. A new action needs all of them,
  a line in the help sheet and in the README table.
- **A control that can't act says why,** and what would help. Never a dead button.
- **Act on release,** and only if the press began on the same thing. Driving is the exception: it follows while held.
- **Back closes the top sheet,** also the browser's Back. Open sheets with `LAYERS.open`. To close all and then do something,
  use `LAYERS.all(then)`.
- **Large and calm:** targets 48 px, text 17 px, hover styles only under `@media (hover: hover)`. Light, dark, and as the device.
- **Phone, landscape and square screens.** The board covers part of the picture, so `R.size` moves the machine to the middle of
  what is left.
- **Nothing jumps while someone looks.** Changes of place fade, the camera eases, and a drag is direct.
- **Everything is kept as it happens,** without a save button.

## The picture

- What you see is where the physics has it. Feet, ropes, water and bushes are drawn from `SIM` and `LAND`, never animated on
  their own. Grass and tulips are dressing, and feet go through them.
- Lathe profiles run *up* the outside. The other way round the shape is inside out; `KIT.lathe` throws an error.
- Blades of grass have their normals pointing up. A two-sided material would turn the backs dark.
- 30 pictures a second is the default, and the graphics chip should stay cool. Large things are cut into patches that can be
  skipped when out of sight. Look at `K.R.gl.info.render` (see `klomper-testing`) before and after adding something.
- Behind a sheet that holds the clock nothing is drawn. If a change must show there, set `GAME.stale = 2`.
- Fonts and scripts come from `node_modules` through `VENDOR` in `scripts/build.mjs`, with their licence. Never from a CDN.
