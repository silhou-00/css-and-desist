# Smooth Scroll (and scroll-jacking)

> Not a technique — a **modifier** applied to every other technique on the page. It changes how
> scrolling itself feels, and it is the single most consequential decision in this folder.

**Binding:** n/a · **Mechanism:** JS interception of wheel/touch events (Lenis, ScrollSmoother)
**Cost:** medium and page-wide · **Risk:** the highest here

## What it is

The browser's native scroll moves the page 1:1 with the input device. Smooth-scroll libraries
intercept that input and interpolate towards the target, adding inertia and easing.

The reason people add it is real: **it makes scrubbed animations look better.** Native wheel scroll
arrives in discrete jumps, so a scrubbed animation advances in steps. Lerped scroll produces
in-between values, so the animation flows. Every award-site look depends on this.

The reason to be careful is also real: you have replaced a core browser behaviour that the user
already knows how to operate.

## Lenis — what it actually does

Lenis is the current default. From its own README:

- **"Runs on native scroll"** — it wraps the browser's scroll rather than replacing the scroll
  container, so `position: sticky`, anchor links and accessibility keep working. This is the main
  reason it superseded Locomotive Scroll.
- Zero dependencies, a few KB, adapters for React, Vue and Framer.
- Built to drive WebGL scenes, GSAP ScrollTrigger and parallax from one loop.

```js
const lenis = new Lenis({ autoRaf: true });
```

Wiring it to GSAP is the standard combination:

```js
const lenis = new Lenis();
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
```

Settings that matter most: `lerp` (0.1 default — interpolation intensity), `duration` (1.2s, ignored
if `lerp` is set), `orientation`, `syncTouch`, and `prevent` / `data-lenis-prevent` for excluding
modals and nested scrollers.

## The documented limitations

Straight from the Lenis README, because these decide projects:

- **No support for CSS scroll-snap.** You must use `lenis/snap` instead.
- **Capped to 60fps on Safari**, and 30fps in low-power mode.
- **Smooth scroll stops working over iframes**, since they do not forward wheel events.
- `position: fixed` lags on pre-M1 macOS Safari.
- Nested scroll containers need explicit configuration — `allowNestedScroll: true` works but checks
  the DOM tree on every scroll event, which has a performance cost; `data-lenis-prevent` is the
  cheaper fix.
- Anchor links are **disabled by default** — you must pass `anchors: true`.

## Accessibility

Lenis handles the most important part properly, by default:

> "By default, Lenis honors the user's `prefers-reduced-motion` setting: when it is set to `reduce`,
> smoothing is disabled (`lerp` is forced to 1 so the scroll tracks the input device 1:1, ignoring
> duration/easing) and programmatic scrolls (`scrollTo`, anchor links) jump instantly to their
> target."

`respectReducedMotion: false` exists and the docs mark it **"(not recommended)"**. Do not set it.

What is still on you:

- **Scroll velocity and distance stop matching the input device.** For users with vestibular
  sensitivity, inertia is itself the problem, and `prefers-reduced-motion` is the only signal you
  get. Honour it.
- **Find-in-page, screen magnifiers and "scroll to top" gestures** behave differently once scroll is
  interpolated. Test them.
- **Never disable scrolling to run an animation.** Section-locking ("you cannot leave until the
  sequence finishes") is the version of scroll-jacking that draws genuine complaints.

## The honest recommendation — the scrub test

**Measured, 2026-09-22:** of 13 professional sites probed, **2 load Lenis** — `motion.zajno.com`
and `lenis.dev` itself. Both are the most scrub-dense pages in the sample; zajno has 234 elements
whose transform changes between two scroll depths. Goji Labs, koto.studio, drakedesign,
studio-job, admove, museumofmoney and damngoodbrands ship none. See
`../../composition/evidence.md`.

So the rule is not prestige, and it is not "never". It is **scrub density**:

> Native wheel scroll arrives in discrete jumps, so a scrubbed animation advances in steps.
> Interpolated scroll supplies the in-between values. **If you can see the steps, Lenis removes
> them. If you cannot, it is a dependency that buys nothing.**

- **A page of reveals and one pinned hero** → native scroll. Adding Lenis costs you native
  behaviour, CSS `scroll-snap`, a Safari 60fps cap, and iframe breakage, for no visible gain.
- **A page where half the content is scrubbed** → the steps are visible. Add it.

Check before adding: build the effect on native scroll first and look at it. This is a two-minute
test and it settles the question for that page.

**An earlier version of this file said "Default: no smooth scroll."** That was too strong — it
read as a ban rather than a test, and the reference class does use Lenis where the work warrants
it. The scrub test above replaces it.

### Dialling the feel

The thing to reach for when the scroll is the right idea but the wrong weight:

```js
const lenis = new Lenis({
  lerp: 0.1,            // interpolation per frame — THE feel dial.
                        // lower = heavier/laggier (0.05 syrupy), higher = nearer native (0.2)
  duration: 1.2,        // seconds to settle. IGNORED when lerp is set — use one or the other
  wheelMultiplier: 1,   // ground covered per wheel notch
  touchMultiplier: 1,
  easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
});
```

Set `lerp` **or** `duration`, never both.

## Interaction with the styles

This modifier is the clearest style conflict in `../compatibility.md`. Brutalism's whole argument is
that the browser's honest defaults are the design; adding inertia to a brutalist page is a
contradiction in terms. Minimalism and Swiss have the same objection more quietly.

## Specimen

Deliberately absent from `../specimens/index.html` — the specimen is dependency-free, and adding
Lenis would change the feel of all twelve techniques at once, which is exactly the point being made
here.
