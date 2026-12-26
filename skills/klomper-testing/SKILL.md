---
name: klomper-testing
description: See and play the Klomper in a real browser - screenshots at every screen size, an audit for spilling text, small or covered targets and leaked "null", driving it by script, measuring speed, and proving that it installs, works offline and updates. Use it after any change to index.html, the service worker, the manifest or the build, for a bug report about looks or controls, for README pictures, and before saying that the app works.
---

# Testing the Klomper in a browser

`npm test` proves the physics and knows nothing of the page. These scripts open the built app in Chromium. They need
`playwright-core`, which is no dependency of this repo: install it in a scratch folder and say where it is.

```sh
mkdir -p /tmp/klomper-tools && npm install --prefix /tmp/klomper-tools playwright-core
export PLAYWRIGHT_DIR=/tmp/klomper-tools          # CHROME=/path/to/chromium if it isn't in a usual place
npm run build                                     # they test dist/, so build first
node skills/klomper-testing/scripts/look.mjs /tmp/klomper-shots             # six sizes: picture, audit, errors
node skills/klomper-testing/scripts/look.mjs /tmp/klomper-shots phone dark  # one size, dark theme
node skills/klomper-testing/scripts/offline.mjs   # install, server off, update to a newer version, other apps' caches untouched
```

Then **look at the pictures**. The audit finds what spills or is covered, not what is ugly.

## Your own test

```js
import { openPage, audit, close } from '<repo>/skills/klomper-testing/scripts/browser.mjs';
const { page, errors } = await openPage({ size: 'phone', touch: true, settings: { picture: 'low', seen: true } });
await page.evaluate(() => { K.INPUT.lever[0] = K.INPUT.lever[1] = 1; for (let i = 0; i < 900; i++) K.GAME.tick(1 / 60); });   // 15 s in a moment
```

- `K` holds `SIM GAME INPUT CAM LAYERS SHEETS BOARD TELL SET VIEW RIGV LAND R SOUND`. It is added to the served copy only.
- Without `gpu: true` the browser draws in software, at one or two pictures a second. The app then says that the device can't
  keep up. That is right, and no fault. Wait for conditions, not for a time. For speed use `gpu: true`.
- Go through the real door: click the menu, drag the lever, press Back. Calling functions skips focus, history and overlays,
  where half the faults are.
- Test touch with two fingers through `Input.dispatchTouchEvent`: two levers at once, and a pinch.
- When a test fails, suspect the test as readily as the page.

## What a script can't tell

Sound heard by ears, a real gamepad, heat and smoothness on a real phone, other browsers, an hour of play. List these for a
person to try, in a few numbered steps.
