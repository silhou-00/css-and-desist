# Pinning and staging

How the experience genre actually gets its feel. Not motion volume — **staging**: holding content
still while the scroll does something to it.

## The measurement

Two sites in the sample feel expensive and barely animate at all:

| site | vp | transforms changing | clip-path changing | **pinned / sticky** |
|---|---|---|---|---|
| koto.studio / polkadot | 10 | **1** | 0 | **19** |
| drakedesign.work | 7.7 | **7** | 2 | **16** |
| motion.zajno.com | 77.1 | 234 | 19 | **32** |
| lenis.dev | 42.1 | 10 | 0 | 10 |
| admove.ai | 13.6 | 5 | 0 | 9 |
| **cosmic-pk** | 25.6 | 12 | **0** | **8** |

Koto is the instructive one. **One** element changes transform across the whole page, and it still
reads as a premium piece — because **19 elements are pinned**. The effect is composition held in
place, not things flying around.

Cosmic-pk has the profile of a long document: content enters, sits, leaves. Nothing is ever *held*.

## The three moves

### 1. Pin — hold a stage while the page scrolls past

`position: sticky` on a stage inside a tall parent. The parent's height is the scroll budget; the
stage stays put and its contents change.

```css
.stage-wrap { height: 260vh; position: relative; }
.stage      { position: sticky; top: 0; height: 100vh;
              display: grid; place-items: center; overflow: clip; }
```

This is the single highest-leverage change available to `cosmic-pk`. A full-bleed image that is
*pinned* while its caption scrolls over it reads completely differently from the same image
scrolling past at page speed.

**Budget:** the experience genre runs 16–32 pinned elements per page. Below ~10 the page reads as a
document.

### 2. Mask — reveal by shape, not by opacity

`clip-path` is the difference between "it faded in" and "it was uncovered". Zajno animates 19 of
them; cosmic-pk animates zero.

```css
/* the reveal that reads as craft rather than as a default */
@keyframes uncover { from { clip-path: inset(0 100% 0 0) }
                     to   { clip-path: inset(0 0 0 0) } }
```

`emil-design-eng` has a whole section — **"clip-path for Animation"** — and it is not on the build
path. That is where to get the technique properly.

**Note the cost:** `clip-path` is paint-level, not composited. Fine on a handful of hero elements,
wrong on a list. Pair it with `transform` on the same element so the motion itself stays cheap.

### 3. Scrub — bind progress to scroll position

The playhead is the scroll offset, not a clock. This is what makes a pinned stage feel *driven*
rather than triggered.

Every one of the 12 sites measured does this in **JavaScript**. Zero use CSS scroll-driven
animations. See `../scroll/techniques/` for the technique files and `evidence.md` for the number.

## Where Lenis belongs

Two of twelve sites load it: `motion.zajno.com` and `lenis.dev` itself. Both are the most
scrub-dense pages in the sample — zajno has 234 elements whose transform changes between two scroll
depths.

**The test is scrub density, not prestige.** Native wheel scroll arrives in discrete jumps, so a
scrubbed animation advances in steps. Interpolated scroll produces the in-between values. If the
page has one pinned hero and some reveals, native scroll is fine and Lenis is a dependency that
buys nothing. If half the page is scrubbed, the steps are visible and Lenis is what removes them.

Speed and weight — the thing to reach for when the feel is wrong:

```js
const lenis = new Lenis({
  lerp: 0.1,            // interpolation per frame. LOWER = heavier, more lag. 0.05 is syrupy,
                        // 0.2 is nearly native. This is the main feel dial.
  duration: 1.2,        // seconds to settle. Ignored entirely when lerp is set — pick one.
  wheelMultiplier: 1,   // distance per wheel notch. >1 covers ground faster.
  touchMultiplier: 1,
  easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
});
```

`lerp` is the one that answers "control how fast or slow the scroll is". Set `lerp` **or**
`duration`, never both.

Non-negotiables, from Lenis's own docs: it honours `prefers-reduced-motion` by default — leave
`respectReducedMotion` alone. It does not support CSS `scroll-snap` (use `lenis/snap`). It is
capped at 60fps on Safari and dies over iframes.

## What to build, in order

1. **Pin something.** One full-bleed stage. Measure the pinned count before and after.
2. **Mask one reveal.** A single hero `clip-path` uncover beats twenty fades.
3. **Scrub the pinned stage.** Now the scroll is doing work.
4. **Add Lenis only if step 3 visibly steps.** Check first; it is a dependency.

## Sources

- `probes/probe-motion.mjs`, run 2026-09-22 — the table above
- `lenis.dev` and the Lenis README — options, limitations
- `kowalski/.agents/skills/emil-design-eng/SKILL.md` — clip-path, transforms, springs, stagger
