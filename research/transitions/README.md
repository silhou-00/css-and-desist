# Transitions

How one section turns into the next. The code is in `moves.js`: ten movements that ran on a real page,
original to this studio. Open it only for the ones your storyboard names, and copy those into the product repo.

A page reads as plain when every section arrives the same way. The usual page only slides up; the next most
usual fades each block in. Both are the same move repeated.

## Choose by meaning

Pick the move from what the two sections *are*. If you cannot finish the sentence "it moves like this
because …", use a plain cut.

`fold` opens and closes the page. `slit`, `iris`, `rise` and `weave` bring a section in over the one before
(`move` in the storyboard). `callouts`, `track`, `becomes` and `lightsOn` happen inside a section that is held
(`inside`).

| Move | It says | Fits | Screens |
|---|---|---|---|
| `fold` | come in / goodbye | doors, shutters, boxes, covers. Opens on load, half closes at the end | 2.3 s on load |
| `callouts` | look closer at this | facts pinned to one strong picture | 0.35 per fact |
| `slit` | behind this line is more | water, a horizon, a drawer, light under a door | 0.8 + 0.25 rest |
| `track` | walk along it | rooms, a street, a timeline, a production line | width of the row ÷ 1.3 |
| `iris` | this one thing | a plate, a lamp, a lens, a coin | 0.6 |
| `becomes` | this is also that | two round, square or long things: plate → sun, button → door | 0.85 |
| `lightsOn` | time passed | day → night, off → on, before → after, with matching pictures | 1.2 |
| `rise` | here is the ground truth | the outline of real data: land heights, a price history, a sound wave | 0.7–0.9 |
| `weave` | made by hand, piece by piece | cloth, fences, rows of a table, anything in bands | 1.0 |
| plain cut | stop and read | questions, prices, forms, small print | 0 |

## Rules

These are for story mode. A premium page follows `research/pages/premium.md`: three moves at most, one of them reused
everywhere. Rules 2, 3 and 5 hold in both.

1. **Never the same move twice in a row, and none more than twice.** Four or more different ones on a landing
   page with six sections or more.
2. **Every move is followed by a rest**, about a quarter of a screen where nothing moves. Text sits still
   while it is meant to be read. Never swap words in the middle of a move.
3. **Something must change** within every 1.25 screens of a held section, or it feels stuck.
4. **Leave two sections plain.** Questions and booking are for reading. A page where everything moves is as
   monotone as one where nothing does.
5. **No move zooms the page in and back out between sections.** It reads as a fault. No backgrounds drifting
   behind text at another speed, either.
6. **Close with the opening.** Running the first move backwards at the end makes the page feel finished.
7. **The booking or buying button works at every moment**, moves or not, and never sits on the subject of a
   picture.

## Stops: one scroll plays the whole move

A scroll-snap for a held section. The reader sees the start, scrolls once, the move plays to its end and the page rests
on the result. Scrolling up once plays it back. It is a way to drive a move, not another move. Good in both modes.

**Use it** when the section has a clear before and after, and halfway is not worth stopping at: loose names become a
list, parts become the whole, closed becomes open. **Not** for reading, prices, questions or forms, nor for a move the
reader wants to stop inside, such as day turning into night. One section per page, two on a long story page. Never the
whole page.

Copy `tools/snap.js` into the product, load it before the page's own script, then `snap(section, [0, .9])`: the stops, in
screen heights from the section's top. In a component, call `off()` when it unmounts.

- **Two stops are usual, four at most.** Each is a finished picture: whole subject, nothing cut off, even gaps around it.
  Text that only belongs to the first stop may fade to give the second one room; the heading stays.
- **It never pulls back.** Plain CSS `scroll-snap-type` returns to the last stop after a small scroll, which reads as a
  fault. This goes on in the reader's direction.
- **Leaving is free.** About a quarter of a screen of held space after the last stop, then the page scrolls as usual.
- **About 1.4 seconds** for a long move. Longer feels stuck.
- **Phones, short windows and reduced motion get no stops:** there the before and the after stand one below the other.
- Not together with Lenis. There, use `lenis/snap`.

Check by hand: one notch down and up, five quick notches, a touchpad flick, a slow finger, Page Down, a scrolling list
inside the section, a reload at the second stop.

## How they go wrong

| Seen | Cause | Fix |
|---|---|---|
| The next section flashes at the top before its turn | the stage is visible at progress 0 | hide it until progress > 0 (`stage` does this) |
| Clicks land on nothing | an unopened stage lies on top of the page | `pointer-events:none` on the section, `auto` on the stage once it is 70% open |
| A held section slides away early, leaving a dark band | a bottom margin shortens the distance `position:sticky` can travel | give it a wrapper of the full height, never a margin |
| Lines cross their own labels | line starts at the middle of the note | start it from the edge that faces the target |
| A cross-fade looks like a blurred photo | two pictures half visible for too long | keep any fade under 0.3 of a screen, or start it at 40% |
| `becomes` shows a ghost of the first picture | the colour wash starts too late | full wash by 45% of the move |
| Works on desktop, cut off on a phone | positions fixed for a wide picture | on narrow screens show one callout at a time and pan the picture to it |
| The browser address bar makes everything jump | `innerHeight` changes while scrolling a phone | measure the height of a `100lvh` box, and ignore resizes that keep the width |
| Stutter once, then fine | pictures decoded on first use | `img.decode()` early; upload shader pictures before they are needed |

**Reduced motion:** the page must be complete with none of this running. Build that version first: sections in
order, each at its natural height, all text visible. `moves.js` adds `mv-still` to `<html>` and does not hold
anything.

**Links into a held section** land where its stage is still arriving. Point them at an element after the move.

**Smooth scrolling (Lenis, MIT)** is worth adding only when half the page is tied to the scroll. `lerp` about
0.11. Never slow the scroll down to make a move last longer: give it more height.

`audit.mjs` measures how much of the page only slides past. The page these came from: 15%, against 86% for the
version of the same page that was rejected as plain.
