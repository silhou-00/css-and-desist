# Section vocabulary

A page is **assembled from named sections**, not laid out freehand. This is the layer the style
packs never had: they say how a thing looks, never what the page is made of. Given no vocabulary,
an agent invents structure, and invented structure is what reads as forced.

## The 22 archetypes

Counted from React Bits Pro — **280 blocks across 22 categories**, whose own pitch is the clearest
statement of the idea: *"Heroes, pricing, FAQs, footers and every other section a landing page
needs, each a single editable file."* The counts are how many variants that library ships, which is
a decent proxy for how much variety each archetype actually needs in practice.

| archetype | variants | job |
|---|---:|---|
| **Bento** | 42 | a grid of unequal cells; the densest way to show many things at once |
| **Hero Section** | 24 | the first screen: claim, proof, one action |
| **Social Proof** | 16 | logos, counts, quotes — borrowed credibility |
| **Navigation** | 15 | the persistent frame |
| **Pricing** | 15 | tiers and the comparison between them |
| **Stats** | 15 | a row of numbers that carry the argument |
| **Call To Action** | 14 | one decision, isolated |
| **Features** | 13 | what it does, one claim per unit |
| **About** | 12 | who, and why they can be trusted |
| **Contact** | 12 | the form and the alternatives to it |
| **Footer** | 12 | the index of everything else |
| **Blog** | 11 | an index of writing |
| **Ecommerce** | 11 | product grid, cart, checkout surfaces |
| **How It Works** | 9 | an ordered process, 3–5 steps |
| **FAQ** | 9 | objections, answered in the user's words |
| **Comparison** | 8 | this versus the alternative |
| **Showcase** | 8 | the work itself, at size |
| **Download** | 8 | platform choice and the file |
| **404** | 8 | the recovery path |
| **Auth** | 6 | sign in, sign up |
| **Profile** | 6 | a person or an account |
| **Waitlist** | 6 | one field, before launch |

Framer's marketplace splits the same ground differently — Accordions, Backgrounds, Buttons, Cards,
Carousels, Charts, Cursors, Effects, Forms, Galleries, Interactive, Loaders, Maps, Navigation,
Players, **Sections**, Text — but that is a *component* taxonomy sitting under the section one, not
a competing list. Note that **Lenis ships there as a first-class one-click component**, which is a
fair signal of how normal it is in that ecosystem.

## How to use it

**Pick the sections before writing any CSS.** Name them in the brief, in order. A page is then a
sequence — `hero → social proof → features → how it works → showcase → CTA → footer` — and every
subsequent decision is scoped to a section that already has a job.

**Most pages are 6–9 sections.** That matches the measured 5–13 viewports for the marketing genre.
More than about ten and the page is a site pretending to be a page.

**Vary the archetype.** Four `features` blocks in a row is the uniform rhythm `editorial` bans and
the thing that makes a page feel like a template. Adjacent sections should differ in *kind*, not
just in content.

**One CTA archetype per page.** Repeating the same decision in three places reads as nagging;
`engine.md` §5 already bans two CTAs with the same intent.

## What the packs should carry

Refero's `DESIGN.md` format — 2,000+ real sites reverse-engineered for AI agents — ends every
entry with a `## Components` section naming that site's *actual composed elements*: "Hero Product
Stage", "Floating Pricing Callout", "Section Anchor Navigation", "Highlights Stage". Not generic
modules — the named furniture of that specific page.

Its full shape, worth copying:

```
# <Brand> — Style Reference
  (one paragraph on composition strategy: how surfaces alternate, what leads)
## Tokens — Colors          | Name | Value | Token | Role |   ← Role is the load-bearing column
## Tokens — Typography      per family: substitute, weights, sizes, line-heights,
                            tracking, OpenType features, Role
### Type Scale
## Tokens — Spacing & Shapes
### Spacing Scale · Border Radius · Shadows · Layout
## Components               ← the named sections of that page
```

Two things ours lack: a **Role** against every colour, and a **Components** list. A token with no
role is a swatch; an agent given swatches distributes them by taste, which is how the accent ends
up in four places.

The composition paragraph is worth the most per word. Refero on Apple:

> *"Apple treats the product page as a white gallery: enormous product photography occupies the
> centre while compact black typography gives each claim a controlled, almost editorial weight. The
> page alternates seamless white storytelling sections with #f5f5f7 feature bands containing
> oversized #ffffff cards."*

That single paragraph carries section rhythm, ground alternation, scale relationships and restraint
— more usable direction than a banned list of the same length.

## Where to look

Two kinds of reference, and confusing them is how a design job becomes a shopping trip.

**Pattern references — look, name the archetype, then build it.** No code leaves these.

| source | what it is good for |
|---|---|
| `reactbits.dev/pro/blocks` | the 22 archetypes above, and how much variety each needs |
| `framer.com/marketplace/components/` | the same vocabulary under different category names — a cross-check |
| `wix.com/website/templates` | whole-page assemblies: which archetypes co-occur, and in what order |
| `styles.refero.design/` | the `DESIGN.md` format above, and composition paragraphs worth more per word than any banned list |
| `svgator.com/blog/website-animation-examples-and-effects/` | motion vocabulary — named effects, and kinetic type in particular |

**Component libraries — the same use, plus code is available on terms.** Browse them to *identify*
an archetype and see it moving, which is something a static gallery cannot give you:

`obsidianui.dev` · `ui.watermelon.sh` · `bklit.com` · `rareui.com` — plus one
listed in `research/components/local-sources.md`

Whether you may install one, replicate it, or neither is **not** decided here — see
`research/components/registry.md`. The four above install; the fifth has its own notes there.

**Check `research/components/README.md` first.** Nineteen components from these libraries are
already replicated and catalogued with their mechanisms. A solved archetype beats a browsed one,
and it costs one table read instead of five site visits.

## Sources

- React Bits Pro — Animated Blocks, category counts read off the filter chips, 2026-09-22
- Framer Marketplace — Components, category list, 2026-09-22
- Refero Styles — `DESIGN.md` format, Apple iPhone Duo entry, 2026-09-22
- Component libraries — obsidianui, watermelon, bklit, rareui, and one further; endpoints probed
  2026-09-24, catalogued in `research/components/`
