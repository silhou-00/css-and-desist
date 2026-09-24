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

// import { useRef } from 'react'
// import {
//   motion,
//   useAnimationFrame,
//   useMotionValue,
//   useReducedMotion,
//   useScroll,
//   useTransform,
//   useVelocity,
// } from 'motion/react'
// import { marquee } from '@/data/content'
//
// /**
//  * §4 — a ticker band, and the page's `scroll-marquee`.
//  *
//  * A poster's billing block, set as a ticker that the wheel drives. It creeps at
//  * a constant baseline and the reader's scroll velocity adds to or subtracts from
//  * it, so scrolling down pushes it left and scrolling back up drags it right.
//  * That reversal is the whole point: a marquee that ignores the scroll is a GIF,
//  * and a marquee that only moves when you scroll is a dead band the rest of the
//  * time.
//  *
//  * The velocity is read from Motion's useVelocity(scrollY) and smoothed with a
//  * spring — raw wheel velocity is spiky enough to make the text jitter. No scroll
//  * listener and no scrollY in state: both are banned by engine.md §6 and both
//  * would re-render this on every frame.
//  *
//  * Under reduced motion the band renders once, static, at its rest position. It
//  * is decoration and conveys no position, so it collapses completely.
//  */
//
// /**
//  * REV 4 — SPEED. The user's note was "the marquee is too fast", and the reason
//  * was a unit mismatch, not a taste call. `x` is measured in PERCENT of the
//  * track (it wraps at -50, which is one full repeat), but BASE was written and
//  * commented as if it were pixels per second. -34 meant -34 PERCENT per second,
//  * so one repeat of the billing block crossed the screen in 1.5 seconds. That is
//  * a texture, not a credit block.
//  *
//  * One repeat measures roughly 2800px at 1440, so 1 %/s is about 56px/s. -1.3
//  * lands near 73px/s, which is a poster billing block creeping, and every item
//  * is legible standing still.
//  *
//  * The scroll term had the same problem: wheel velocity reaches 3000-4000px/s,
//  * and 4000 x 4.2 x 0.02 was 336 %/s, which is what actually blurred it in the
//  * screenshot. GAIN is now set so a hard scroll adds roughly one base rate on
//  * top, and the total is clamped either way so no flick can smear the type.
//  */
// const BASE = -1.3 // percent of one repeat per second, at rest
// const GAIN = 0.0009 // percent per second, per px/s of scroll velocity
// const MAX_RATE = 9 // percent per second, absolute ceiling in either direction
//
// export function MarqueeBand() {
//   const ref = useRef<HTMLElement>(null)
//   const reduced = useReducedMotion()
//
//   const { scrollY } = useScroll()
//   const velocity = useVelocity(scrollY)
//   const x = useMotionValue(0)
//
//   // Written to only from the frame loop below, never from render.
//   const direction = useRef(1)
//
//   useAnimationFrame((_, delta) => {
//     if (reduced) return
//     const v = velocity.get()
//     if (v !== 0) direction.current = v < 0 ? -1 : 1
//
//     // One repeat of the strip is 50% of the track's width, so wrapping at -50%
//     // is seamless. The wrap is done in percent so it survives a resize.
//     const rate = Math.max(
//       -MAX_RATE,
//       Math.min(MAX_RATE, BASE + Math.abs(v) * GAIN * direction.current),
//     )
//     const move = rate * (delta / 1000)
//     let next = x.get() + move
//     if (next <= -50) next += 50
//     if (next >= 0) next -= 50
//     x.set(next)
//   })
//
//   const xPercent = useTransform(x, (v) => `${v}%`)
//
//   return (
//     <section className="marquee" id="billing" ref={ref} data-ground="ink" aria-label="Billing">
//       <div className="marquee-track">
//         <motion.div className="marquee-strip" style={reduced ? undefined : { x: xPercent }}>
//           {[0, 1].map((copy) => (
//             <div className="marquee-run" key={copy} aria-hidden={copy === 1}>
//               {marquee.items.map((item) => (
//                 <span className="marquee-item" key={`${copy}-${item}`}>
//                   <span className={/[^\x00-\x7F]/.test(item) ? 'jp' : undefined}>{item}</span>
//                   <i className="marquee-dot" aria-hidden="true" />
//                 </span>
//               ))}
//             </div>
//           ))}
//         </motion.div>
//       </div>
//     </section>
//   )
// }
