# UI rules

For dashboards and other app screens. **Spacing** and **Text that changes** are for landing pages too; on the rest,
landing pages follow taste-skill.
Source: three public Design Motion reels ([colour](https://www.facebook.com/reel/2353636352127882),
[icons](https://www.facebook.com/reel/1144657391310960),
[spacing](https://www.facebook.com/reel/1324677346454502)), read from their frames. The exceptions are ours.
`tools/audit.mjs --lane dashboard` measures the rules marked **[audit]**.

## Colour
- 60% background, 30% cards and sidebar, 10% accent. The accent belongs to the main action.
- At most three accent elements per screen. **[audit]** Counts buttons, navigation and selection, not
  chart data (`data-viz`) or real status colours (`data-status`).
- Two strong colours at the same size look cheap. Shrink the third one.
- Tint the greys about 4% toward the accent.
- Blur test: a blurred screenshot shows three flat zones, not confetti. `tools/look.mjs --blur`

## Spacing
- One scale: 4, 8, 16, 24, 32, 48. **[audit]** Heatmap cells and chart bars are exempt.
- Space groups things: small inside a group, large between groups (8 against 32). Not 8 against 16.
- Three gap sizes per panel: tight 8, default 16, section 32. A dense full page may use more.
- Space follows type: a large heading needs more room under it (32, not 8).
- Edges land on the 8px grid.

**Landing pages** use the same scale and carry it on for full-width sections. The reel stops at 48 because it shows app
screens; the larger sizes are ours. Set five tokens once, and give every wrapper one of them. **[audit]**

| Token | Between | Phone | Tablet 768+ | Laptop 1280+ | Large 1800+ |
|---|---|---|---|---|---|
| `--g1` | parts of one component | 8 | 8 | 8 | 8 |
| `--g2` | related things | 16 | 16 | 24 | 24 |
| `--g3` | groups | 48 | 48 | 48 | 64 |
| `--g4` | sections | 96 | 128 | 160 | 192 |
| `--m` | content and the page edge | 24 | 48 | 64 | 96 |

Never widen a gap by eye: move it to the next level. A drawing at a real scale keeps its own measures.

## Text that changes
- Give text that changes room for its longest version, in width and height, so nothing around it moves. **[audit, landing
  only]** On an app screen press each choice by hand: the audit will not, because a choice there can save data.
  Captions, answers, prices, dates, counts, button labels, selected rows.
- Measure it at every width: put each version in a hidden copy and hold the tallest as `min-height`. The longest string
  is not always the tallest block. `tools/steady.js` does this: copy it into the product, load it before the page's own
  script, then `steady(element, () => [every version it can show, as HTML])`. A third argument, `'width'`, holds the
  width instead. Escape anything a visitor typed first: the versions are set as HTML.
- A chosen row may change colour or gain a mark, not grow. Bold, italic or an icon can push it to a second line.
- Pictures that swap share one box. Text sized to fit its box is sized for the widest version.

## Icons
- One set per product. **[audit]** Keep the set a project already has; otherwise Phosphor: regular
  weight in the app, duotone on the landing page.
- One stroke width. **[audit]** Match it to the text: stroke 1.5 beside weight 500.

| Set | Licence | Good for |
|---|---|---|
| Lucide | ISC | the safe default, and the most common look |
| Phosphor | MIT | six weights from one set |
| Heroicons | MIT | small and clean, about 300 |
| Tabler | MIT | breadth: 5,000+, including the odd ones |
| Iconoir | MIT | an editorial feel |
