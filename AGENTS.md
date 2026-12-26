# Working on the Klomper

A balloon that walks: physics and a three.js picture in one file, `index.html`, shipped as an offline PWA on GitHub Pages.
`README.md` says what it is and how to build it. `docs/PHYSICS.md` says what was modelled, why, and what came out. This file
has what you can't guess from those two.

## The rule that comes first

**Nothing moves unless something pushes it, and whatever pushes is pushed back just as hard.**

The project exists to find out whether such a machine could walk in real life. A shortcut that makes it walk better but
couldn't happen is worth nothing here, however good it looks. "It doesn't walk with these numbers" is a fine result: write
it down.

## Where things are

- `index.html` is the app. Edit it directly; nothing generates it. Its first comment is an index of §1 to §18, and every
  section starts with a banner that carries the same tag, so search for `§6`.
- §5 (the ground) and §6 (the physics) use no DOM and no three.js. `tests/world.mjs` cuts them out of the page and runs them
  alone. Keep them that way.
- `assets/js/version.js` and `dist/` are written by the build. Never edit them by hand.
- `docs/brief.md` is the original brief in its author's words. It asks for 2D and Canvas; 3D and three.js were asked for later.
  Don't edit it.

## Skills

They are in `skills/` (`.claude/skills` and `.agents/skills` point there). Read the one that fits before you start.

| Skill | When |
|---|---|
| `klomper-physics` | anything in §5 or §6, a new force, "why does it do that", an experiment, `docs/PHYSICS.md` |
| `klomper-page` | the picture, controls, sheets, texts, sound, a new place, gait or setting |
| `klomper-testing` | seeing and playing it in a real browser, offline and update tests |
| `klomper-release` | version, commit, deploy, checking the live site |

## Before you say it's done

```sh
npm test                                                    # about half a minute
node skills/klomper-page/scripts/check-page.mjs index.html  # script parses, section index matches
npm run build                                               # also refuses anything loaded from another site
```

After a change to the physics also run `npm run measure` (about a minute, most of the processor) and bring `docs/PHYSICS.md`
in line with it. After a change to the page, look at it in a browser. Then say what you tested, what you didn't, and what a
person should try by hand.

## Agreements

- **The version in `package.json` is the owner's to change.** It is the only place a version is written.
- **Commit or push only if the person you work for has said you may.** A push to `main` goes live.
- **No CDN, no tracking, no account.** Whatever the page needs is in the build.
- **Three apps share one origin** (`timelessp.github.io`), and so one localStorage and one Cache Storage. Touch only caches
  named `Klomper-*` and keys that start with `klomper/` or `klomper-`. Never "delete every cache but mine".
- **A saved machine must still load after an update.** `SIM.load` checks everything and falls back to a fresh start.
- **Plain words** in the page and the documents: British spelling, no emoji in the page, and never a number nobody measured.
- The page and its texts are public. Keep private details about anyone out of code, documents and commit messages.
