# Klomper

**Can a helium balloon walk?** A Klomper is a balloon with a deck under it, four wheels along each side, a rope from the
rim of every wheel, and a can of water on every rope. Turn the wheels and the cans step. Nothing else drives it.

Try it at <https://timelessp.github.io/klomper/>. It installs as an app and works offline.

![The Klomper, a white and cobalt balloon with a wizard on its deck, walking over a meadow](docs/screenshot.jpg)

In this simulation it can: about 0.38 metres a second on level grass, with a wizard aboard. It steers too. How we know,
what went wrong on the way and what we don't know is in **[docs/PHYSICS.md](docs/PHYSICS.md)**.

## Driving it

| | Keyboard | Mouse or touch | Controller |
|---|---|---|---|
| Walk | W, S | push the two levers up or down | left stick |
| Turn | A, D | hold a turn button, or unlink the levers and set them apart | left stick |
| Stop | Space | the stop button | X |
| Walk the wizard | arrow keys | tap the plan of the deck | the cross |
| Look around | Q, E, + and -, PgUp, PgDn | drag; pinch or wheel | right stick, triggers |

The wizard weighs 74 kg, so where they stand makes the deck lean. **The machine** changes the helium, the water, the
ropes, the gait and the wind while it walks. Five places have a flag to reach. **How it works**, in the menu, has the rest.

Everything is kept in your browser as you go. There is no account, no tracking and no server.

## Build

Node 22 or newer.

```sh
npm install
npm run build      # dist/: the page, three.js, the letters and the service worker
npm run serve      # the same, served on http://localhost:4175
npm test           # the physics against textbook formulas, and whether it still walks
npm run measure    # prints the tables of docs/PHYSICS.md again
```

- The whole app is `index.html`. Its first comment has an index of the sections.
- The version is in `package.json` and nowhere else. The build writes it into `assets/js/version.js` and `sw.js`.
- three.js and the Averia Serif Libre letters come from `node_modules`. The build stops if the page loads anything from
  another site. Opened straight from the sources, the page can't find its drawing library: use `npm run serve`.
- Pushing to `main` builds and deploys to GitHub Pages (`.github/workflows/build-and-deploy.yml`).

Changing it with an AI agent? [AGENTS.md](AGENTS.md) has the agreements, and `skills/` the know-how with its tools: physics,
page, browser tests and release. They are just as useful to people.

[IdleGames](https://github.com/TimelessP/idlegames) and [Soccer](https://github.com/TimelessP/soccer) are on the same
origin (`timelessp.github.io`), so localStorage and Cache Storage are shared. The service worker only touches caches named
`Klomper-*`, and the page keeps its keys under `klomper/` and `klomper-`.

## Who made it

The idea and [the brief](docs/brief.md) are by Timeless Prototype. Claude Opus 5.6 built this version. If it made you
smile, you can [buy Timeless Prototype a coffee](https://buymeacoffee.com/timelessp).

MIT licence, see [LICENSE](LICENSE). three.js is under the MIT licence, and Averia Serif Libre under the SIL Open Font
Licence; both licences are copied into the build.
