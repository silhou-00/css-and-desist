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
// import { world } from '@/data/content'
//
// /**
//  * §7 — a full-bleed plate, uncovered through a mask that opens from a single point.
//  *
//  * Replicated from a reference component ("SVG clip-path mask"): a shape that
//  * scales on scroll and clips a full-bleed plate, so the image arrives as
//  * something being opened rather than something fading up. REPLICATED, NOT
//  * INSTALLED — theirs animates an SVG <clipPath> with a letterform in it; ours is
//  * a CSS `circle()` on the plate, because an SVG clipPath scaled to a full-bleed
//  * element resamples its own path every frame in Safari.
//  *
//  * REV 4 — "the text in this section can be redesigned, like bigger and in
//  * bottom-center."
//  *
//  * The title was small, flush left, and floating over a busy plate. It is now a
//  * title BLOCK across the bottom of the stage: kicker and name centred, at
//  * roughly three times the old size, with the body and the credit set flush left
//  * in a ruled two-column footer beneath them.
//  *
//  * WHY A BLOCK AND NOT A BIGGER SCRIM. The old build put the type straight on
//  * the photograph behind a gradient veil, and a veil is tuned to one frame — it
//  * passes on this plate and fails the moment the plate changes. The block is the
//  * section's own `ink` ground instead, so the type is on #17150f at 14.8:1 no
//  * matter what is loaded above it. The seam is a hairline rule, which is what an
//  * editorial page does at a ground change anyway.
//  *
//  * The heading is centred; the BODY is not. `editorial` bans centred body copy
//  * and a 40-word paragraph is body copy however large the thing above it is.
//  *
//  * REV 5: the plate is the user's own wallpaper, and the aperture opens on its
//  * centre (see the note on `clipPath`).
//  */
// export function WorldSection() {
//   const ref = useRef<HTMLElement>(null)
//   const reduced = useReducedMotion()
//
//   // 'start end' -> 'end end': 0 when the section's top enters the viewport,
//   // 1 at the exact frame the sticky stage releases. The aperture therefore
//   // finishes opening at 0.62 and the block settles by 0.72, both well inside
//   // the pin.
//   const { scrollYProgress } = useScroll({
//     target: ref,
//     offset: ['start end', 1], // numeric tail forces Motion's JS tracker; see the note in premise.tsx
//   })
//
//   const radius = useTransform(scrollYProgress, [0.04, 0.62], [4, 96], { clamp: true })
//   // REV 5: the plate is the user's tsukoyomi-wallpaper.jpg (a night city
//   // panorama, 1650x928). It has no single figure to open on, so the aperture
//   // opens on the city's lit centre instead of rev 4's 32%/38%. The scale drops
//   // from 1.22 to 1.1: the file is 1650px wide, so it is already upscaled at a
//   // 1920 viewport and a larger scale only softens it further.
//   const clipPath = useMotionTemplate`circle(${radius}% at 50% 46%)`
//   const plateScale = useTransform(scrollYProgress, [0, 1], [1.1, 1])
//   // The stage becomes pinned at progress 0.29 on a 240vh wrap in a 100vh
//   // viewport (900 / (2160 + 900)). Both of these therefore have to be finished
//   // by roughly there: anything scheduled later leaves the block sitting with a
//   // reserved but empty footer band under the heading for the first third of the
//   // pin, which is what the look pass caught.
//   const blockY = useTransform(scrollYProgress, [0.1, 0.32], ['14%', '0%'], { clamp: true })
//   const footOpacity = useTransform(scrollYProgress, [0.22, 0.36], [0, 1], { clamp: true })
//
//   return (
//     <section
//       className="world is-staged"
//       id="world"
//       ref={ref}
//       data-ground="ink"
//       aria-labelledby="world-heading"
//     >
//       <div className="stage-wrap" style={{ height: '240vh' }}>
//         <div className="stage">
//           <motion.div
//             className="world-plate"
//             aria-hidden="true"
//             style={reduced ? undefined : { clipPath }}
//           >
//             <motion.img
//               src={world.plate}
//               alt=""
//               loading="lazy"
//               decoding="async"
//               style={reduced ? undefined : { scale: plateScale }}
//             />
//             {/* TOP right: the title block is a filled ground across the
//                 bottom of this stage, so a bottom-corner credit would sit
//                 behind it. */}
//             <ImageCredit src={world.plate} at="tr" />
//           </motion.div>
//
//           {/* A GROUND, not a scrim. Filled with the section's own ink, so the
//               contrast does not depend on which frame is behind it. */}
//           <motion.div
//             className="world-block"
//             style={reduced ? undefined : { y: blockY }}
//           >
//             <div className="wrap world-inner">
//               <p className="kicker">{world.kicker}</p>
//               <h2 className="world-heading display" id="world-heading">
//                 {world.heading}
//               </h2>
//
//               <motion.div
//                 className="world-foot"
//                 style={reduced ? undefined : { opacity: footOpacity }}
//               >
//                 <p className="world-body">{world.body}</p>
//                 {world.caption ? <p className="caption world-caption">{world.caption}</p> : null}
//               </motion.div>
//             </div>
//           </motion.div>
//         </div>
//       </div>
//     </section>
//   )
// }
