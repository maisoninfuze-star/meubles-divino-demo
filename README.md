# Meuble Divino — demo

A six-page pitch build for [meubledivino.ca](https://meubledivino.ca/en), made
from the store's own products, prices and brand. Static HTML: open `index.html`
or serve the folder.

```bash
python3 -m http.server 8899
```

## What is here

| Page | What it is for |
|---|---|
| `index.html` | Film hero, editorial room grid, the mattress argument, delivery |
| `matelas.html` | The flagship. 48 live listings shown as 13 mattresses with size and firmness filters |
| `monroe.html` | Sofa page with the **fit tool** — type your room, see the walkway left |
| `chambre.html` | Bedroom set with the **room builder** — set + mattress + box spring, one total |
| `livraison.html` | Delivery, financing calculator, warranty, price matching |
| `audit.html` | The closing argument: what the current store costs, in its own numbers |

Everything is FR-first with a working EN toggle. Translations live on the
element as `data-fr` / `data-en`, so a string sits next to the markup it belongs
to. ES is not built; it uses the same mechanism and is a copy pass, not a code
change.

## The numbers on the audit page are real

Read from Divino's public `products.json` on 11 August 2026:

- **305 products, 385 variants**, median price $350
- **48 mattress listings → 13 actual mattresses** (`scripts/consolidate.py` does the merge)
- **55 duplicate listings** across the catalogue, **32 duplicated titles**
- **228 of 305 products have no variants** — sizes are sold as separate products
- **115 of 305 titles** are model names or codes
- **27 collections**, none with any description copy
- **2 size conflicts** where the URL and the filing disagree (`data/audit.json`)
- The live logo is served as `Screenshot_2026-01-29_195225.png`

`Repos cloud`/`NuageRepose` and `Matelas de 9 pouces`/`Matelas de 23 cm` are each
one mattress sold under two names — 23 cm *is* 9 inches. Those merges are by
hand in `FAMILIES` because only a person can see it.

## Build

```bash
python3 scripts/consolidate.py   # live export  -> data/catalog.json + audit.json
python3 scripts/build_data.py    # catalog.json -> src/js/catalog.js
python3 scripts/build_site.py    # src/pages/*  -> ./*.html
```

Pages are assembled from `src/pages/` (a `<main>` plus front-matter) and
`src/partials/`, so six pages share one header rather than six copies of it.

## Imagery

All of it is generated from Divino's own product cutouts through fal.ai, so the
furniture on screen is the furniture they ship.

```bash
source ~/Claude/Projects/shared-keys/fal.env
python3 scripts/render.py          # 26 stills (nano-banana edit)
python3 scripts/render_video.py    # 3 hero clips (Kling 2.5)
./scripts/encode_video.sh          # palindrome loop + mp4/webm/poster
```

`scripts/shotlist.py` holds the art direction — one `STYLE` block appended to
every shot so twenty prompts read as one photo shoot. The thirteen mattresses
use a locked camera spec, which is the point: the live store's mattress photos
have different backgrounds, different angles, and the size burned into the image.

Two things needed hand-holding and are recorded in `FIXUPS`: four mattresses
arrived still sitting on a box spring, and the bamboo one was shot upside down.
Orthoflex refused twice and was fixed with a second pass over its own render.

**`hero-salon.webm` is 836 KB** for a 10-second seamless loop — the clip is
played forward then reversed so it never jump-cuts. Total media 13.2 MB.

## Before this goes in front of the client

Three things are demo values, not Divino's:

1. **Delivery rates under $249 and off-island** ($45 / $65 / $85). The $249 free
   threshold is theirs; the rest are placeholders and the page says so.
2. **Sofa depth and height** (35 in). Their description gives only widths
   (75/58/32 in), which are real. The fit tool's answer depends on depth, so get
   the true figure before anyone quotes it.
3. **Financing.** Divided into equal instalments with no rate, because the store
   advertises financing and publishes no terms. Both pages say it is illustrative.

The review block is a labelled placeholder. No review is invented — Judge.me is
installed on their store and holds none, which is the actual finding.
