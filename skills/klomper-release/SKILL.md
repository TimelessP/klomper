---
name: klomper-release
description: Release the Klomper - who changes the version, what to run before a commit, how the push to main builds and deploys to GitHub Pages, and how to check the live site. Use it when asked to commit, push, publish, bump a version or update dependencies, when a deployment fails, or when somebody still sees an old version.
---

# Releasing the Klomper

1. **Run the checks** in `AGENTS.md`. For a change to the page, the build or the service worker also run `look.mjs` and
   `offline.mjs` from `klomper-testing`.
2. **The version** is in `package.json` and is the owner's to change. If a push will change what people see and the version
   is still the one that is live, say so. The name of the cache comes from the version, and with it the "Klomper is now
   version ..." notice. After a change of version run `npm install && npm run build`, which brings `package-lock.json` and
   `assets/js/version.js` in line, and commit those too.
3. **Commit** in plain words: what changed for the person using it, then why. Check `git status` first, and leave out what
   isn't yours. Commit and push only with permission.
4. **Push to `main`.** The workflow installs, builds and deploys, in about a minute: `gh run list --limit 1`, then
   `gh run watch <id> --exit-status`.
5. **Look at the live site:** <https://timelessp.github.io/klomper/>, and `sw.js` there must name the right version.

## When something is off

- **Somebody sees an old version.** The app asks for a new worker when it opens, and reloads once when it has one. The machine
  is kept. Compare the version under Menu, About with `package.json`.
- **"index.html loads from elsewhere".** The build found an address of another site in a `src`, `import()`, `url()` or `link`.
  Put the file into `VENDOR` in `scripts/build.mjs`.
- **A package lost a file.** three.js has moved its builds before. `VENDOR` lists every file we take and the build names the
  missing one. jsDelivr serves `.min.js` files that aren't in the npm package.
- **A new three.js.** Look at every size and place afterwards: shader changes show in the grass (`onBeforeCompile` in §11), and
  light changes everywhere.
