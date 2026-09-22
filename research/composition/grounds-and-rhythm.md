# Grounds and rhythm

A **ground** is a full-width background colour. Changing it is how a page says *a new section starts
here*. It is the cheapest structural signal there is and `cosmic-pk` has none.

## The measurement

Distinct full-width background colours per page, counted on elements wider than 90% of the viewport
and taller than 200px:

| site | grounds |
|---|---:|
| motion.zajno.com | 10 |
| Goji Labs | 4 |
| studio-job | 4 |
| admove.ai | 3 |
| museumofmoney | 3 |
| koto / polkadot | 2 |
| drakedesign | 2 |
| **cosmic-pk** | **0** |

Zero, across 25.6 viewports. One continuous `#faf7f2`-ish field from top to bottom, with images
placed in it. Nothing is bounded, so nothing is a section — and the generous spacing the pack asked
for reads as *emptiness* rather than as breathing room, because there is no edge for it to breathe
against.

This is the single highest-value fix in this folder and it is a handful of CSS.

## The pattern

Professional pages alternate. Goji Labs, top to bottom: **white** hero → **black** stat band →
**white** case studies → **black** tech stack → white. Each change is full-bleed, edge to edge, and
each one lands exactly on a section boundary.

```css
/* two grounds is enough to make a page legible */
.section          { padding-block: clamp(5rem, 12vh, 10rem); }
.section--ink     { background: var(--ink);   color: var(--paper); }
.section--paper   { background: var(--paper); color: var(--ink); }
```

Rules that hold across the sample:

**Full-bleed, always.** A ground that stops at the container gutter is a card, not a ground. It
spans `100vw`.

**Land it on a section boundary.** A ground change mid-section reads as a rendering error. This is
the same idea as the theme-lock in `engine/preflight.md` — one theme per section, no flips
mid-scroll.

**2–4 for a marketing page.** 10 is zajno, a 77-viewport experience piece. Below 2 the page has no
punctuation.

**Alternate, do not gradient.** The change is a hard edge between sections, not a blend. A gradient
across the boundary destroys the very signal you are adding.

**Invert the whole section.** A dark ground with light text, including its eyebrows, rules and
borders. Half-inverted sections are the most common way this goes wrong — a dark band with the
body colour unchanged reads as a mistake.

## Rhythm beyond colour

Ground changes are the coarsest signal. Two more, both measurable:

**Density alternation.** A dense section (a stat row, a logo wall, a bento grid) next to a sparse
one (a single pull quote, one full-bleed image) creates rhythm without any colour change. Four
equally dense sections in a row is the uniform rhythm `editorial` bans.

**Width alternation.** Contained → full-bleed → contained. `engine/preflight.md` already requires
≥4 layout families across 8 sections; ground and width changes are two of the cheapest families to
vary.

## The check

`engine/audit.mjs` now counts grounds. Thresholds:

- **FAIL** — a page over 4 viewports with 0 grounds
- **WARN** — over 8 viewports with only 1

Run it against any built page:

```
node D:/GithubRepo/design-maxxing/engine/audit.mjs http://localhost:5173 --pack <name>
```

## Sources

- `probes/probe-stack.mjs`, run 2026-09-22 — the ground counts above
- Goji Labs, studio-job, motion.zajno, koto.studio — section rhythm observed directly
- Refero's Apple entry, on the same idea in prose: *"alternates seamless white storytelling
  sections with #f5f5f7 feature bands"*
