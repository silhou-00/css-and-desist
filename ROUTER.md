# ROUTER

Read this first, every run. It says which skill to open at each step and what that step must leave
behind. Skills are third-party, pinned in `sources.json`, and live in `vendor/`.

**Open skills by path.** `node sync.mjs --list` prints every `SKILL.md` path; if `vendor/` is missing,
run `node sync.mjs`. Read the file and follow it. Do not wait for a skill to trigger by itself: several
(`prototype`, `learn-taste`, `review-animations`) are set so that it never will.

**A step is done when its file exists.** Log each one in the brief. No file, no next step.

## 1. Pick one lane per page

| Page | Lane | Lead skill | Also open |
|---|---|---|---|
| Landing, marketing, company, product, shop, portfolio | `landing` | `design-taste-frontend`, in full | what step 4a names; nothing else that designs |
| Dashboard, admin, analytics, any data-heavy screen | `dashboard` | `baseline-ui` | `notes/ui-rules.md`, then `dashboard-design` |
| Any other app screen, docs, native mobile | `app` | `impeccable` | `notes/ui-rules.md`; `baseline-ui` on Tailwind web projects |

Two kinds of page means two runs. Landing goes first, so the dashboard can inherit its look.
Never load another lane's lead skill. The lead skills contradict each other.

**A landing page also has a mode.** Write it in the brief and in the storyboard (`"mode"`).

| Mode | For | Rules |
|---|---|---|
| `premium`, the default | a business selling something: product, software, hotel, clinic, company | `research/pages/premium.md`: one quiet system, large pictures, three moves at most |
| `story` | a personal, fan, game, event, campaign or portfolio page, or when the user asks for it | the storyboard below as written: a different move into each section |

Nobody named one: take the row that fits, premium when unsure, and say which you took. Never mix them. A page that is
quiet and busy at once is neither.

Only brand kit or reference images wanted: open `brandkit`, `imagegen-frontend-web` or
`imagegen-frontend-mobile`, then stop after step 3. iOS adds `apple-design`; a web app on phones adds
`mobile-native`; React Native adds `animate-expo`; SwiftUI adds `write-swift`.

**When two sources disagree:** the brief → the product's `DESIGN.md` or extracted taste → the user's own taste
file, if one was handed over (two copies that differ: use the newer and say so) → the lead
skill → `notes/` → everything else. In the dashboard lane: `baseline-ui` → `ui-rules` →
`dashboard-design`. Say which one won; do not average them.

## 2. The steps

| # | Step | Open | Must leave behind |
|---|---|---|---|
| 1 | Brief | (template below) | `briefs/<product>.md` |
| 2 | Direction, reference given | `extract-taste` | `output/<product>/taste/<slug>/index.html` |
| 2 | Direction, no reference | `ui-research`; on a landing page "Templates first" below comes before it | a "Direction" section in the brief; landing: `output/<product>/templates/` |
| 3 | Look still undecided | `prototype` | the working versions "What to prototype" asks for + their address |
| | **STOP 1: the user picks** | | the choice, in the brief |
| 4a | Storyboard, landing only | "The storyboard" below | `output/<product>/storyboard.json` |
| 4b | Build | the lane's lead skill | the page, in the product repo |
| 5 | Clean up + check | section 4 | `output/<product>/checks/` and `shots/` |
| | **STOP 2: the user reviews** | | their notes, in the brief |
| 6 | Document | impeccable's `reference/document.md` | `DESIGN.md` in the product repo |
| 7 | Remember | `learn-taste` | rules the user approved, nothing else |

- **Skip 2 and 3** when the brief or an existing `DESIGN.md` already settles the look. Never skip 4a on a new landing
  page: a settled look is not a story.
- **A small fix** ("fix the spacing here") starts at step 5 and reads only what it changes.
- **At a STOP, return.** A subagent cannot wait for an answer: hand back the options or the result.
- `refine-taste` listens for live browser comments, so it runs in the user's main session, not here.

### Templates first

Landing only, when there is no reference. Look at finished pages before drawing one: a layout that already works beats one
made up from nothing.

1. **Search** the [Framer](https://www.framer.com/marketplace/templates/) and
   [Wix](https://www.wix.com/website/templates) galleries, then GitHub, for this kind of page. Open the live preview, not the
   thumbnail. Add two or three real sites that sell the same kind of thing.
2. **Keep** screenshots of four to six in `output/<product>/templates/`. Measure at one width: heading size, text width,
   where the picture sits, gaps.
3. **Choose a base for each version**, a different one each, and write in the brief: name, address, price, licence, what
   was taken, and one that was turned down and why.

**Take how the page is arranged, never the thing itself.** A free template is still somebody's work: free to use inside
Framer or Wix is not free to copy out. No code, pictures, words, icons or fonts from it. Code only from a repo whose licence
allows it (MIT, Apache, ISC), with its notice kept. No licence file means no. Do not buy or sign up for anything.
A site that refuses automated visits is left alone.

### What to prototype

`prototype` handles one piece at a time. Build the piece that sets the tone. How many is set here, not by the skill's
own default of three: **two** for a premium landing page, **three** for a story page or a dashboard. Its picker bar suits one
part. Versions that are whole screens get a page each and a plain index page that links to them.

- **landing, premium:** the first screen and the section after it, at least twice: one **clean** (minimal, straight to the
  point) and one **rich** (deep colour, a strong picture edge to edge). A different picture leading and typeface each
  time, all inside `premium.md`. A product with a typeface of its own keeps it in both; the versions then differ in layout,
  ground and picture.
- **landing, story:** the hero, with three different taste-skill heroes and palettes. Taste-skill says to take
  the first one dealt; here the user chooses, and the build uses the chosen ids.
- **dashboard:** the main view, with layouts from `dashboard-design`'s `layout-ideas.md`.
- **app:** use impeccable's own round of page structures in `reference/new-work.md` instead.

Versions must differ in layout, density or personality, not only in colour. After the pick, delete the
prototype surface and confirm that nothing imports from it.

### The storyboard

Landing only, both modes, before any code. A page built without one comes out plain: every section slides up the same
way, the words would fit any competitor, and the visitor leaves with questions. Write it in this order.

1. **Questions.** Open `research/pages/visitor-questions.md`, take the list for this kind of page, and put in
   `says` the exact words on the page that answer each one. The first four are answered in the first third of
   the page. An unanswered question needs a `why`; half an answer has both. A page of two kinds (a café that
   sells beans) takes the list of its main job and borrows from the other. Never invent a fact, a price or a
   review to fill one.
2. **Sections**, six to nine (premium: up to eleven), each with one job. No two neighbours with the same layout, and
   never picture-left text-right repeated down the page.
3. **A hook for each:** the reason to scroll once more. Kinds are in the same file.
4. **A picture or a source for each.** In order: the client's own photographs → a licensed photograph → a part
   from `research/components/README.md` or `tools/parts.mjs` (three a page at most) → the lead skill's own
   effects. A heading with text beside it is not a source; a section left plain says `"picture": null`. A picture
   still missing says `"need"` and what to ask the client for. A stand-in must be true: a page about one kind
   of bean shows that kind, and another shop's front is never shown as theirs. Data looks
   like the thing it measures: water level is drawn as water, a pool length as a pool.
5. **A move into each**, from `research/transitions/README.md`, chosen because of what the two sections are.
   *Story:* four or more different ones, never the same twice in a row, two sections left plain. *Premium:* three at
   most in the whole page, the small one repeated. For the first section it is how the page opens. Moves that happen inside a held section go in `inside`, a name or a list.
6. **One loud thing per screen.** Say which it is; everything else on that screen stays quiet. If the screen has
   a control, using it changes the loud thing. One section is the showpiece, the one a reader would describe
   to someone else. Premium may have two, and lists `"picture": null` on three sections at most.

```json
{ "page": "stay", "mode": "story",
  "questions": [ { "q": "What does it cost?", "section": "#open", "says": "18,500 a night" },
                 { "q": "Why should I trust it?", "why": "no reviews yet, asked the client" } ],
  "sections":  [ { "id": "#open", "hook": "tonight's real sunset time", "loud": "the house from the air",
                   "picture": "pics/hill.webp", "source": "client photograph", "move": "fold", "inside": "callouts",
                   "showpiece": true, "layout": "full screen, words lower right" } ] }
```

**Who decides what.** The storyboard counts as part of the brief, so it wins over taste-skill on:

- movement tied to the scroll and held sections (taste-skill allows neither outside its own dealt moments);
- page length, number and order of sections, and words placed on a picture, as long as they are easy to read;
- facts: taste-skill lets an agent write plausible hours and prices. Not here. On a sample page for something
  made up they are allowed, and one line in the footer says so. Nowhere else, in any mode: a page never explains itself
  ("this is a working copy", "with made-up projects").

In premium mode `research/pages/premium.md` also wins on type, colour, shape and layout: do not deal a palette or a
hero, and pass the one accent through `start.mjs brand`.

Taste-skill decides everything else: spacing, contrast, copy, forms, and in story mode type and colour. Its `gate.mjs` will print FAIL
for `scroll-linked`, `scroll-reveal`, `pinned` or `moment-none` on moves the storyboard asked for. Leave those
open and list them in the report as expected. Do not waive them, and fix every other FAIL.

The gate also expects every section to be one screen tall, a nav bar, and nothing past the container. In premium mode those
are not our rules. It reads a rebuilt app window as page text: words scrolled out of view in a panel come out as
`overlap-text` and `text-contrast`. Look at each kind once, fix the real ones, and report the rest by kind and count with
the reason. Set `CHROME_PATH` before running it. It can take over three minutes.

Copy how a component works and replace how it looks. Put the storyboard in the report, in plain words.

## 3. Lane notes

**landing.** Taste-skill leads: no second builder on top. Parts and moves from the storyboard are not one.
With a reference, pass its colours through `start.mjs brand`. Finish with its own gate, run by hand (`scripts/gate.mjs`); its
automatic hook only fires when the skill was started as a skill, so never rely on it. Report the last
`GATE:` line as printed.

**dashboard.** Take colours, fonts, radius and icons from the product's `DESIGN.md`. Do not run any
taste-skill script here: dealing a palette also switches on its gate, which would grade the dashboard
as a marketing page. No animation unless the brief asks. On a stack without Tailwind, keep baseline's
rules and skip the ones that name Tailwind classes. Leave out `dashboard-design`'s sign-off block with
the author's links.

**app.** Set `IMPECCABLE_NO_TELEMETRY=1` and `DO_NOT_TRACK=1` on every impeccable command. On first use
it downloads its engine from GitHub and checks it against a pinned checksum. Do not install its hooks
unless the user asks; run `impeccable detect --json --changed` once at the end instead.

**Motion, any lane where the brief asks for it:** `animate` for one element, `choreograph` for several
moving together, `gestures` for drag and swipe, `animation-performance` when frames drop.

**Any page with a real object in the brief** (a device, a room, food, a person): it is a photograph or
a render, never drawn in CSS or SVG. No client photograph: use a licensed stand-in, credit it on the page,
and list it in the report for the client to replace. Only when nothing fits, ship a placeholder marked
`data-placeholder`; the audit fails until it is replaced.

**Pictures are sharp at the size they are shown.** Look at each one at full size before building around it.
A blurry picture saved larger is still blurry; so is most output of "upscale" tools. Replace it, or show it
smaller. A full-screen picture wants a file 2400 px wide or more and a smaller one for phones. Ask for the
pictures early: five or more large ones for a place, a product or a person, each showing something different.

## 4. Clean up and check

| Lane | Clean up | Check |
|---|---|---|
| landing | nothing: its own gate covers this | `gate.mjs`, `interrupt-ui`, `web-design-guidelines`, audit with the storyboard |
| dashboard | `make-interfaces-feel-better` | `break-ui`, `web-design-guidelines`, audit |
| app | `unslop` in polish mode, `make-interfaces-feel-better` | `interrupt-ui`, `web-design-guidelines`, audit |

A clean-up skill fixes craft. It never changes the chosen direction.

```
node D:/GithubRepo/design-maxxing/tools/audit.mjs <url> --lane <lane> --json <output>/checks/audit.json
node D:/GithubRepo/design-maxxing/tools/audit.mjs <url> --story <output>/storyboard.json --sheets <output>/shots/walk   # landing
node D:/GithubRepo/design-maxxing/tools/look.mjs <url> --shots 4 --mobile --blur --out <output>/shots/<run>
```

Then **open every screenshot and look at it.** The audit finds what is broken; only looking finds what
is bad. Fix every FAIL, or say why it stays. Report what you saw, not "verified".

On a landing page the audit also counts the different gaps and presses every choice to see whether the page jumps
(`notes/ui-rules.md`, Spacing and Text that changes). Fix both before anyone sees the page. It presses nothing that could
send, order or delete, so try steppers and forms by hand.

**A landing page that shows the product's own window**, rebuilt in HTML: put `data-app-window` on its outer element. The
audit then leaves the product's colours, fonts, shadows and gaps out of the page's count. The window's own frame still counts.
Never put it on a section or anything with a page heading in it: that fails. **Not released yet:** `"unreleased": true` at the
top of the storyboard.

The audit takes the mode from the storyboard, or from `--mode premium|story`, and judges by that mode's rules. It cannot
see taste: a smooth plaster surface or mist can score as blurry. Look, then say so.

On a landing page the audit scrolls the whole page and saves what it saw every half screen. `look.mjs` stops at
four places and misses what happens between. After reading the sheets, do this once:

1. Name the two plainest screens. Rebuild them, or say why plain is right there. In premium, quiet is fine and empty
   is not: a plain screen needs a better picture or a truer part, never one more effect.
2. Check that no text, line or button covers the subject of a picture, on a phone too.
3. Look at the middle of every move. Nothing that is leaving may jump, resize or show a ghost.
4. Use every control once, and scroll the page with reduced motion on.
5. Run the audit and look again.

On Windows, set `CHROME_PATH` for unslop's scripts; they look for a browser on macOS and Linux only.

## 5. Where files go

| File | Place | In git |
|---|---|---|
| Brief and step log | `briefs/<product>.md` | no |
| Storyboard, extracted taste, screenshots, audit results | `output/<product>/` | no |
| `DESIGN.md`, final images, fonts | product repo | yes |
| Prototypes | product repo, deleted after the pick | no |
| `.taste-skill/`, `.impeccable/build/` | product repo | no: ask before adding ignore lines |

**This repo is public.** Nothing about a client goes outside `briefs/` and `output/`.

Use the product's existing `DESIGN.md` wherever it already is (root, `design/`, `documents/design/`).
Never create a second one, and ask before replacing one.

To leave the lead skill in the product repo for later sessions:
`node D:/GithubRepo/design-maxxing/sync.mjs --install <lane> <repo>`

## 6. Brief template

```markdown
# <product> — rev <n>
**Asked (verbatim):**
**Page / lane / mode / stack / repo:**
**Reference:** <link, file, or none>
**Already decided:** <DESIGN.md path, brand assets, or none>
**Real objects named:** <each one: have it, need it, or none>
**In scope / out of scope:**
**Direction:** <filled at step 2, choice added at STOP 1>
**Visitors ask (landing):** <real questions from messages, reviews or sales calls, or none>
**Pictures (landing):** <how many, how wide, which are missing>
**Templates (landing):** <name, address, price, licence, what was taken, one turned down>
**Log:** <step · skill · file it left>
```

## 7. Optional reference

| Open | When |
|---|---|
| `notes/fonts.md` | choosing a typeface |
| `notes/details.md` | pill buttons, sidebars with a toggle, ink/paper theming, drag-to-explore |
| `notes/ux-laws.md` | arguing about a flow or a layout choice |
| `notes/references.md` | the user wants ideas and has no reference |
| `research/components/README.md` | dashboard or app: a part shaped like a known component |
| `research/composition/README.md` | a page reads as forced or shapeless |
| `sources.json` → `parts` | photo depth effects, 3D and drawn-landscape effects, UI for AI-agent products |
