# Evidence

Raw output from the probes, the sample, and the measurement bugs found while running them. Every
number in this folder traces back to here. Re-run anything:

```
cd <a repo with playwright installed>
node D:/GithubRepo/design-maxxing/research/composition/probes/probe-stack.mjs
node D:/GithubRepo/design-maxxing/research/composition/probes/probe-motion.mjs
node D:/GithubRepo/design-maxxing/research/composition/probes/probe-scale.mjs
```

All runs: 2026-09-22, Chromium via Playwright, 1440×900, 4.5s settle, scrolled to load lazy content.

## Probe 1 — stack and structure

```
site                     vp     anims  lenis  gsap   STrig  cssTL  sticky  grounds  fonts
cosmic-pk (localhost)    25.6   4      false  false  false  0      6       0        Inter Variable / DotGothic16
gojilabs.com             7.9    0      false  true   true   0      1       4        Switzer / Clash Display Variable
holke79.com              2.3    0      false  false  false  0      0       0        Arial
nathan.tokyo             3.5    5      false  false  false  0      0       0        Times New Roman / ヒラギノ明朝
motion.zajno.com         71.9   2      true   true   true   0      29      10       Pp-neuemachina / Magilio
studio-job.com           8.6    0      false  false  false  0      0       4        Graphik / ProclamateHeavy
drakedesign.work         7.7    13     false  false  false  0      13      2        Arial / questrial
koto.studio/polkadot     10.0   3      false  false  false  0      1       2        gtKotoheim
admove.ai                13.6   0      false  false  false  0      6       3        DM Mono
museumofmoney.com        6.2    2      false  false  false  0      0       3        Manrope / Archivo Black
damngoodbrands.com       5.1    3      false  false  false  0      0       1        NeueMontreal
lenis.dev                42.1   5      true   false  false  0      4       1        Anton / Panchang
gsap.com                 10.9   0      false  true   true   0      0       2        Mori
```

Headline results:

- **`cssTL` is 0 on every site.** Not one professional page in the sample uses CSS scroll-driven
  animations. `engine.md` §6 made them the default starting point.
- **Lenis 2/13, GSAP 3/13.** Both appear together only on zajno, the most motion-dense page.
- **`grounds: 0` on cosmic-pk**, against 1–10 everywhere else.
- **Every site has a licensed display face** except holke79 (Arial, deliberately). Cosmic-pk ships
  Inter Variable.

## Probe 2 — scroll-linked transformation

Compares every element's computed `transform`, `clip-path` and `opacity` at 20% and 55% scroll
depth.

```
site            vp     transforms changing   clip-path changing   pinned
cosmic-pk       25.6   12                    0                    8
zajno           77.1   234                   19                   32
lenis.dev       42.1   10                    0                    10
nathan.tokyo    3.5    5                     0                    2
holke79         2.3    0                     0                    4
drakedesign     7.7    7                     2                    16
koto/polkadot   10.0   1                     0                    19
admove          13.6   5                     0                    9
museumofmoney   6.2    0                     0                    2
```

The result that reframed the research: **koto has one changing transform and nineteen pinned
elements.** The genre's feel comes from staging, not from motion volume.

## Probe 3 — what actually scales

```
zajno    9 elements change scale — all SVG <g> groups
koto     0
drake    0
```

## Measurement bugs, kept on purpose

**Probe 2 reported a bogus `scaling` column on its first run** — 456 for zajno, 150 for koto. The
comparison used the element's rendered-size string (`"1440x900"`) as though it were a scale factor,
so it counted lazy-load and layout shifts as scroll-scaling. Probe 3 was written to check it and
found the true counts are 9 / 0 / 0. The column was deleted.

The lesson is the one this repo keeps relearning: a red number in a report is a question, not a
verdict. Two earlier audits in `engine/audit.mjs` had the same shape of error — a viewport height
of `width × 0.62` that made a normal page look 3.5× longer on mobile, and a motion check that
counted timeline *functions* instead of keyframes and called a four-technique page monotone.

**Probe 1's `grounds` count is approximate.** It counts distinct non-transparent background colours
on elements wider than 90vw and taller than 200px. A page using full-bleed *images* rather than
colours as its section grounds would under-count. None in this sample did, but check by eye before
acting on a 0.

**`sticky` in probe 1 counts only `position: sticky`; `pinned` in probe 2 counts sticky *and*
fixed.** That is why the two tables disagree for the same site — zajno is 29 sticky, 32 pinned.

## The sample, and its bias

First pass drew from marketing and agency sites — Goji Labs, studio-job, museumofmoney,
damngoodbrands. Those are conversion pages: low motion by design. Concluding "professionals barely
animate" from that sample was wrong, and the user corrected it.

The reference class splits:

| genre | revolves around | examples | vp | motion |
|---|---|---|---|---|
| `marketing` | the information shown — dashboards, portfolios, docs, product pages | Goji Labs, studio-job, museumofmoney, damngoodbrands | 5–13 | near zero |
| `experience` | how it moves — scroll transitions are the substance | zajno, lenis.dev, koto, drakedesign | 7–77 | 16–32 pinned, masking, scrub |

The test: **strip every animation — is the page still doing its job?** Yes → `marketing`.
No → `experience`. See `README.md` for the full definitions.

Pick the genre before reading any target in this folder.

## Not sampled

- Wix templates — React Bits and Framer already gave the section vocabulary twice.
- The awwwards entries in the SVGator article (curatr-paris, tokenology, bentoml, happybase,
  abetka, cargokite, noomo-agency and others) are gallery listings, not the sites. Resolving each to
  its live URL is the obvious next expansion of the sample.
- `fundr-studios` was deliberately excluded as a reference: it is a themed Windows XP one-off, not
  the professional register being targeted.
