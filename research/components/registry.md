# Component registries

Where component code comes from, and what you are allowed to do with it. Read when a section
is shaped like a known component and the archetype you need is not already in `README.md`.

**Every command here is handoff text.** design-maxxing has no React, no Tailwind and no
`components.json` — `package.json` holds Playwright and nothing else. Commands are emitted into the
product repo's `DESIGN.md` for *that* repo to run. Never run one here; there is nothing to install
into.

## The libraries

| library | index | registry endpoint | lane |
|---|---|---|---|
| obsidianui | `obsidianui.dev/components#component-gallery` | `https://www.obsidianui.dev/r/{name}.json` | install |
| watermelon | `ui.watermelon.sh/home` | `https://ui.watermelon.sh/r/{name}.json` | install |
| bklit | `bklit.com/docs/installation` | `https://bklit.com/r/{name}.json` | install |
| rareui | `rareui.com/components` | GitHub-namespaced, no JSON URL | install |
| a fifth source library | `local-sources.md` | see that file | see that file |

Install form for the first three:

```
npx shadcn@latest add https://www.obsidianui.dev/r/text-stream.json
```

rareui is namespaced rather than a URL:

```
npx shadcn@latest add swamimalode07/rare-ui/grid-reveal
```

A fifth source library is recorded in `local-sources.md`, with its own handling notes.

**Verification status, stated plainly.** The obsidianui, watermelon and bklit endpoints were probed
and returned 200 with full `content` (`text-stream`, `draggable-marquee`, `budget-card`,
`area-chart`). The rareui command form comes from its docs; no raw endpoint was resolved. Do not
present it as tested.

## Replicate exactly, then re-token

**Do not paraphrase a component.** The quality of a good one lives in details that do not survive
being described: the easing curve, the stagger offsets, the hover / focus / disabled states, what
happens mid-transition. "Inspired by the technique" reliably produces something vaguely like the
thing and good at none of it — the same failure mode as every other abstract instruction in this
repo.

The method that works, and the one these libraries are built for:

> **Copy the mechanism verbatim. Re-token the surface.**
> Structure, timing and states come across unchanged. Colours, radii, type and spacing are swapped
> for the pack's tokens. That substitution is the one a shadcn-style component is designed to accept,
> so fidelity and pack coherence are not in tension.

| source | licence | verified |
|---|---|---|
| [Watermelon UI](https://ui.watermelon.sh) | **MIT** — `github.com/WatermelonCorp/watermelon-platform` | 2026-09-24 |
| [Obsidian UI](https://www.obsidianui.dev/components) | **MIT** — `gitlab.com/Atharvsinh-codez/ObsidianUI` | 2026-09-24 |
| [Rare UI](https://www.rareui.com/components) | ships via `shadcn CLI` — copy-in is the distribution model | 2026-09-24 |
| [React Bits](https://reactbits.dev) | already the source of `section-vocabulary.md`'s archetypes | — |

**Record the source and licence in the brief**, and keep any MIT notice in the file header. It costs
a comment line and it is how a future revision finds the original when the component needs updating.

**Check the licence before copying anything not on that list.** Not every component site permits
reproduction — some explicitly forbid it in their terms while showing the source on the page. A
library being viewable is not a licence. If the terms forbid copying, it is reference only,
whatever the component looks like.

**A pro item is the exception this rule warns about.** With no code served there is nothing to copy
verbatim, so behaviour-description is forced. Treat it as the weaker path, not an equivalent one —
`iris-section.tsx` and `coda.tsx` were built that way because there was no alternative, not because
it was preferred.

## The procedure

1. **Open** the component on its index and watch it.
2. **Read the source** — registry JSON if free, the live page if pro.
3. **Name the mechanism in one line**, then copy it verbatim. If you cannot name it you have not
   understood it yet, and what follows will be a paraphrase — the failure the rule above describes.
4. **Re-token the surface** against the product's `DESIGN.md`. No zinc, no hex, no `rounded-4xl`
   carried over. Structure, timing and states come across unchanged.
5. **Write it into the product repo** with a header saying what was kept, what was dropped, and
   which rule forced it. No `registries` entry.

The brief and the product's `DESIGN.md` outrank the source component. When they collide, say so out loud in the
header rather than splitting the difference — `plate-stack.tsx` is the worked example.

## The cap

**Three library components a page, chosen before the build.** Start with `README.md`. If nothing there
fits, look one up by name:

```
node D:/GithubRepo/design-maxxing/tools/parts.mjs list bklit gauge
node D:/GithubRepo/design-maxxing/tools/parts.mjs show bklit gauge-chart
```

It covers bklit, obsidian and watermelon, prints the source, and installs nothing. Do not go back for
more once the build has started: browsing five libraries per section turns a design job into a shopping
trip, and the result is a page assembled from other people's decisions.

Decline the install lane for anything trivial. A component that is four lines of `useTransform` does
not justify a dependency — see `staff-section.tsx`, which declines an install it was entitled to make.

## Pattern references are a different thing

React Bits, Framer's marketplace, Wix templates, refero and SVGator are **not** code sources. They
are where section archetypes and motion vocabulary come from, and they live in
`research/composition/section-vocabulary.md`. Do not install from them; do not replicate from them.
Look, name the archetype, then build it in the product's own style.

Lenis and GSAP are runtime libraries, not component sources.
