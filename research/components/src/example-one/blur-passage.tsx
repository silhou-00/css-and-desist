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
// import { passage } from '@/data/content'
//
// /**
//  * §17 — a long passage, read through a progressive blur that sharpens on scroll.
//  *
//  * Replicated from a reference component ("Progressive blur"), whose device is a
//  * masked, blurred band pinned over content so material passing under it resolves
//  * as it reaches the clear middle of the frame.
//  *
//  * REPLICATED, NOT INSTALLED. Theirs is two static `backdrop-filter` bands on a
//  * fixed-height scroll box, blurring a wall of lorem ipsum. Ours puts the blur on
//  * the PLATE and scrubs its amount, so the rival group arrives out of focus and
//  * comes into focus as the section is read.
//  *
//  * `filter` is a paint property and engine.md §6 bans animating it, for good
//  * reason: it repaints every frame. The exception is argued rather than ignored:
//  *
//  *   - it is exactly one element, a single full-bleed image, not a list
//  *   - the blur radius is clamped to 18px, and emil-design-eng's own note is that
//  *     heavy blur is expensive "especially in Safari"; under 20px is the band it
//  *     gives as safe
//  *   - it resolves to `blur(0)` by 55% of the section and stays there, so it is
//  *     not repainting for the whole pin
//  *   - it is paired with a transform on the same element so the travel itself
//  *     stays composited
//  *
//  * `backdrop-filter` was the alternative and is worse here: engine.md §7 restricts
//  * it to fixed or sticky elements, and a backdrop blur over a scrolling plate is
//  * the specific case it names as the mobile frame-rate killer.
//  *
//  * REV 4 — TWO CHANGES, both asked for.
//  *
//  * 1. The image. It was `146.jpg`, a chibi group illustration, which is why the
//  *    user saw coloured mush: at 1.16 scale under an 18px blur a stylised
//  *    illustration has no structure left to resolve into. The plate is now
//  *    `still-plate.png`, the still the user supplied.
//  *    It was on disk at `src/assets/still-plate.png`, outside `public/`, which is
//  *    why rev 3 never found it. The wrong image, not a wrong treatment.
//  *
//  * 2. The block is centred, and its hierarchy is rebalanced. The pixel face ran
//  *    to 132px flush left with an 11px kicker and 17px body underneath it, so
//  *    the name read as a banner and everything else as a footnote. The name now
//  *    tops out at 92px and the body is set at display scale: 92:24 is still a
//  *    3.8:1 display-to-body ratio, comfortably over the pack's 3:1 floor, but
//  *    the three elements now read as one block.
//  *
//  * WHAT THE PACK COSTS HERE. `editorial` bans centred body copy. The body was
//  * shortened to a single 17-word line and set at display scale so what is
//  * centred is a display line, not a paragraph. The user asked for centring
//  * directly and the brief outranks the guide, but the cost is real and this is
//  * where it was spent.
//  */
// export function PassageSection() {
//   const ref = useRef<HTMLElement>(null)
//   const reduced = useReducedMotion()
//
//   // REV 4: was ['start end', 'end start'], which measures entry-to-exit rather
//   // than the pin, so the back half of every scrub played after the stage had
//   // already released. Same bug as the premise; see the long note there.
//   const { scrollYProgress } = useScroll({
//     target: ref,
//     offset: [0, 1], // see the note in premise.tsx — NOT ['start start','end end']
//   })
//
//   const blur = useTransform(scrollYProgress, [0.04, 0.46], [18, 0], { clamp: true })
//   const filter = useMotionTemplate`blur(${blur}px)`
//   // REV 5 — the image needed cropping. The three
//   // faces were cut off at the top: the plate was scaled 1.16 from its CENTRE
//   // and drifted -7% -> +7%, so for most of the pin the top 15% of the frame
//   // (Akira's face) was above the band. Now the scale is anchored to the TOP
//   // edge (CSS transform-origin) so the overflow all goes below, and the drift
//   // SETTLES at 0 instead of passing through it, so the resolved frame is the
//   // properly framed one. object-position in rev3.css skips the source's
//   // letterbox sliver.
//   const plateY = useTransform(scrollYProgress, [0, 0.6], ['-4%', '0%'], { clamp: true })
//   // The name settles to centre rather than drifting off it — the block is
//   // centred now, so a name that keeps sliding would break the axis.
//   const nameY = useTransform(scrollYProgress, [0.06, 0.5], ['14%', '0%'], { clamp: true })
//
//   return (
//     <section
//       className="passage is-staged"
//       id="passage"
//       ref={ref}
//       data-ground="ink"
//       aria-labelledby="passage-heading"
//     >
//       <div className="stage-wrap" style={{ height: '230vh' }}>
//         <div className="stage">
//           {/* The plate is a BAND, not a full-bleed backdrop, and the copy sits
//               on the ink ground underneath it. The first build ran the type over
//               the plate with a gradient scrim: this frame is bright pastel and
//               the body copy measured nowhere near 4.5:1 on it. A scrim tuned to
//               one plate fails on the next, so the type was moved off the
//               photograph entirely rather than the scrim being tuned. */}
//           <div className="passage-plate" aria-hidden="true">
//             <motion.img
//               src={passage.plate}
//               alt=""
//               loading="lazy"
//               decoding="async"
//               style={reduced ? undefined : { filter, y: plateY, scale: 1.16 }}
//             />
//             <ImageCredit src={passage.plate} />
//             {/* Inside the plate, not a sibling of it: the stage is a three-row
//                 grid now and a veil at inset:0 on the stage would sit over the
//                 copy as well as over the image. */}
//             <div className="passage-veil" aria-hidden="true" />
//           </div>
//
//           <div className="wrap passage-inner">
//             <p className="kicker">{passage.kicker}</p>
//
//             <motion.h2
//               className="passage-name pixel"
//               id="passage-heading"
//               style={reduced ? undefined : { y: nameY }}
//             >
//               {passage.heading}
//             </motion.h2>
//
//             <p className="passage-body">{passage.body}</p>
//             <p className="caption passage-voice">{passage.voice}</p>
//           </div>
//         </div>
//       </div>
//     </section>
//   )
// }
