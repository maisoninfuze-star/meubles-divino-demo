# Meuble Divino — design direction

## The brief behind the brief

Win the contract. The client has a Shopify Horizon store: navy header, white body,
sale banners, four-across product grids. A demo that improves that store loses,
because "nicer version of what I have" is a maintenance quote, not a redesign
quote. The demo has to be visibly a different category of object.

## Scene

A Montreal couple in their thirties, on the sofa at nine at night, kids down,
phone in hand, deciding whether $1,050 on a bedroom set from a shop in Ahuntsic
beats the same money at Structube. Evening. Lamp light. Thumb, not mouse.

That sentence sets the bar for legibility rather than the palette: prices,
dimensions and delivery dates have to read at arm's length on a phone, which
rules out the delicate end of "premium" whatever colour the page is.

## Lane

**Furniture-trade catalogue, colour-blocked.** The reference is Hem's product
plates with the plainspoken confidence of a 1970s Sears furniture catalogue:
flat fields of colour, the product photographed large and straight, dimensions
treated as typography rather than hidden in a spec table.

Not editorial-magazine. That lane — display serif, italic pull quotes, ruled
columns, tiny tracked labels, cream paper — is where v1 of this demo landed and
it is the saturated default of 2026. The v1 stack was Fraunces + Inter on
`--paper: #fbf9f6` with `01 / 02 / 03` above each section, which is the AI
fingerprint almost exactly.

**Inverse test.** A competitor describing v1: "premium furniture site, warm
neutrals, full-bleed lifestyle photography, elegant serif headings." That is the
modal landing page for the category, so v1 restarted.

## Colour — Divino's own

The palette is the client's. `#2C437E` is lifted off their header and stays the
brand colour.

| Role | Value | Where |
|---|---|---|
| `--surface` | `oklch(0.988 0.002 267)` | the page |
| `--surface-2` / `-3` | `0.958` / `0.922` | panels, inputs, image beds |
| `--navy` | `oklch(0.398 0.108 267)` | #2C437E — headings, prices, primary buttons |
| `--navy-deep` | `oklch(0.232 0.062 267)` | the strong bands, menu, footer, film ground |
| `--tint` | `oklch(0.905 0.034 258)` | pale blue — the marquee band and product plates |
| `--sky` | `oklch(0.745 0.102 252)` | light blue — emphasis on navy, where navy cannot go |
| `--ink` / `-dim` / `-mute` | `0.248` / `0.430` / `0.515` | type on the page |
| `--on-dark` / `-dim` / `-mute` | `0.985` / `0.855` / `0.720` | type on navy |

An earlier pass retired the navy on the theory that it was what made the demo
look like the live store. That was the wrong diagnosis and the client's brand
colour is not ours to throw away. The resemblance was structural: the three-zone
commerce header, the tile grid, the trust strip, a theme's system type. Those
are gone, and the navy can stay.

Two rules keep it from drifting back into the live store's look:

- **The page is white and the navy is an act.** Divino's site paints navy across
  a permanent header bar, where it becomes wallpaper. Here it arrives in whole
  bands — the plates section, the menu, the footer — and the white between them
  is what makes it land.
- **There is no second hue.** A warm accent was tried and removed. Emphasis is
  value inside the one blue: navy on white, `--sky` on navy, `--tint` for the
  fields a warm colour used to hold. Monochrome needs fewer rules and cannot
  drift off-brand.

Neutrals are tinted toward the navy's own hue (267) rather than toward warm,
which keeps the page out of the cream-and-beige register without going cold. No
cream, sand, paper, linen or parchment token — those names are the tell.

## Type

Font choice ran the procedure rather than the reflex.

Voice words: **sturdy, plainspoken, generous.** A shop that keeps stock, owns its
truck, and answers its own phone.

Reflex picks were Fraunces, Playfair, Cormorant — all rejected as training-data
defaults, and Fraunces specifically because v1 already used it.

- **Display — Bricolage Grotesque.** Variable, with width and optical-size axes.
  Set wide, heavy and tight. It has enough irregularity to read as drawn rather
  than defaulted, which suits a family shop better than a luxury serif.
- **Body and UI — Archivo.** Neutral workhorse, real tabular numerals, holds up
  at 14px on a phone where most of this will be read.

The pairing is character-grotesque against neutral-grotesque, with extreme weight
contrast (800 display against 400 body) doing the work. No serif anywhere, which
is what keeps the page out of the editorial lane.

## Components that replace the generic ones

Each of these exists because its predecessor was the thing that made the demo
look like the client's own site.

| Was | Is | Why |
|---|---|---|
| Sticky bar, logo left, nav centre, cart right | Minimal top row plus a full-screen overlay menu with hover previews | The three-zone commerce header is the strongest structural resemblance to the live store |
| Four-item trust strip | Running marquee on a pale blue band | The strip is on their site and on every Shopify theme |
| `01 / 02 / 03` chapter numbers | Removed | Numbered section markers are scaffolding unless the section is genuinely a sequence |
| Tracked uppercase eyebrow on every section | Removed | Kicker-per-section is AI grammar, not voice |
| Four-tile room grid | Hover-reveal index: text rows, image tracks the cursor | A tile grid is what the live store already does |
| Product cards on white | Colour plates: the product on pale blue and navy fields, with one photographic plate for variety | The plates are the lane |
| Fade-and-rise on every section | Motion matched per section; one signature load | Uniform scroll-reveal is the saturated default |

## Motion

One signature entrance: the mark draws, the wordmark rises, the card lifts. Once
per session, skippable, injected by script so there is no curtain without
JavaScript.

After that, motion is per-section rather than one reflex applied to everything:
the marquee runs, the index image tracks the cursor, the mattress panel pins
while its copy advances. `prefers-reduced-motion` gets a static equivalent for
each, not a blanket disable.

## Responsive

Below 620px the mattress cards rotate: square thumbnail left, everything else
right. A 4:3 photograph at full phone width is ~280px of image per product,
which across twelve mattresses is two items per screen and no way to compare
them — the catalogue's own problem, moved into the layout. Sideways, each row
costs ~150px and the list runs 2.2 screens instead of nine.

## What stays

The logo. The armchair mark is well drawn and it is what the client owns; it is
redrawn as vector for the intro rather than replaced. Every product, price,
dimension and delivery promise stays real — the argument is that their catalogue
deserves this, so inventing stock would defeat it.
