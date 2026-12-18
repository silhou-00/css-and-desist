# research/components

Components that already exist, replicated, with their sources — so the next build finds a solved
archetype instead of inventing one.

**Every file in `src/` is commented out.** They are reference, not build input — design-maxxing has
no React, no Tailwind and no bundler, so live `.tsx` would break any typecheck or lint the repo
later grows. Each carries a banner naming its source. To use one: copy it into a product repo,
strip the `// ` prefixes, re-token the surface.

**Read this file. Do not read `src/`.** The 19 files under `src/` total 3,135 lines (~37K tokens).
They are here so a component is *findable*, not so it is *loaded*. Same rule as `modules.html`: open
one only when you are building that specific component, and open only that one.

| file | what it holds |
|---|---|
| `registry.md` | the five libraries, their endpoints, and the install-vs-replicate rule |
| `src/example-one/` | 13 replications — an `editorial` pack build in the `experience` genre |
| `src/example-two/` | 6 replications — a `swiss` pack build in the `marketing` genre |

Nothing here is a dependency. design-maxxing has no React, no Tailwind and no `components.json` —
these are read-only snapshots copied out of two product repos on 2026-09-25. The originals stay
where they are; edits here never travel back.

A component earns an entry **when something implements it**. An unbuilt archetype is not listed.

---

## The catalogue

`genre` is which profile the component serves — see `research/composition/README.md`. `exp` is
motion-led staging, `mkt` is content-led. Components marked `both` change register depending on
what they are given.

### Masking and staging — the `experience` inventory

These six are the measured gap. `probes/probe-motion.mjs` puts cosmic-pk at **0 changing
`clip-path`** against zajno's 19, and an `experience` page wants pinned counts of 16–32. This is where those
numbers come from.

| component | source | mechanism | genre |
|---|---|---|---|
| `example-one/world-section.tsx` | source library | a `circle()` clip that scales on scroll, so a full-bleed plate is *opened* rather than faded up | exp |
| `example-one/plate-stack.tsx` | source library | three plates `position: sticky` at stepped top offsets; each arrival pushes the last back, scaled and dimmed, ending as a visible deck | exp |
| `example-one/iris-section.tsx` | source library · behaviour only | an iris that opens, **holds**, and closes — the hold is the whole point | exp |
| `example-one/coda.tsx` | source library · behaviour only | per-line box reveal, each line in its own clipped box | exp |
| `example-one/gallery.tsx` | source library | four-column parallax, columns at differing rates; twelve plates cycle to fill sixteen slots | exp |
| `example-one/blur-passage.tsx` | source library | progressive blur scrubbed by scroll on a held stage | exp |

### Text in motion

| component | source | mechanism | genre |
|---|---|---|---|
| `example-one/cast-section.tsx` | source library | each row's start offset is a function of its distance from the set's centre; all resolve to alignment at the same instant | exp |
| `example-one/scrubbed-text.tsx` | source library | word-by-word scrub fill, segmented with `Intl.Segmenter` so punctuation and spaceless scripts survive | both |
| `example-one/marquee-band.tsx` | source library · SVGator kinetic type | a ticker the wheel drives — velocity-bound and **reversible** | exp |

### Content-bearing — the `marketing` inventory

| component | source | mechanism | genre |
|---|---|---|---|
| `example-two/card-split-accordian.tsx` | watermelon | the open item pulls away from its neighbours with a gap and closes its own box; neighbours cap their open edge | mkt |
| `example-two/expandable-event-card.tsx` | watermelon | shared-layout morph — matching `layoutId` grows the clicked card into a centred panel and back | mkt |
| `example-two/github-activity.tsx` | rare-ui | contribution grid, one API call | mkt |
| `example-two/grid-reveal.tsx` | rare-ui | progressive grid reveal with caption and duration state (684 lines — the largest here) | mkt |
| `example-one/figures.tsx` | source library | count-up **bound to scroll position, not a timer** — scroll back and the numbers run backwards | mkt |
| `example-one/staff-section.tsx` | obsidianui Grid Lift | rows rise at unequal rates, so the block arrives sheared and resolves flush | mkt |
| `example-one/trailer.tsx` | source library | magnetic play button into a modal | both |

### Edge and infrastructure

| component | source | mechanism | genre |
|---|---|---|---|
| `example-two/edge-blur.tsx` | source library | four stacked layers, each blurred more and masked to a narrower band nearer the edge; a final layer fades to the page colour | both |
| `example-two/page-blur.tsx` | source library | drives `edge-blur` from two `IntersectionObserver`s on sentinels | both |
| `example-one/smooth-scroll.tsx` | source library, its own deps | Lenis wiring — the source component declares Motion **and** Lenis, so the dependency arrived with it | both |

---

## One source, solved twice

The most useful entry in the catalogue is the one source that was solved two different ways.

| | `example-one/blur-passage.tsx` | `example-two/edge-blur.tsx` + `page-blur.tsx` |
|---|---|---|
| pack | editorial | swiss |
| genre | experience | marketing |
| device | blur depth scrubbed by scroll on a held stage | 4 stacked mask layers at a container edge, sentinel-driven |
| props | — | `edge` · `size` · `maxBlur` · `color` |

The library's own version is a single `ProgressiveBlur`: one file, props
`backgroundColor` / `position` / `height` / `blurAmount`. **Neither replication resembles it, and
both are better than it.** That is the standard — replication re-derives the mechanism against the
target's pack and genre. A replication that matches its source byte-for-byte was an install that
should have been declared as one.

## What the notes in `src/` are for

Every file carries a header saying what was kept, what was dropped, and which pack rule forced it.
They are the record of the gate working, and they are worth reading **when you open that one file**:

> *"Theirs rotates the card and counter-rotates the image inside it, on a `rounded-4xl` panel. Both
> of those are out here: `editorial` bans rounded imagery outright, and its `## banned` list also
> bans CARDS. That is a real collision and the pack wins."*
> — `example-one/plate-stack.tsx`

> *"That reference library MAY be installed under this project's rules — but it earns nothing here: the whole component is four lines of `useTransform` and adding a dependency
> for that would be worse than writing it."*
> — `example-one/staff-section.tsx`

That second one is the install lane declining itself, and it is usually the right call for anything
under about ten lines.

## Dropped on purpose

A 3D perspective ramp appears in the source repo's mapping table but no longer in the build — `premise.tsx` was rewritten at rev 5 and the stepped reel that carried it is gone. Table-only
entries are not catalogued; a citation is not an implementation.
