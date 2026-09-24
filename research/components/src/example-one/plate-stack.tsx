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
// import { ImageCredit } from '@/components/image-credit'
// import { cup } from '@/data/content'
//
// /**
//  * §14 — a plate stack, three plates that pile up under each
//  * other rather than scrolling past.
//  *
//  * Replicated from a reference component (card stack on scroll): each
//  * plate is `position: sticky` at a slightly different top offset, so as the next
//  * one arrives the previous stays put and is pushed back — scaled down a little
//  * and dimmed — and the section ends with all three visible as a deck.
//  *
//  * REPLICATED, NOT INSTALLED. Theirs rotates the card and counter-rotates the
//  * image inside it, on a `rounded-4xl` panel. Both of those are out here:
//  * `editorial` bans rounded imagery outright, and its `## banned` list also bans
//  * CARDS, "editorial content sits on the page, not in containers". That is a real
//  * collision and the pack wins.
//  *
//  * So what stacks is not a card. It is a full-bleed plate with the type set
//  * directly on it: no container, no border, no radius, no shadow. The stacking
//  * behaviour survives; the card does not. The scroll research says the same thing
//  * from the other side, listing stacking-cards under Friction for editorial, and
//  * this is the version that spends nothing.
//  */
//
// const TOPS = [10, 15, 20] // vh, each plate parks a little lower than the last
//
// export function CupSection() {
//   const ref = useRef<HTMLElement>(null)
//
//   const { scrollYProgress } = useScroll({
//     target: ref,
//     offset: [0, 1], // see the note in premise.tsx — NOT ['start start','end end']
//   })
//
//   return (
//     <section
//       className="cup"
//       id="cup"
//       ref={ref}
//       data-ground="ink"
//       aria-labelledby="cup-heading"
//     >
//       <div className="wrap cup-head">
//         <p className="kicker">{cup.kicker}</p>
//         <h2 className="cup-heading display" id="cup-heading">
//           {cup.heading}
//         </h2>
//       </div>
//
//       <div className="cup-stack">
//         {cup.cards.map((card, i) => (
//           <CupPlate
//             key={card.title}
//             card={card}
//             index={i}
//             total={cup.cards.length}
//             progress={scrollYProgress}
//           />
//         ))}
//       </div>
//     </section>
//   )
// }
//
// function CupPlate({
//   card,
//   index,
//   total,
//   progress,
// }: {
//   card: { title: string; body: string; image: string }
//   index: number
//   total: number
//   progress: MotionValue<number>
// }) {
//   const reduced = useReducedMotion()
//
//   /* Each plate owns the slice of the section after it has arrived. It is pushed
//    * back only while the plates behind it are still coming.
//    *
//    * REV 5 — THE SCALE IS GONE, and the dim does the whole job instead.
//    *
//    * The covered plates used to scale to 0.89 and 0.945, and the user's note was
//    * that "the image shrinks when the section is out of focus". Measured: the
//    * top plate went from 1440px wide to 1282px, so 79px of page ground appeared
//    * down each side of a plate that is supposed to be full-bleed.
//    *
//    * That is the difference between this and the card stack it is replicated
//    * from. the reference shrinks a ROUNDED CARD floating on a ground, where pulling
//    * the edges in reads as depth because the card was never touching the edges.
//    * Here the pack banned the card (see the note at the top of this file), so
//    * the thing being scaled is a full-bleed plate — and a full-bleed plate that
//    * stops being full-bleed does not read as "further away", it reads as broken.
//    *
//    * The dim is the honest depth cue for this composition: the covered plate
//    * stays exactly where it is, at its own size, and simply goes darker as the
//    * next one lands on it. It carries more of the load now that it is alone.
//    */
//   const start = (index + 1) / total
//   const dim = useTransform(progress, [start, 1], [0, (total - index - 1) * 0.3], { clamp: true })
//
//   return (
//     <motion.article
//       className="cup-plate"
//       style={reduced ? undefined : { top: `${TOPS[index] ?? 10}vh` }}
//     >
//       <img src={card.image} alt="" loading="lazy" decoding="async" />
//       <ImageCredit src={card.image} />
//       <motion.div
//         className="cup-shade"
//         aria-hidden="true"
//         style={reduced ? undefined : { opacity: dim }}
//       />
//       <div className="wrap cup-plate-body">
//         <p className="cup-n pixel">{String(index + 1).padStart(2, '0')}</p>
//         <h3 className="cup-title display">{card.title}</h3>
//         <p className="cup-body">{card.body}</p>
//       </div>
//     </motion.article>
//   )
// }
