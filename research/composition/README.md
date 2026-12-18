# research/composition

> **Historical note.** This study was written about the style packs that this repo used to hold (tag
> `v1-presets`). Where it says "the packs", "the engine" or a ROUTER gate, read it as the reason they
> were replaced. The measurements, the genre split and the section vocabulary still apply.

Why generated pages read as *forced* when every individual rule is satisfied — and what the
professional reference class actually does differently. Measured, not asserted: every number here
comes from `probes/`, which you can re-run.

Built 2026-09-22 from a live comparison of `cosmic-pk` against 12 professional sites.

| file | what it holds |
|---|---|
| `section-vocabulary.md` | the 22 section archetypes a page is assembled from — the thing the packs never had |
| `pinning-and-staging.md` | how the experience genre actually gets its feel: pin, mask, scrub |
| `grounds-and-rhythm.md` | full-bleed ground changes as section punctuation |
| `evidence.md` | the raw probe output, the sample, and the measurement bugs found along the way |
| `probes/*.mjs` | re-runnable Playwright probes |

---

## The finding

**The catalogue is a filter, not a generator.**

Every style pack is built from a `## banned` list derived from source articles. A banned list stops
bad output; it does not produce good output. Given tokens, bans and no composition vocabulary, an
agent invents layout — and invented layout is exactly what reads as *trying hard*.

Three measurements make this concrete. Against `cosmic-pk`:

| | cosmic-pk | professional range |
|---|---|---|
| distinct full-width grounds | **0** | 1–10 |
| elements with changing `clip-path` | **0** | 0–19 |
| pinned / sticky elements | 8 | 9–32 |
| page length | 25.6 vp | 5–13 vp (marketing) · 10–77 vp (experience) |
| display typeface | Inter Variable | a licensed face, every single site |

`grounds: 0` is the sharpest. Across 25 viewports there is not one full-bleed background change, so
nothing reads as *a section*. Content floats in one continuous field and the generous spacing — which
the pack asked for — reads as emptiness rather than composition.

## The second finding: we routed around the generators

`taste/`, `kowalski/` and `impeccable/` used together are known to produce good work. This catalogue
was built to supersede them, and then excluded them from the build path:

- `ROUTER.md` Gate 2, `new build`: **"Not `design-taste-frontend` — the engine supersedes its
  sections 0-4, 6-9, 13-14."**
- `high-end-visual-design` and `emil-design-eng` are not routed on a build at all.

What is in the skills we bypassed:

| skill | sections |
|---|---|
| `high-end-visual-design` | §3 **Creative Variance Engine** · §4 Haptic Micro-Aesthetics · §5 **Motion Choreography** |
| `emil-design-eng` | Animation Decision Framework · Spring Animations · CSS Transform Mastery · **clip-path for Animation** · Stagger Animations |

Those are generative — they produce variety and choreography. Ours are corrective. The vendor packs
answer *"what should this do?"*; our packs answer *"what must this not do?"* Both are needed, and
the build path currently loads only the second.

`clip-path for Animation` is the plainest example: it is the exact technique `cosmic-pk` scores zero
on, sitting in a skill the router does not load on a build.

## What to change

1. **Give the packs a composition layer.** `section-vocabulary.md` supplies the archetypes; a page
   is assembled from them rather than invented.
2. **Put the generators back on the build path.** `high-end-visual-design` for variance,
   `emil-design-eng` for motion craft. The pack's `## banned` list still outranks them, so the
   filter survives — it just stops being the only input.
3. **Raise `DESIGN_VARIANCE`.** It is a 1–10 dial in `engine.md` §2 and nothing ever pushes it off
   baseline.
4. **Budget a typeface.** Inter is the tell.

## The genre split — read this before using any number here

Two profiles, and they have opposite targets. **The axis is what the page revolves around**, not how
big the company is or whether something is being sold.

### `marketing` — the page revolves around the information it shows

Dashboards, portfolios, product pages, docs, pricing, admin views, landing pages. **The content is
the point.** A user came here to *find something out*.

*Do not read the label too narrowly: a dashboard is `marketing` under this definition. Nothing is
being advertised — the page is simply content-led.*

**This is not a ban on motion.** `marketing` says motion is **subordinate**, not absent. A number
that counts up, a chart that draws in, a project card that lifts and masks on hover, a section that
reveals as it arrives — all correct here, and often what separates a good data page from a dead one.
The rule is hierarchy, not quantity:

> Motion **serves** the content — it reveals it, orders it, directs attention to it.
> It never delays access to it, obstructs it, or competes with it for the eye.

The failure mode is a dashboard where you wait for an animation before you can read a number.

| | target |
|---|---|
| length | 5–14 viewports |
| grounds | 2–4 |
| pinned | 0–16 |
| motion | subordinate — reveals, count-ups, chart draws, hover craft. Nothing that gates reading |
| craft goes into | typography, section clarity, scan order, density |

Reference: Goji Labs (7.9 vp, minimal), **drakedesign — a portfolio at 7.7 vp with 16 pinned
elements and 13 animations**, admove (13.6 vp, 9 pinned), studio-job, damngoodbrands.

### `experience` — the page revolves around how it moves

Film and product launches, brand pieces, agency showreels, anything where the scroll transitions
**are** the substance rather than decoration. More UI than UX. **Strip the motion and the page stops
having a reason to exist.**

| | target |
|---|---|
| length | 7–77 viewports |
| grounds | 2–10 |
| pinned | **16–32** |
| motion | masking, scrubbing, pinned staging — the motion IS the content |
| craft goes into | staging, timing, what is held and when |

Reference: motion.zajno, lenis.dev, koto.studio.

### The test

> **Strip every animation. Is the page still doing its job?**
>
> Yes → `marketing`. The content carried it; motion was serving.
> No → `experience`. The motion was the product.

The test settles **hierarchy, not quantity.** Passing it does not mean the page should be still — a
portfolio in this bucket runs 16 pinned elements. It means that when motion and content compete,
content wins.

Answer it in the brief, out loud, before any other decision. Averaging the two profiles is how a
page ends up as neither — `cosmic-pk` is an `experience` brief built to `marketing` motion targets
at `experience` length: 25.6 viewports, 8 pinned, 0 masks.
