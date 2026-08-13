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

That sentence forces a dark surface. It also forces prices, dimensions and
delivery dates to be legible at arm's length on a phone, which rules out the
delicate end of "premium".

## Lane

**Furniture-trade catalogue, drenched in colour.** The reference is Hem's
colour-blocked product plates with the plainspoken confidence of a 1970s Sears
furniture catalogue: flat fields of pigment, the product photographed large and
straight, dimensions treated as typography rather than hidden in a spec table.

Not editorial-magazine. That lane — display serif, italic pull quotes, ruled
columns, tiny tracked labels, cream paper — is where v1 of this demo landed and
it is the saturated default of 2026. The v1 stack was Fraunces + Inter on
`--paper: #fbf9f6` with `01 / 02 / 03` above each section, which is the AI
fingerprint almost exactly.

**Inverse test.** A competitor describing v1: "premium furniture site, warm
neutrals, full-bleed lifestyle photography, elegant serif headings." That is the
modal landing page for the category, so v1 restarted.

## Colour — drenched

One dominant surface, one pigment accent, one relief.

| Role | Value | Where |
|---|---|---|
| `--soil` | `oklch(0.19 0.021 62)` | dominant surface, ~60% of the page |
| `--soil-up` | `oklch(0.245 0.024 62)` | lifted panels, menu, inputs |
| `--bone` | `oklch(0.945 0.009 84)` | type on soil; relief sections |
| `--ochre` | `oklch(0.77 0.152 74)` | the brand act: prices, CTAs, marquee, rules |
| `--clay` | `oklch(0.52 0.128 38)` | second product plate |
| `--moss` | `oklch(0.42 0.056 148)` | third product plate |

Espresso rather than a neutral black: the chroma toward 62° keeps it in the same
family as oak, walnut and wool, so the product photography sits in the page
instead of on it. The photography is warm and sunlit and becomes the colour.

Divino's navy `#2C437E` is retired from the surface. It is the single strongest
"this is the same site" signal, and it was carrying continuity that the logo
already carries on its own.

No cream, sand, paper, linen or parchment token. Those names are the tell.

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
| Four-item trust strip | Running marquee in ochre | The strip is on their site and on every Shopify theme |
| `01 / 02 / 03` chapter numbers | Removed | Numbered section markers are scaffolding unless the section is genuinely a sequence |
| Tracked uppercase eyebrow on every section | Removed | Kicker-per-section is AI grammar, not voice |
| Four-tile room grid | Hover-reveal index: text rows, image tracks the cursor | A tile grid is what the live store already does |
| Product cards on white | Colour-blocked plates: product on ochre, clay and moss fields | The plates are the lane |
| Fade-and-rise on every section | Motion matched per section; one signature load | Uniform scroll-reveal is the saturated default |

## Motion

One signature entrance: the mark draws, the wordmark rises, the card lifts. Once
per session, skippable, injected by script so there is no curtain without
JavaScript.

After that, motion is per-section rather than one reflex applied to everything:
the marquee runs, the index image tracks the cursor, the mattress panel pins
while its copy advances. `prefers-reduced-motion` gets a static equivalent for
each, not a blanket disable.

## What stays

The logo. The armchair mark is well drawn and it is what the client owns; it is
redrawn as vector for the intro rather than replaced. Every product, price,
dimension and delivery promise stays real — the argument is that their catalogue
deserves this, so inventing stock would defeat it.
