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

// import { useRef, useState } from 'react'
// import {
//   motion,
//   useMotionValueEvent,
//   useReducedMotion,
//   useScroll,
//   useTransform,
//   type MotionValue,
// } from 'motion/react'
// import { figures, type Figure } from '@/data/content'
//
// /**
//  * §21 — a figures block, counted up by the scroll rather than by a
//  * timer.
//  *
//  * The count is bound to scroll position, which is the difference between this
//  * and the count-up every marketing page ships: scroll back and the numbers run
//  * backwards, because the playhead is the scrollbar. `scroll-progress` as a
//  * technique, applied to content instead of to a bar, plus the hairline rule from
//  * a reference component ("Scroll progress 001") replicated as a single scaleX
//  * span rather than as their fixed page-wide bar.
//  *
//  * NUMBERS ARE REAL OR LABELLED — engine.md §5. Every figure here carries its
//  * source in `content.ts` and the section prints the sources underneath. Where two
//  * sources disagree on a figure, the note says so rather than picking a round number
//  * and hiding the disagreement.
//  *
//  * The displayed value is React state, not a motion value written to the DOM,
//  * because it is text content rather than a style — but it is set from
//  * useMotionValueEvent with an equality guard, so it re-renders only when the
//  * rounded number actually changes, not every frame.
//  */
// export function Figures() {
//   const ref = useRef<HTMLElement>(null)
//
//   const { scrollYProgress } = useScroll({
//     target: ref,
//     offset: ['start 92%', 'end 70%'],
//   })
//
//   return (
//     <section
//       className="figures"
//       id="figures"
//       ref={ref}
//       data-ground="deep"
//       aria-labelledby="figures-heading"
//     >
//       <div className="wrap">
//         <div className="figures-head">
//           <p className="kicker">{figures.kicker}</p>
//           <h2 className="figures-heading display" id="figures-heading">
//             {figures.heading}
//           </h2>
//         </div>
//
//         <dl className="figures-grid">
//           {figures.rows.map((row, i) => (
//             <FigureCell key={row.label} row={row} index={i} progress={scrollYProgress} />
//           ))}
//         </dl>
//
//         {/* Conveys position, so it is not collapsed under reduced motion. */}
//         <div className="figures-rule" aria-hidden="true">
//           <motion.span style={{ scaleX: scrollYProgress }} />
//         </div>
//
//         <p className="caption figures-source">{figures.source}</p>
//       </div>
//     </section>
//   )
// }
//
// function FigureCell({
//   row,
//   index,
//   progress,
// }: {
//   row: Figure
//   index: number
//   progress: MotionValue<number>
// }) {
//   const reduced = useReducedMotion()
//   const target = Number(row.value)
//   const decimals = row.value.includes('.') ? row.value.split('.')[1].length : 0
//
//   const start = 0.06 + index * 0.08
//   const counted = useTransform(progress, [start, start + 0.46], [0, target], { clamp: true })
//   const [shown, setShown] = useState(reduced ? row.value : (0).toFixed(decimals))
//
//   useMotionValueEvent(counted, 'change', (v) => {
//     const next = v.toFixed(decimals)
//     setShown((prev) => (prev === next ? prev : next))
//   })
//
//   return (
//     <div className="figure">
//       <dd className="figure-value pixel tabular">
//         <span aria-hidden="true">{reduced ? row.value : shown}</span>
//         <span className="sr-only">{row.value}</span>
//         {row.unit ? <i className="figure-unit">{row.unit}</i> : null}
//       </dd>
//       <dt className="figure-label">{row.label}</dt>
//       <p className="caption figure-note">{row.note}</p>
//     </div>
//   )
// }
