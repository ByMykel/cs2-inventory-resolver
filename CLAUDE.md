# cs2-inventory-resolver

npm library: turns raw CS2 Game Coordinator items (`CSOEconItem`, as `globaloffensive` gives them) into names, images, rarities and restrictions. No networking; the item data is bundled in `data/inventory.json` (copied daily from CSGO-API).

Main consumer: **cratesmove** (`../cratesmove`, `packages/main/src/modules/SteamConnection.ts`). Design the API for it: if cratesmove has to know an attribute number or a `def_index`, that logic belongs here.

## Commands

```
npm test            # vitest, test/**/*.test.ts
npm run typecheck   # tsc --noEmit over src/ and test/ (tsconfig.json)
npm run build       # cleans dist/, compiles src/ only (tsconfig.build.json)
```

Run all three before calling a change done. `dist/` is gitignored and ships via `files` in `package.json`.

## Layout

- `src/schema.ts`: every `items_game` id (attributes, def_indexes, qualities). No magic numbers anywhere else. Names in comments come from `items_game.json` (`../counter-strike-file-tracker/static/items_game.json`); look them up, don't guess.
- `src/matchers.ts`: one matcher per entity; `MATCHERS` is the resolution order. New entity = new matcher + row in `MATCHERS`.
- `src/resolve.ts`: `resolveItem` (bundled data) and `resolveWith` (any data, for tests).
- `src/naming.ts`, `src/restriction.ts`, `src/attributes.ts`, `src/data.ts`: one job each.
- `src/index.ts`: the public API (`resolveItem`, `readAttribute` and the types). Keep it small. Old names stay there as `@deprecated` aliases until the next breaking release.
- `docs/`: static docs site (GitHub Pages), one page per export. Same template as the other ByMykel docs sites; `style.css` and `docs.js` are shared copies, don't edit them here.

When the output, the resolution order or the attributes change, update `docs/*.html`, `docs/llms.txt` and `README.md` in the same change.

## Comments

Only for a *why* the code can't show: a GC quirk, an ordering constraint. Never restate the code. Public exports get a short JSDoc, because editors show it.

## Tests

- `test/matchers.test.ts`: order and edge cases against a small fixture via `resolveWith`. Never depend on the real data there.
- `test/resolve.test.ts`: real GC items with exact expected names. `test/data.test.ts`: invariants of the bundled data. Both run in the daily data update before publishing, so a failure there blocks a broken release.
- Prefer `it.each` tables of input → exact expected output over loose `toContain` checks.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/), subject line only, no body. Breaking changes use `!` (`feat!: rename status to restriction`).

The subjects become the release notes: `feat` goes under Features, `fix`/`perf` under Fixes, `!` under Breaking changes, everything else is left out. Write them for users of the package (`fix: resolve vanilla knives`, not `fix: handle null key in matcher`).

## Releases

Two kinds:

- **Data updates are automatic.** `.github/workflows/update-inventory.yml` runs daily: new data → tests → `chore: update inventory data` + patch bump commit + tag → npm publish (trusted publishing, no token) → GitHub release with notes from `scripts/release-notes.mjs`. Don't do these by hand.
- **Code releases are manual:**
  1. `git pull --rebase` first: the bot pushes to `main` daily, so local `main` is often behind.
  2. Feature/fix commits.
  3. `npm version <patch|minor> --no-git-tag-version` (updates `package.json` and `package-lock.json`). While on `0.x`, breaking changes bump the **minor** (`^0.5.0` doesn't pick up `0.6.0`), everything else the patch.
  4. Commit only those two files with the version as the message: `v0.6.0`. It must be the last commit of the release.
  5. `git tag v0.6.0` (lightweight), `git push origin main --tags`.
  6. `node scripts/release-notes.mjs v0.6.0 > notes.md`, then `gh release create v0.6.0 --title v0.6.0 --notes-file notes.md`. Don't write notes by hand: the script makes them for every release, so they all look the same.
  7. `npm publish` (asks for an OTP).

Never commit, tag, push or publish unless asked.
