# Small details worth copying

Patterns read from public posts. None of them ships a library.

## Pill button with an icon
[Ariakit](https://www.instagram.com/reel/DgQdaYhCFeA/). Round ends take space from the text and push the
icon off centre. The icon side gets the vertical padding, so the icon is concentric with the round end;
the text side gets extra, so it looks like the 16px it is meant to be (8 / 10 / 20 in the example).

```css
button {
  --py: 0.5em; --px: 1em;
  --pill: calc(var(--py) + 0.5lh);          /* radius of the round end */
  --r: var(--pill);
  padding: var(--py) var(--px);
  gap: max(var(--py), var(--px) - (1lh - 1cap) / 2);
  border-radius: var(--r);
}
.icon  { width: 1lh; height: 1lh; margin-inline-start: calc(var(--py) - var(--px)); }
.label { --edge: calc(var(--r) * (1 - pi / 4) * var(--r) / var(--pill)); margin-inline-end: var(--edge); }
```

The video shows every line except the last `margin-inline-end`, which is inferred from its 16 → 20px result.

## Sidebar toggle that never moves
[Ariakit](https://www.instagram.com/reel/DgAudA9CJwl/). The open/close button sits at the same pixel in
both states (0px of travel, against 192px when it rides on the sidebar's edge). The active tab joins the
page with equal radii (14px, inside and outside curves), and the whole change takes 300ms.

## Ink and paper
[SANROK](https://x.com/SANROKstudio/status/2129238868545146917). One pair of colours instead of two
themes: warm paper and a blue-black ink swap roles. Nothing is pure white or black, the main button flips
with the pair, and the artwork stays on paper and fades into the ink. Check contrast both ways.

## Physical browsing
[The Design Shop](https://www.instagram.com/p/De_wbM_gdoD/), from its caption. Drag to explore a product
grid, always with a plain grid or list as the other mode. A loading screen shows a counter. Horizontal
scroll is for a story, never for a list.
