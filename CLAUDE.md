# design-maxxing

Centralised design studio. It routes a design job to pinned open-source skills, keeps the working files,
and checks the result. It holds no style presets of its own.

**Start at `ROUTER.md`.** It holds the lanes, the steps, and what each step must leave behind.

## Layout

```
ROUTER.md        lanes, steps, required files. Read first
sources.json     every third-party skill: repo, pinned commit, licence, lane
sync.mjs         fetches the pins into vendor/; --list, --outdated, --install <lane> <repo>
vendor/          fetched skills. Gitignored, never edited
notes/           short rules and references that no skill covers
tools/           audit.mjs (measures a page) · walk.mjs (its scrolling half) · look.mjs (screenshots it)
                 parts.mjs (looks up free components) · steady.js (room for text that changes)
                 snap.js (one scroll plays a whole move and stops) · fixtures/
briefs/          one per product. Gitignored
output/          extracted taste, screenshots, check results. Gitignored
research/components/   19 replicated components and where they came from
research/composition/  why generated pages read as forced, measured on 13 sites
research/pages/        what a visitor needs answered, by kind of page · premium.md, the default landing mode
research/transitions/  ten working ways for one section to become the next, with code
```

## Rules

**One lead skill per page.** The lanes in `ROUTER.md` say which. The skills contradict each other, so
loading two lead skills gives a worse page than either one alone.

**Open a skill by its path and follow it.** Do not count on it to trigger by itself.

**Never edit `vendor/`.** The next sync restores it. To change a library, change its entry in
`sources.json`.

**Read before you pin.** A skill goes straight into an agent's context, and some ship scripts. Read the
upstream diff, scripts and hooks included, before changing a `commit`.

**Open source only.** A paid library, or the paid tier of a free one, does not go into `sources.json`.

**This repo is public.** Client work stays in `briefs/` and `output/`, which git ignores. They have no
backup in git.

**Never read `research/components/src/` in bulk.** 19 files, about 37K tokens. Find the component in its
`README.md`, then open that one file. They are copies; edits here never travel back.

**Structure belongs to the product repo.** Component hierarchy, routing and state come from there.

**A changed check needs both fixtures.** After editing `tools/audit.mjs`, run it with `--lane dashboard`:
`tools/fixtures/ui-bad.html` must fail, and `ui-good.html` must report 0 fail and 0 warn. Then the same for
`landing-bad.html` and `landing-good.html` (story mode), and `premium-bad.html` and `premium-good.html`, with
`--lane landing --story` and the `.json` beside each. Both premium pages hold a `data-app-window`: used properly in one, on a
section in the other.
After editing `research/transitions/moves.js`, run `landing-good.html` with `--sheets` and look at it.
