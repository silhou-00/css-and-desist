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
// import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
// import { site, trailer } from '@/data/content'
// import { usePlayer } from '@/lib/player-context'
// import { ImageCredit } from '@/components/image-credit'
//
// /**
//  * §10 — the trailer, and the page's ONE button.
//  *
//  * Hand-replicated from a reference component ("Video Player 001"): a poster whose
//  * play button tracks the cursor, opening a full-screen modal player with a
//  * custom control bar.
//  *
//  * REPLICATED, NOT INSTALLED. That library is not added as a dependency and its
//  * registry is not in components.json — every line here is this repo's own, which
//  * is the licensing position for the source library and reference sites components in this project.
//  *
//  * Three deliberate differences from the original, all of them the pack's doing:
//  *   - no rounded thumbnail and no shadow. The pack bans both on imagery.
//  *   - the cursor-follow is SPRUNG, not tied directly to pointer position. Tying
//  *     a visual to the raw pointer feels artificial because it has no mass.
//  *   - the custom control bar only renders for a same-origin <video>. A YouTube
//  *     iframe cannot be driven by it, and drawing a control bar that does not
//  *     control anything is a fake screenshot with buttons on it.
//  */
// export function Trailer() {
//   const posterRef = useRef<HTMLButtonElement>(null)
//   const reduced = useReducedMotion()
//   const [open, setOpen] = useState(false)
//   const { playing, pause } = usePlayer()
//
//   // Raw pointer offset, then sprung. Motion values, never state — this updates
//   // on every pointer move and state here would re-render the tree each frame.
//   const rawX = useMotionValue(0)
//   const rawY = useMotionValue(0)
//   const x = useSpring(rawX, { stiffness: 220, damping: 26, mass: 0.6 })
//   const y = useSpring(rawY, { stiffness: 220, damping: 26, mass: 0.6 })
//
//   const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
//     if (reduced) return
//     const r = e.currentTarget.getBoundingClientRect()
//     // Damped to 0.82 so the button trails the cursor slightly instead of being
//     // welded to it. At 1.0 it reads as a custom cursor, which the engine bans.
//     rawX.set((e.clientX - r.left - r.width / 2) * 0.82)
//     rawY.set((e.clientY - r.top - r.height / 2) * 0.82)
//   }
//
//   const onLeave = () => {
//     rawX.set(0)
//     rawY.set(0)
//   }
//
//   // Opening the trailer pauses the soundtrack. Two audio sources at once is the
//   // obvious bug, and the reader should not have to go and find the notch.
//   const openModal = () => {
//     if (playing) pause()
//     setOpen(true)
//   }
//
//   useEffect(() => {
//     if (!open) return
//     // Captured now, because by cleanup time the ref may point somewhere else.
//     const poster = posterRef.current
//     const onKey = (e: KeyboardEvent) => {
//       if (e.key === 'Escape') setOpen(false)
//     }
//     window.addEventListener('keydown', onKey)
//     const prev = document.body.style.overflow
//     // overflow:hidden is correct HERE and nowhere else on this page: the modal
//     // is a full-screen overlay, nothing behind it is scroll-bound while it is
//     // open, and it is removed on close.
//     document.body.style.overflow = 'hidden'
//     return () => {
//       window.removeEventListener('keydown', onKey)
//       document.body.style.overflow = prev
//       // Focus goes back to the thing that opened the modal, not to <body>.
//       poster?.focus()
//     }
//   }, [open])
//
//   return (
//     <section
//       className="trailer"
//       id="trailer"
//       data-ground="ink"
//       aria-labelledby="trailer-heading"
//     >
//       <div className="wrap">
//         <div className="trailer-head">
//           <div>
//             <p className="kicker">{trailer.kicker}</p>
//             <h2 className="trailer-heading" id="trailer-heading">
//               {trailer.heading}
//             </h2>
//           </div>
//         </div>
//
//         <button
//           type="button"
//           className="trailer-poster"
//           ref={posterRef}
//           onPointerMove={onMove}
//           onPointerLeave={onLeave}
//           onClick={openModal}
//           aria-label={`Play the trailer for ${site.romaji}`}
//         >
//           <img src={trailer.poster} alt="" width={1851} height={911} loading="lazy" />
//           <ImageCredit src={trailer.poster} asText />
//           <motion.span
//             className="trailer-play"
//             aria-hidden="true"
//             style={reduced ? undefined : { x, y }}
//           >
//             {trailer.playLabel}
//           </motion.span>
//         </button>
//
//         <div className="trailer-meta">
//           <p className="caption">{site.runtime} · {site.year} · Netflix</p>
//           <a
//             className="trailer-alt"
//             href={`https://www.youtube.com/watch?v=${trailer.second.id}`}
//             target="_blank"
//             rel="noopener noreferrer"
//           >
//             {trailer.second.label}
//           </a>
//         </div>
//       </div>
//
//       {open ? <TrailerModal onClose={() => setOpen(false)} /> : null}
//     </section>
//   )
// }
//
// function TrailerModal({ onClose }: { onClose: () => void }) {
//   const videoRef = useRef<HTMLVideoElement>(null)
//   const closeRef = useRef<HTMLButtonElement>(null)
//   const [playing, setPlaying] = useState(true)
//   const [progress, setProgress] = useState(0)
//
//   useEffect(() => {
//     closeRef.current?.focus()
//   }, [])
//
//   useEffect(() => {
//     const el = videoRef.current
//     if (!el) return
//     const onTime = () => {
//       if (el.duration) setProgress(el.currentTime / el.duration)
//     }
//     const onPlay = () => setPlaying(true)
//     const onPause = () => setPlaying(false)
//     el.addEventListener('timeupdate', onTime)
//     el.addEventListener('play', onPlay)
//     el.addEventListener('pause', onPause)
//     return () => {
//       el.removeEventListener('timeupdate', onTime)
//       el.removeEventListener('play', onPlay)
//       el.removeEventListener('pause', onPause)
//     }
//   }, [])
//
//   return (
//     <div
//       className="trailer-modal"
//       role="dialog"
//       aria-modal="true"
//       aria-label="Trailer"
//       onClick={(e) => {
//         if (e.target === e.currentTarget) onClose()
//       }}
//     >
//       <div className="trailer-modal-inner">
//         <button type="button" className="trailer-close" onClick={onClose} ref={closeRef}>
//           {trailer.closeLabel}
//         </button>
//
//         {trailer.videoSrc ? (
//           <>
//             <video ref={videoRef} src={trailer.videoSrc} autoPlay playsInline controls={false} />
//             {/* The hand-built control bar. Only ever rendered over a source it
//                 can actually drive. */}
//             <div className="trailer-bar">
//               <button
//                 type="button"
//                 onClick={() => {
//                   const el = videoRef.current
//                   if (!el) return
//                   if (el.paused) void el.play()
//                   else el.pause()
//                 }}
//                 aria-label={playing ? 'Pause' : 'Play'}
//               >
//                 {playing ? '❚❚' : '▶'}
//               </button>
//               <div className="trailer-range" role="progressbar" aria-label="Playback"
//                    aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
//                 <span style={{ transform: `scaleX(${progress})` }} />
//               </div>
//             </div>
//           </>
//         ) : (
//           <iframe
//             src={`https://www.youtube-nocookie.com/embed/${site.trailerId}?autoplay=1&rel=0`}
//             title={`${site.romaji} trailer`}
//             allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
//             allowFullScreen
//           />
//         )}
//       </div>
//     </div>
//   )
// }
