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
// import { coda } from '@/data/content'
//
// /**
//  * §19 — the closing lines. REWRITTEN IN REV 4, and this was the highest-priority item
//  * of the eight.
//  *
//  * WHAT WAS WRONG. It printed four lines that between them gave away the entire
//  * third act: who the subject is, the years involved, and how it ends. On a marketing
//  * page. The user's note was "this is a spoiler, i want a quote that doesnt
//  * spoil the show, like literal dialogue from the movie", and they were right.
//  *
//  * WHAT REPLACES IT. Two lines of real dialogue, both spoken in the FIRST act,
//  * set against each other:
//  *
//  *
//  * Two characters, opposite positions, nothing resolved. It is the work's actual
//  * argument, which makes it a better closing beat than a plot summary ever was,
//  * and it reveals nothing.
//  *
//  * SOURCING, and this matters. The JAPANESE is the quote of record and is
//  * reproduced as published. The ENGLISH is our own rendering and is labelled on
//  * the page as such — it is not Netflix's subtitle and must never be presented
//  * as one. The Japanese was collected from a Japanese quote aggregator, not from
//  * an official transcript, and the section's attribution says so out loud rather
//  * than letting the page imply a provenance it does not have.
//  *
//  * THE DEVICE IS UNCHANGED, because it was not what was broken. Replicated in
//  * behaviour from a paid reference component ("Text reveal box"): each line
//  * sits inside an element clipped to its own line box and is translated up from
//  * below that clip, so it is lifted out of the page rather than faded onto it.
//  * The pro registry returns HTTP 401; this is written from the described
//  * behaviour and the name, not from their source.
//  *
//  * What changed structurally: two speakers instead of four anonymous lines, so
//  * the two blocks are set on OPPOSITE edges and face each other across the
//  * section. The second is scheduled after the first has fully landed, because
//  * the beat is an answer, not a stagger.
//  *
//  * The clip is on the wrapper and the transform is on the line, so the moving
//  * element is composited and only the static wrapper carries the paint-level
//  * property. Assistive tech reads the real sentence off a visually-hidden span;
//  * the animated span is aria-hidden, so nobody is handed half a line.
//  */
// export function Coda() {
//   const ref = useRef<HTMLElement>(null)
//
//   const { scrollYProgress } = useScroll({
//     target: ref,
//     offset: [0, 1], // see the note in premise.tsx — NOT ['start start','end end']
//   })
//
//   return (
//     <section
//       className="coda is-staged"
//       id="coda"
//       ref={ref}
//       data-ground="ink"
//       aria-labelledby="coda-label"
//     >
//       <div className="stage-wrap" style={{ height: '200vh' }}>
//         <div className="stage">
//           <div className="wrap coda-inner">
//             <p className="kicker" id="coda-label">
//               {coda.kicker}
//             </p>
//
//             <div className="coda-pair">
//               {coda.pair.map((quote, i) => (
//                 <CodaQuote
//                   key={quote.jp}
//                   quote={quote}
//                   index={i}
//                   progress={scrollYProgress}
//                 />
//               ))}
//             </div>
//
//             <div className="coda-source">
//               <p className="caption coda-note">{coda.translationNote}</p>
//               <p className="caption coda-attribution">{coda.attribution}</p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </section>
//   )
// }
//
// function CodaQuote({
//   quote,
//   index,
//   progress,
// }: {
//   quote: { speaker: string; speakerJp: string; jp: string; en: string }
//   index: number
//   progress: MotionValue<number>
// }) {
//   const reduced = useReducedMotion()
//
//   // The first block lands, then the second answers it. Both are finished by
//   // 0.66, leaving a third of the pin as a hold so the pair can be read together
//   // before the stage releases.
//   const start = 0.1 + index * 0.26
//   const end = start + 0.3
//
//   const y = useTransform(progress, [start, end], ['112%', '0%'], { clamp: true })
//   const nameY = useTransform(progress, [start, end], ['108%', '0%'], { clamp: true })
//   const enOpacity = useTransform(progress, [start + 0.14, end + 0.04], [0, 1], { clamp: true })
//
//   return (
//     <figure className={`coda-quote ${index % 2 === 0 ? 'is-start' : 'is-end'}`}>
//       <p className="coda-speaker">
//         <span className="coda-clip">
//           <motion.span aria-hidden="true" style={reduced ? undefined : { y: nameY }}>
//             {quote.speaker} <span className="jp coda-speaker-jp">{quote.speakerJp}</span>
//           </motion.span>
//         </span>
//         <span className="sr-only">
//           {quote.speaker} {quote.speakerJp}
//         </span>
//       </p>
//
//       {/* The quote of record. DotGothic16 is the work's own lettering and the
//           only face in the stack that carries the glyphs. */}
//       <blockquote className="coda-jp jp" lang="ja">
//         <span className="coda-clip">
//           <motion.span aria-hidden="true" style={reduced ? undefined : { y }}>
//             {quote.jp}
//           </motion.span>
//         </span>
//         <span className="sr-only">{quote.jp}</span>
//       </blockquote>
//
//       {/* OUR translation, and the page says so two lines further down. Never
//           presented as a subtitle. */}
//       <motion.p
//         className="coda-en"
//         style={reduced ? undefined : { opacity: enOpacity }}
//       >
//         {quote.en}
//       </motion.p>
//     </figure>
//   )
// }
