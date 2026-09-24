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

// import { useMemo, useRef } from 'react'
// import {
//   motion,
//   useReducedMotion,
//   useScroll,
//   useTransform,
//   type MotionValue,
// } from 'motion/react'
//
// /**
//  * Splits into word-like segments plus the whitespace between them. Whitespace
//  * stays a plain text node so the sentence keeps its spacing — inline-block spans
//  * butted together would run the words into each other.
//  *
//  * `Intl.Segmenter` rather than `split(' ')`, because it handles punctuation
//  * correctly and because Japanese has no spaces at all: the Japanese line in §2
//  * is one "word" to a naive split and eleven to a segmenter. Safari only shipped
//  * Segmenter in 16.4, so there is a fallback behind it.
//  */
// function segment(text: string, locale: string) {
//   const raw =
//     typeof Intl !== 'undefined' && 'Segmenter' in Intl
//       ? [...new Intl.Segmenter(locale, { granularity: 'word' }).segment(text)].map((s) => ({
//           text: s.segment,
//           word: s.isWordLike ?? false,
//         }))
//       : text.split(/(\s+)/).map((part) => ({ text: part, word: !/^\s+$/.test(part) }))
//
//   /* REV 4 — PUNCTUATION IS GLUED TO THE WORD BEFORE IT.
//    *
//    * `Intl.Segmenter` reports 、。,. ! and ？ as segments that are not
//    * word-like, and the old code rendered every non-word segment as a plain text
//    * node at full opacity. At `from: 0.18` that was invisible. At `from: 0` it
//    * was a row of black commas and full stops hanging in an empty field with
//    * every word around them hidden — which is what the screenshot of §5 would
//    * have shown.
//    *
//    * Whitespace still stays a plain text node, because an inline-block span per
//    * space would let the browser break lines differently. Everything else is
//    * appended to the previous word so it resolves with it. A leading punctuation
//    * mark with no word before it becomes a word of its own.
//    */
//   const merged: { text: string; word: boolean }[] = []
//   for (const part of raw) {
//     const isSpace = /^\s+$/.test(part.text)
//     const last = merged[merged.length - 1]
//     if (!part.word && !isSpace && last?.word) {
//       last.text += part.text
//       continue
//     }
//     merged.push({ text: part.text, word: part.word || (!isSpace && !part.word) })
//   }
//
//   // The running index is assigned HERE, not while mapping to JSX. Mutating a
//   // closure variable during render is not safe across re-renders.
//   let n = -1
//   const parts = merged.map((p) => ({ ...p, index: p.word ? (n += 1) : -1 }))
//   return { parts, words: n + 1 }
// }
//
// type Props = {
//   text: string
//   className?: string
//   /**
//    * Opacity before a word resolves. REV 4 default is 0, not 0.18 — the user
//    * asked for the un-reached words to be HIDDEN rather than dimmed, so the
//    * reader is not handed the whole sentence before they have read any of it.
//    *
//    * Nothing is needed to hold the line box open: every word is an
//    * `inline-block` span (`.scrubbed span` in sections.css), so it keeps its
//    * full layout box at `opacity: 0`. Hiding the glyphs costs no reflow and the
//    * measure, the line breaks and the block height are all identical before and
//    * after. `visibility` or `display:none` would have moved the text and are
//    * deliberately not used.
//    */
//   from?: number
//   /**
//    * Drive the fill from a parent's scroll progress instead of the element's own.
//    * REQUIRED on a pinned stage: a held element does not move through the
//    * viewport, so its own scroll range is degenerate and the fill would either
//    * never run or complete instantly. The parent's tall wrapper is the timeline.
//    */
//   progress?: MotionValue<number>
//   /** The slice of `progress` this block owns, when several share one stage. */
//   range?: [number, number]
//   lang?: string
//   /** 'ja' switches the segmenter's locale. */
//   granularity?: 'en' | 'ja'
// }
//
// /**
//  * Text that resolves word by word as it is scrolled through.
//  *
//  * REV 4: words arrive out of nothing. Each one comes up from 0.22em below its
//  * own baseline as it resolves, so the line assembles rather than brightening.
//  * The lift is a `transform`, which does not affect layout, so the reserved box
//  * is untouched.
//  *
//  * The risk this trades against: at `from: 0`, copy that never animates is
//  * invisible rather than merely quiet. Guarded two ways — `reduced` short
//  * circuits to a fully resolved line, and `.scrubbed span` carries
//  * `opacity: 1` in CSS so the resting state of the markup is readable and
//  * Motion's inline style is what hides it.
//  *
//  * Word-level, not character-level — splitting by character multiplies the
//  * element count roughly fivefold for a difference nobody sees at this size.
//  *
//  * Driven by Motion rather than `animation-timeline`, which Safari does not
//  * support; the CSS version silently jumped to its end state there.
//  */
// export function ScrubbedText({
//   text,
//   className = '',
//   from = 0,
//   progress,
//   range = [0, 1],
//   lang,
//   granularity = 'en',
// }: Props) {
//   const ref = useRef<HTMLParagraphElement>(null)
//   const reduced = useReducedMotion()
//   const { parts, words } = useMemo(() => segment(text, granularity), [text, granularity])
//
//   // Always called, per the rules of hooks; ignored when a parent progress is
//   // supplied.
//   const own = useScroll({ target: ref, offset: ['start 85%', 'end 55%'] })
//   const source = progress ?? own.scrollYProgress
//
//   return (
//     <p className={`scrubbed ${className}`.trim()} ref={ref} aria-label={text} lang={lang}>
//       {parts.map((part, i) => {
//         if (!part.word) return part.text
//         return (
//           <Word
//             key={i}
//             text={part.text}
//             index={part.index}
//             total={words}
//             progress={source}
//             range={range}
//             from={from}
//             reduced={!!reduced}
//           />
//         )
//       })}
//     </p>
//   )
// }
//
// function Word({
//   text,
//   index,
//   total,
//   progress,
//   range,
//   from,
//   reduced,
// }: {
//   text: string
//   index: number
//   total: number
//   progress: MotionValue<number>
//   range: [number, number]
//   from: number
//   reduced: boolean
// }) {
//   // Each word owns a slice of the range, overlapping its neighbours so the fill
//   // travels as a wave rather than snapping one word at a time.
//   const span = range[1] - range[0]
//   const start = range[0] + (index / total) * span
//   const end = Math.min(range[1], start + (2.2 / total) * span)
//   const opacity = useTransform(progress, [start, end], [from, 1])
//   // Composited, and it does not touch the reserved box. Two words of overlap in
//   // the range above means the lift reads as a wave, not as a line of separate
//   // events.
//   const y = useTransform(progress, [start, end], ['0.22em', '0em'])
//
//   return (
//     <motion.span
//       aria-hidden="true"
//       style={reduced ? { opacity: 1 } : { opacity, y }}
//     >
//       {text}
//     </motion.span>
//   )
// }
