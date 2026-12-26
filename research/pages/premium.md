# Premium pages

The default mode for a landing page. One quiet system repeated, with the product as the only loud thing. Measured
in December 2026 on Apple's iPhone page, Linear and Aman, then tried on six full pages.

**The system is the same inside one page, never from page to page.** Five pages built to one shape came out looking
alike. Take the shape, the ground colour, the typeface and the first screen from the subject: a list of buildings
wants a map, a chair wants a drawing at true scale. Two pages in a set may not share a first screen or a typeface.

## The system, decided once per page

- **Type:** one family, easy to read at heading size. Very fat or joined display letters are for a name, never for headings. One opening line, one size for every section heading, one lead, one body, and at most one
  large closing line. One heading weight. Emphasis in a lead is ink against grey, never italics or a second colour.
- **Colour:** either quiet (one light ground, one dark) or deep (grounds in a strong colour from the subject). Plain white
  behind many pictures looks unfinished: tint it. Plus ink, grey, and one accent, only for things you can press or have
  chosen.
- **Shape:** one corner radius for pictures, one for buttons. No shadows, badges, stickers, tinted panels, or small
  labels above headings.
- **Width:** one text column, one picture width, plus edge to edge. Nothing sits off the grid.
- **Gaps:** the five tokens in `notes/ui-rules.md`, Spacing. Generous between sections, small inside a group. Text that
  changes keeps room for its longest version.

## Pictures carry it

- A real picture, film or screen of the product leads every section. Only a statement, the details and the booking may
  be type alone. If the pictures do not exist, stop and ask. Never fill the gap with drawings, icons or cards.
- **Film first.** Use the client's film when there is one. Without it, a photograph can be made to live: one small
  WebGL pass over the same picture that moves only what would move there (water, leaves, steam, a flame, city lights),
  slowly, by a few pixels. Look at it at full size: regular ripples and square sparkles give it away. The plain picture
  stays underneath for browsers without WebGL and for reduced motion.
- **Go in close once:** two or three materials, large, on the dark ground.
- **Vary where the words sit**, not the style: above the picture, on an empty part of it, beside it, below it. The same
  heading-left, paragraph-right row in every section reads as a template.
- **Software shows itself.** A sharp screenshot, or its window rebuilt so the visitor can use it, with invented data
  (the footer says so, see Words). On a laptop show fewer, larger things instead of shrinking it all: words in it stay 12 px or more. No panel
  left half empty. Inside the window the product keeps its own colours, fonts and shadows.
- **Plain parts become the product.** A map is the real land, a calendar shows something true about each day, a door
  is cut from a photograph of the door. A list of facts stays a list.

## Movement

- Three moves at most. One small one, reused the same way everywhere, and one or two showpieces.
- A showpiece shows the product doing something true: doors that fold open, day turning into night. The screen is held
  while it happens, and a line of words marks the start and the end.
- When a showpiece has a clear before and after, let one scroll play all of it and stop on the result: `tools/snap.js`,
  rules in `research/transitions/README.md`, Stops. One such section per page.
- The scroll never scales, tilts or drifts a picture. Everything else is still, or answers a press.

## Words

- Headings are short facts, six words or fewer, and end with a full stop.
- **The page never talks about itself.** No note beside a window or a picture that explains it ("this is a working copy",
  "with made-up projects", "pick any of them"), and no disclaimer up there. If a control needs a sentence, fix the control.
  What has to be said, such as invented data or who does not make it, is one short line in the footer.
- One idea per section, one paragraph under it. Details go in one table near the end.
- Price and the main button are on the first screen and stay in reach in a slim bar. It hides during a showpiece.
- **Not released yet:** say so on the first screen, in the price's place and in plain words ("Coming soon for Windows"). It is a
  line of text, not a button that does nothing. The main button shows the product working instead. No slim bar is needed.
  No invented price, date, users or reviews, and ask before collecting email addresses.
- End on something: the name, what it means, the next date. A page should not just stop.

About 12 to 20 screens. Longer needs film.

## Three examples, not templates

| | Lead with | Middle | End |
|---|---|---|---|
| Product (Apple) | the object, very close | one capability per section | compare, price, buy |
| Software (Linear) | the real app, working | one job per section, real screens | proof, start |
| Hospitality (Aman) | the place, whole | what a day there is like | details, dates |
