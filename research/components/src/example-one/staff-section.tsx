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
// import { staff } from '@/data/content'
//
// /**
//  * §22 — a credit column.
//  *
//  * Technique: Grid Lift, replicated from a reference library's component of that name.
//  * Every row in the credit column rises at its own rate as the section passes, so
//  * the block arrives sheared and resolves flush. that reference library MAY be installed under
//  * this project's rules — only the source library and reference sites are barred — but it earns nothing
//  * here: the whole component is four lines of useTransform and adding a dependency
//  * for that would be worse than writing it.
//  *
//  * The rates are not evenly spaced. Even spacing reads as one block rotating;
//  * uneven spacing reads as separate things arriving.
//  *
//  * Note this section deliberately has NO portrait of the person credited. The only
//  * images this project holds are film stills and reference art; a stand-in
//  * photograph of a real, living person is the one asset that cannot be
//  * substituted, so the section is type and rules, which is also what a credit
//  * block is in print.
//  */
//
// const RATES = [64, 22, 46, 10]
//
// export function StaffSection() {
//   const ref = useRef<HTMLElement>(null)
//
//   const { scrollYProgress } = useScroll({
//     target: ref,
//     offset: ['start 92%', 'end 72%'],
//   })
//
//   return (
//     <section
//       className="staff"
//       id="staff"
//       ref={ref}
//       data-ground="paper"
//       aria-labelledby="staff-heading"
//     >
//       <div className="wrap staff-grid">
//         <div className="staff-lede">
//           <p className="kicker">{staff.kicker}</p>
//           <h2 className="staff-heading display" id="staff-heading">
//             {staff.heading}
//           </h2>
//           <p className="staff-body">{staff.body}</p>
//         </div>
//
//         <dl className="staff-list">
//           {staff.rows.map((row, i) => (
//             <StaffRow key={row.role} row={row} rate={RATES[i % RATES.length]} progress={scrollYProgress} />
//           ))}
//         </dl>
//       </div>
//     </section>
//   )
// }
//
// function StaffRow({
//   row,
//   rate,
//   progress,
// }: {
//   row: { role: string; name: string }
//   rate: number
//   progress: MotionValue<number>
// }) {
//   const reduced = useReducedMotion()
//   const y = useTransform(progress, [0, 0.8], [rate, 0])
//   const opacity = useTransform(progress, [0, 0.36], [0, 1])
//
//   return (
//     <motion.div className="staff-row" style={reduced ? undefined : { y, opacity }}>
//       <dt>{row.role}</dt>
//       <dd>{row.name}</dd>
//     </motion.div>
//   )
// }
