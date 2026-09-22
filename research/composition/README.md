# research/composition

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

The reference class divides in two, and they have opposite motion profiles:

- **Marketing / conversion** (Goji Labs, studio-job, museumofmoney, damngoodbrands): 5–13 viewports,
  near-zero animation, 1–4 grounds. The craft is typography and section rhythm.
- **Experience / showcase** (zajno, lenis.dev, koto, drakedesign): 7–77 viewports, 16–32 pinned
  elements, masking and scrubbing. The craft is staging.

`cosmic-pk` is aiming at the second and built like neither. Do not average the two profiles —
picking the genre is the first decision, and it changes every target in these files.
