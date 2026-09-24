// ==========================================================================
// REFERENCE ONLY — commented out on purpose. Not build input.
//
// Context    : editorial · experience
// Catalogue  : research/components/README.md
//
// design-maxxing has no React, no Tailwind and no bundler. This file does not
// compile here and nothing imports it. It is kept so the mechanism is findable.
// To use it: copy into a product repo, strip the '// ' prefixes, re-token the
// surface against that repo's pack. Keep the licence note where one applies.
// ==========================================================================

// import { useEffect } from 'react'
// import Lenis from 'lenis'
// import { setLenis } from '@/lib/smooth-scroll'
//
// /**
//  * Smooth scroll, once, for the whole page.
//  *
//  * WHY IT IS HERE NOW. Rev 2 shipped native scroll after checking that the scrub
//  * did not visibly step. That check was honest and the conclusion was wrong for
//  * this page: it now runs ~22 scroll-bound sections, and the gallery is a
//  * replication of the reference, whose own declared dependencies are Motion AND Lenis.
//  * Multi-column parallax is exactly where a wheel notch's discrete jump shows —
//  * four columns advancing by different multiples of the same delta turn one
//  * 100px notch into 115px, 340px, 340px and 280px of simultaneous motion, and
//  * the eye reads that as four separate stutters rather than one.
//  *
//  * INTEGRATION — the four things this has to cooperate with, and how:
//  *
//  *   Motion's useScroll   Lenis performs a REAL scroll (window.scrollTo), it does
//  *                        not fake one with a transform on a wrapper. So the
//  *                        document's scrollTop is still the source of truth and
//  *                        every useScroll / useTransform on the page keeps
//  *                        working untouched. This is the single most likely thing
//  *                        to break silently, and it is why `wrapper` is left at
//  *                        its default of window rather than pointed at a div.
//  *   the overture's lock  calls lenis.stop() / lenis.start() via lib/smooth-scroll,
//  *                        instead of relying on preventDefault alone — Lenis has
//  *                        its own wheel listener and would otherwise keep
//  *                        scrolling a page the overture believes is locked.
//  *   scroll-rail's jump   routes through scrollToElement(), which prefers
//  *                        lenis.scrollTo over scrollIntoView. Two smooth-scroll
//  *                        systems animating the same value fight every frame.
//  *   scrollIntoView       same. There is exactly one other caller and it was
//  *                        converted with the rail.
//  *
//  * REDUCED MOTION. Lenis's own respectReducedMotion (default true) only forces
//  * lerp to 1. That is not enough here: the whole point of the setting is that the
//  * page should not interpose itself between the wheel and the scrollbar at all,
//  * so no instance is constructed and the browser's native scrolling is left
//  * completely alone.
//  *
//  * lerp 0.09 rather than the 0.1 default. Slightly heavier, which suits a film
//  * page; anything below about 0.06 reads as lag rather than as weight.
//  */
// export function SmoothScroll() {
//   useEffect(() => {
//     if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
//
//     const lenis = new Lenis({
//       lerp: 0.09,
//       wheelMultiplier: 1,
//       // Touch is left native. syncTouch on a page this long costs more than it
//       // returns, and iOS momentum is already what a reader expects.
//       syncTouch: false,
//       // The trailer modal is a scroll container of its own; Lenis must not
//       // swallow wheel events inside it.
//       prevent: (node) => node.closest?.('[data-lenis-prevent]') != null,
//     })
//
//     setLenis(lenis)
//     document.documentElement.classList.add('has-lenis')
//
//     let frame = 0
//     const raf = (time: number) => {
//       lenis.raf(time)
//       frame = requestAnimationFrame(raf)
//     }
//     frame = requestAnimationFrame(raf)
//
//     return () => {
//       cancelAnimationFrame(frame)
//       lenis.destroy()
//       setLenis(null)
//       document.documentElement.classList.remove('has-lenis')
//     }
//   }, [])
//
//   return null
// }
