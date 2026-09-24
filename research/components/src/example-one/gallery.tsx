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

// import { useEffect, useRef, useState } from 'react'
// import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
// import { gallery } from '@/data/content'
// import { ImageCredit } from '@/components/image-credit'
//
// /**
//  * §13 — the gallery, as a hand-replication of a reference component
//  * ("Oliver Parallax", itself adapted by that library from Olivier Larose's
//  * published multi-column parallax and mill3.studio).
//  *
//  * REPLICATED, NOT INSTALLED. the source library is not a dependency, its registry is not
//  * in components.json, and nothing here is a copy of their file: their version is
//  * four hard-coded Tailwind columns of `/images/lummi/*.png` on a white page with
//  * a "scroll down to see" cue. Ours is driven by our own tokens, our own plates,
//  * our own ground, and the arithmetic below is worked out rather than borrowed.
//  *
//  * THE TECHNIQUE. Four vertical columns of stills inside one clipped band. Each
//  * column is translated DOWN on the section's own scroll progress at a different
//  * multiple of the viewport height, so while the page moves up past the band the
//  * columns lag it by four different amounts and separate into depth planes.
//  *
//  *   column 1   0.40 vh of travel      the back plane, nearly still
//  *   column 2   1.00 vh
//  *   column 3   0.65 vh
//  *   column 4   1.35 vh                the front plane
//  *
//  * They are deliberately NOT in ascending order across the page. Ordered rates
//  * read as one sheared block tilting; shuffled rates read as depth.
//  *
//  * THE ARITHMETIC, because this is where the effect usually breaks. A column that
//  * runs out of content shows a strip of ground at its top or bottom, and an empty
//  * strip inside a parallax band is the tell that kills it.
//  *
//  *   band height          B  = 1.9 vh
//  *   travel of column i   T  = rate_i * vh
//  *   start offset         top = -T           (so at progress 1 the column's top
//  *                                            sits exactly on the band's top)
//  *   column height        H  = 3.45 vh       (>= B + max(T) = 1.9 + 1.35 = 3.25)
//  *   cells per column     5                 (H / 5 = 0.69 vh per cell; at four
//  *                                          cells each was 0.9 vh and every
//  *                                          portrait plate cropped to a torso)
//  *
//  * Every value is derived from the measured `vh` rather than from a percentage,
//  * so the offset and the travel are guaranteed to be the same number and the
//  * column can never drift off its own content. `vh` is measured on mount and on
//  * resize; before it arrives the columns render static, which is also the
//  * reduced-motion state.
//  *
//  * Twelve plates fill sixteen slots by cycling. the reference repeats a column outright;
//  * cycling at least means no column is a duplicate of its neighbour.
//  */
//
// const RATES = [0.4, 1.0, 0.65, 1.35]
// const PER_COLUMN = 5
//
// export function Gallery() {
//   const ref = useRef<HTMLElement>(null)
//   const reduced = useReducedMotion()
//   const [vh, setVh] = useState(0)
//
//   useEffect(() => {
//     const read = () => setVh(window.innerHeight)
//     read()
//     window.addEventListener('resize', read)
//     return () => window.removeEventListener('resize', read)
//   }, [])
//
//   // The whole pass, not a pin: the band enters the viewport, crosses it, leaves.
//   // That is the range the columns are scrubbed against.
//   const { scrollYProgress } = useScroll({
//     target: ref,
//     offset: ['start end', 'end start'],
//   })
//
//   const columns = RATES.map((_, c) =>
//     Array.from({ length: PER_COLUMN }, (_, r) => gallery.plates[(c * PER_COLUMN + r) % gallery.plates.length]),
//   )
//
//   return (
//     <section
//       className="plate-parallax"
//       id="gallery"
//       ref={ref}
//       data-ground="deep"
//       aria-labelledby="gallery-heading"
//     >
//       <div className="wrap plate-parallax-head">
//         <p className="kicker">{gallery.kicker}</p>
//         <h2 className="plate-parallax-heading" id="gallery-heading">
//           {gallery.heading}
//         </h2>
//         <p className="caption plate-parallax-sub">{gallery.sub}</p>
//       </div>
//
//       {/* Clipped with clip-path, never overflow:hidden. overflow makes the band a
//           scroll container, which severs every scroll binding inside it — the bug
//           that killed the rev-1 gallery. */}
//       <div className="plate-parallax-band" aria-hidden="true">
//         {columns.map((images, i) => (
//           <Column key={i} images={images} rate={RATES[i]} vh={vh} progress={scrollYProgress} still={!!reduced} />
//         ))}
//       </div>
//     </section>
//   )
// }
//
// function Column({
//   images,
//   rate,
//   vh,
//   progress,
//   still,
// }: {
//   images: string[]
//   rate: number
//   vh: number
//   progress: MotionValue<number>
//   still: boolean
// }) {
//   const travel = vh * rate
//   const y = useTransform(progress, [0, 1], [0, travel])
//
//   return (
//     <motion.div
//       className="plate-column"
//       style={
//         still || !vh
//           ? undefined
//           : { y, top: -travel, height: vh * 3.45 }
//       }
//     >
//       {images.map((src, i) => (
//         <figure className="plate-cell" key={`${src}-${i}`}>
//           <img src={src} alt="" loading="lazy" decoding="async" />
//           <ImageCredit src={src} />
//         </figure>
//       ))}
//     </motion.div>
//   )
// }
