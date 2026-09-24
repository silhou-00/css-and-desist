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
// import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
// import { cast, type CastRow } from '@/data/content'
//
// /**
//  * §11 — a credits list, five rows, each converging from its own distance.
//  *
//  * Replicated from a reference component ("Text scroll animation"), whose move is
//  * that every element's starting offset is a function of how far it sits from the
//  * centre of the set: the outer ones come from further away and further up, and
//  * the whole group resolves into alignment at the same moment.
//  *
//  * REPLICATED, NOT INSTALLED. Theirs applies it per CHARACTER of a headline, with
//  * a rotateX on each glyph. Ours applies it per ROW of a credits table, and drops
//  * the rotation: five names rotating in 3D on a page that already has a
//  * perspective ramp in section 6 would be the same idea twice, and the editorial
//  * pack's ban on "uniform, repeating section rhythm" is about exactly that.
//  *
//  * The rows land flush left on the grid at rest, so the effect is entirely in the
//  * approach. Nothing is left off-grid at the end.
//  */
// export function CastSection() {
//   const ref = useRef<HTMLElement>(null)
//
//   const { scrollYProgress } = useScroll({
//     target: ref,
//     offset: ['start 88%', 'end 62%'],
//   })
//
//   const centre = (cast.rows.length - 1) / 2
//
//   return (
//     <section
//       className="cast"
//       id="cast"
//       ref={ref}
//       data-ground="ink"
//       aria-labelledby="cast-heading"
//     >
//       <div className="wrap">
//         <div className="cast-head">
//           <p className="kicker">{cast.kicker}</p>
//           <h2 className="cast-heading display" id="cast-heading">
//             {cast.heading}
//           </h2>
//           <p className="caption cast-sub">{cast.sub}</p>
//         </div>
//
//         <dl className="cast-list">
//           {cast.rows.map((row, i) => (
//             <CastLine key={row.name} row={row} distance={i - centre} progress={scrollYProgress} />
//           ))}
//         </dl>
//       </div>
//     </section>
//   )
// }
//
// function CastLine({
//   row,
//   distance,
//   progress,
// }: {
//   row: CastRow
//   distance: number
//   progress: MotionValue<number>
// }) {
//   const reduced = useReducedMotion()
//
//   // The approach is LEFTWARD for every row, scaled by how far the row sits from
//   // the centre of the set. The first build signed the offset (outer rows came
//   // from opposite sides) and the rows are full-width block elements, so the
//   // positive half pushed 136px past the right edge and put the whole page into
//   // horizontal overflow at 390, 768 and 1280. Nothing can overflow to the right
//   // if nothing ever travels to the right.
//   const x = useTransform(progress, [0, 0.62], [-Math.abs(distance) * 62 - 24, 0])
//   const y = useTransform(progress, [0, 0.62], [Math.abs(distance) * 26, 0])
//   const opacity = useTransform(progress, [0, 0.42], [0, 1])
//
//   return (
//     <motion.div className="cast-row" style={reduced ? undefined : { x, y, opacity }}>
//       <dt className="cast-name">
//         {row.name}
//         {row.nameJp ? (
//           <span className="cast-name-jp jp" lang="ja">
//             {row.nameJp}
//           </span>
//         ) : null}
//       </dt>
//       <dd className="cast-voices">
//         <span className="cast-voice">{row.jp}</span>
//         <span className="cast-voice cast-voice-en">{row.en}</span>
//       </dd>
//     </motion.div>
//   )
// }
