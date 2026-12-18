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
| Landing, marketing, company, product, shop, portfolio | `landing` | `design-taste-frontend`, in full | nothing else that designs |
| Dashboard, admin, analytics, any data-heavy screen | `dashboard` | `baseline-ui` | `notes/ui-rules.md`, then `dashboard-design` |
| Any other app screen, docs, native mobile | `app` | `impeccable` | `notes/ui-rules.md`; `baseline-ui` on Tailwind web projects |

Two kinds of page means two runs. Landing goes first, so the dashboard can inherit its look.
Never load another lane's lead skill. The lead skills contradict each other.

Only brand kit or reference images wanted: open `brandkit`, `imagegen-frontend-web` or
`imagegen-frontend-mobile`, then stop after step 3. iOS adds `apple-design`; a web app on phones adds
`mobile-native`; React Native adds `animate-expo`; SwiftUI adds `write-swift`.

**When two sources disagree:** the brief → the product's `DESIGN.md` or extracted taste → the lead
skill → `notes/` → everything else. In the dashboard lane: `baseline-ui` → `ui-rules` →
`dashboard-design`. Say which one won; do not average them.

## 2. The steps

| # | Step | Open | Must leave behind |
|---|---|---|---|
| 1 | Brief | (template below) | `briefs/<product>.md` |
| 2 | Direction, reference given | `extract-taste` | `output/<product>/taste/<slug>/index.html` |
| 2 | Direction, no reference | `ui-research` | a "Direction" section in the brief |
| 3 | Look still undecided | `prototype` | 3 working versions + the picker's address |
| | **STOP 1: the user picks** | | the choice, in the brief |
| 4 | Build | the lane's lead skill | the page, in the product repo |
| 5 | Clean up + check | section 4 | `output/<product>/checks/` and `shots/` |
| | **STOP 2: the user reviews** | | their notes, in the brief |
| 6 | Document | impeccable's `reference/document.md` | `DESIGN.md` in the product repo |
| 7 | Remember | `learn-taste` | rules the user approved, nothing else |

- **Skip 2 and 3** when the brief or an existing `DESIGN.md` already settles the look.
- **A small fix** ("fix the spacing here") starts at step 5 and reads only what it changes.
- **At a STOP, return.** A subagent cannot wait for an answer: hand back the options or the result.
- `refine-taste` listens for live browser comments, so it runs in the user's main session, not here.

### What to prototype

`prototype` handles one piece at a time. Build the piece that sets the tone.

- **landing:** the hero, with three different taste-skill heroes and palettes. Taste-skill says to take
  the first one dealt; here the user chooses, and the build uses the chosen ids.
- **dashboard:** the main view, with layouts from `dashboard-design`'s `layout-ideas.md`.
- **app:** use impeccable's own round of page structures in `reference/new-work.md` instead.

Versions must differ in layout, density or personality, not only in colour. After the pick, delete the
prototype surface and confirm that nothing imports from it.

## 3. Lane notes

**landing.** Taste-skill's rules are complete: no second builder on top. With a reference, pass its
colours through `start.mjs brand`. Finish with its own gate, run by hand (`scripts/gate.mjs`); its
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
a render, never drawn in CSS. If none is available, ship a placeholder marked `data-placeholder`, and
say so in the report. The audit fails until it is replaced.

## 4. Clean up and check

| Lane | Clean up | Check |
|---|---|---|
| landing | nothing: its own gate covers this | `gate.mjs`, `interrupt-ui`, `web-design-guidelines` |
| dashboard | `make-interfaces-feel-better` | `break-ui`, `web-design-guidelines`, audit |
| app | `unslop` in polish mode, `make-interfaces-feel-better` | `interrupt-ui`, `web-design-guidelines`, audit |

A clean-up skill fixes craft. It never changes the chosen direction.

```
node D:/GithubRepo/design-maxxing/tools/audit.mjs <url> --lane <lane> --json <output>/checks/audit.json
node D:/GithubRepo/design-maxxing/tools/look.mjs <url> --shots 4 --mobile --blur --out <output>/shots/<run>
```

Then **open every screenshot and look at it.** The audit finds what is broken; only looking finds what
is bad. Fix every FAIL, or say why it stays. Report what you saw, not "verified".

On Windows, set `CHROME_PATH` for unslop's scripts; they look for a browser on macOS and Linux only.

## 5. Where files go

| File | Place | In git |
|---|---|---|
| Brief and step log | `briefs/<product>.md` | no |
| Extracted taste, screenshots, audit results | `output/<product>/{taste,shots,checks}/` | no |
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
**Page / lane / stack / repo:**
**Reference:** <link, file, or none>
**Already decided:** <DESIGN.md path, brand assets, or none>
**Real objects named:** <each one: have it, need it, or none>
**In scope / out of scope:**
**Direction:** <filled at step 2, choice added at STOP 1>
**Log:** <step · skill · file it left>
```

## 7. Optional reference

| Open | When |
|---|---|
| `notes/fonts.md` | choosing a typeface |
| `notes/details.md` | pill buttons, sidebars with a toggle, ink/paper theming, drag-to-explore |
| `notes/ux-laws.md` | arguing about a flow or a layout choice |
| `notes/references.md` | the user wants ideas and has no reference |
| `research/components/README.md` | a section shaped like a known component |
| `research/composition/README.md` | a page reads as forced or shapeless |
| `sources.json` → `parts` | photo depth effects, UI for AI-agent products |
