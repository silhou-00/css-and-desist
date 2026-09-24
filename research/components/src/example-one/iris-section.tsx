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
// import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from 'motion/react'
// import { ImageCredit } from '@/components/image-credit'
// import { moon } from '@/data/content'
//
// /**
//  * §18 — an iris that opens, holds, and closes on a full-bleed plate.
//  *
//  * The only section on the page whose mask runs the other way. Everywhere else a
//  * clip opens and leaves the image standing; here the aperture opens to full and
//  * then shuts back down to a disc, because the beat is her being taken away and a
//  * reveal that ends by uncovering everything would say the opposite.
//  *
//  * Replicated in behaviour from a paid reference component ("Image reveal").
//  * Its source is behind a paywalled registry that returns HTTP 401 and that was
//  * not circumvented: what is reproduced is the described behaviour and the name,
//  * written here from scratch as a `circle()` on a full-bleed plate.
//  *
//  * The disc is a CLIP over a photograph, not a CSS-drawn moon. ROUTER Gate 2.5 —
//  * matter is a raster; the aperture is chrome acting on it.
//  *
//  * `circle()` is paint-level, so the plate also carries a transform (it drifts
//  * and scales through the pin) to keep the motion composited.
//  */
// export function MoonSection() {
//   const ref = useRef<HTMLElement>(null)
//   const reduced = useReducedMotion()
//
//   // REV 4: was ['start end', 'end start']. Same offset bug as the premise — see
//   // the note there. The pin's own range is start/start to end/end.
//   const { scrollYProgress } = useScroll({
//     target: ref,
//     offset: [0, 1], // see the note in premise.tsx — NOT ['start start','end end']
//   })
//
//   // open, hold, close. The hold is deliberate: a mask that turns round the
//   // instant it arrives reads as a glitch rather than as a decision.
//   //
//   // REV 4 — "this section's image is not centered properly." It was cropped off
//   // the right edge, and the cause was arithmetic, not art direction. A
//   // percentage radius on `circle()` resolves against
//   // sqrt((w² + h²) / 2) of the ELEMENT's box, and the element was the full
//   // stage: at 1440x900 that is 1201px, so `circle(34% at 72% 50%)` put the
//   // centre at x=1037 with a 408px radius and the right edge of the disc at
//   // 1445 — five pixels past the viewport. It got worse as the window widened.
//   //
//   // The fix is to stop making the disc a fraction of the viewport. `.moon-plate`
//   // is now a SQUARE element in the stage's right column (see rev3.css), so the
//   // reference length is simply its own side, `at 50% 50%` really is its centre,
//   // and any radius under 50% is provably inside the box at every width.
//   //
//   // The aperture never starts from a dot. A section only reaches progress 0 at
//   // the frame its stage BECOMES pinned, so whatever the progress-0 state looks
//   // like is also what the reader sees for the whole of the section's entry.
//   // With the disc at 8% and the type faded out, that entry frame was a kicker
//   // and a 100px dot in 900px of near-black — content floating in a field, which
//   // is the exact fault the look pass exists to catch. So: the type is simply
//   // present, the disc starts at a third of its width, and the iris carries the
//   // section on its own.
//   const radius = useTransform(scrollYProgress, [0, 0.3, 0.72, 0.96], [30, 46, 46, 18])
//   const clipPath = useMotionTemplate`circle(${radius}% at 50% 50%)`
//   // The plate is 297.jpg, whose full moon sits in the TOP third of the square.
//   // The disc only ever shows the middle of the element, so the image is pushed
//   // down at the start of the pin and drifts up through it: the aperture opens on
//   // the plate and settles on the figures under it. The travel is kept
//   // inside the scale overflow (at 1.3 there is 15% of slack on each edge, so
//   // +13% never exposes one) so no frame of this shows a cut edge.
//   const plateScale = useTransform(scrollYProgress, [0, 0.9], [1.3, 1.12], { clamp: true })
//   const plateY = useTransform(scrollYProgress, [0, 0.9], ['13%', '-3%'], { clamp: true })
//
//
//   return (
//     <section
//       className="moon is-staged"
//       id="moon"
//       ref={ref}
//       data-ground="house"
//       aria-labelledby="moon-label"
//     >
//       <div className="stage-wrap" style={{ height: '210vh' }}>
//         <div className="stage moon-stage">
//           <div className="moon-inner">
//             <p className="kicker" id="moon-label">
//               {moon.kicker}
//             </p>
//             {/* Static, deliberately. See the note on the radius above: a fade
//                 scheduled off this section's progress cannot have run yet at the
//                 frame the reader first sees the section. The iris is the one
//                 thing that moves here. */}
//             <p className="moon-line display">{moon.line}</p>
//             <p className="moon-body">{moon.body}</p>
//           </div>
//
//           {/* A SQUARE column item, not an inset:0 overlay. That is what makes
//               `circle(r% at 50% 50%)` behave identically at 1280, 1440, 1920 and
//               on a phone: the percentage resolves against the element's own
//               side, so anything under 50% is inside the box by construction. */}
//           <motion.div
//             className="moon-plate"
//             aria-hidden="true"
//             style={reduced ? undefined : { clipPath }}
//           >
//             <motion.img
//               src={moon.plate}
//               alt=""
//               loading="lazy"
//               decoding="async"
//               style={reduced ? undefined : { scale: plateScale, y: plateY }}
//             />
//           </motion.div>
//
//           {/* OUTSIDE the clipped div on purpose: `clip-path` clips an element's
//               children too, and this plate is clipped to a disc, so a credit
//               inside it would be cut away with the corners. */}
//           <ImageCredit src={moon.plate} at="bl" />
//         </div>
//       </div>
//     </section>
//   )
// }
