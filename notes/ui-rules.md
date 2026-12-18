# UI rules

For dashboards and other app screens. Landing pages follow taste-skill instead.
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
