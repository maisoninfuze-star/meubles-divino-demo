#!/usr/bin/env python3
"""
Turn Divino's live Shopify export into the catalogue the demo runs on.

The live store sells one mattress as four products. `care-plus-single-mattress`,
`care-plus-double-mattress`, `care-plus-king-mattress` and
`spinal-rest-copy-copy-copy` are the same CareCore in four sizes, and the store
shows them as four tiles that differ only in price. Several families were then
duplicated a second time under a second name — `Repos cloud` and `NuageRepose`
are one mattress off the same photograph, as are `Matelas de 9 pouces` and
`Matelas de 23 cm`, which are the same 9 inches written twice.

FAMILIES below is the merge, done by hand because only a human can tell that
23 cm and 9 pouces are the same mattress. Everything else — sizes, prices,
images, copy — is read from the live data, so the demo quotes the real store.

Writes data/catalog.json (the site) and data/mattresses.json (the renderer).
"""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# canonical slug -> (display name FR, display name EN, [live handles], firmness, height_in, type)
#
# Two families are merged across two store names: `Matelas de 9 pouces` /
# `Matelas de 23 cm` is one mattress with its height written in both units, and
# `Repos cloud` / `NuageRepose` is one mattress named twice off one photograph.
FAMILIES = [
    ("mousse-5", "Matelas mousse 5 pouces", "5-inch Foam Mattress",
     ["5-foam-mattress-firm-compact-single-size",
      "5-foam-double-mattress-firm-practical-versatile-montreal",
      "5-foam-queen-mattress-firm-practical-versatile-montreal"],
     "Ferme", 5, "Mousse"),
    ("orthoflex", "Orthoflex", "Orthoflex",
     ["orthotop-spring-mattress-double-copy", "orthotop-spring-mattress-double",
      "orthotop-spring-mattress"], "Ferme", 6, "Ressorts"),
    ("bambou-9", "Matelas bambou 9 pouces", "9-inch Bamboo Foam Mattress",
     ["9-bamboo-foam-single-mattress-spine-friendly-support",
      "9-bamboo-foam-double-mattress-spine-friendly-support",
      "9-bamboo-foam-queen-mattress-spine-friendly-support"],
     "Moyen-ferme", 9, "Mousse"),
    ("confort-prestige", "Confort Prestige", "Prestige Comfort",
     ["comfortable-sleep-single-mattress-medium-firm",
      "comfortable-sleep-double-mattress-medium-firm",
      "comfortable-sleep-queen-mattress-medium-firm",
      "comfortable-sleep-king-mattress-medium-firm"], "Moyen", 8, "Ressorts"),
    ("aura-sommeil", "AuraSommeil", "AuraSleep",
     ["easy-go-single-mattress-pocket-coil-support",
      "easy-go-double-mattress-pocket-coil-support-montreal",
      "easy-go-queen-mattress-pocket-coil-support-montreal",
      "easy-go-king-mattress-pocket-coil-support-montreal"], "Moyen", 8, "Mousse"),
    ("carecore", "CareCore", "CareCore",
     ["care-plus-single-mattress-medium-firm", "care-plus-double-mattress-medium-firm",
      "spinal-rest-copy-copy-copy", "care-plus-king-mattress-medium-firm"],
     "Moyen", 10, "Hybride"),
    ("repos-cloud", "Repos Cloud", "Cloud Rest",
     ["cozy-cloud-copy", "cozy-cloud-mattress-double", "cozy-cloud-copy-copy-copy",
      "cozy-cloud-mattress-king"], "Moelleux", 10, "Mousse mémoire"),
    ("nova-sommeil", "NovaSommeil", "NovaSleep",
     ["memory-copy", "memory-copy-copy", "memory-copy-copy-copy",
      "memory-copy-copy-copy-copy"], "Moyen-moelleux", 11, "Mousse mémoire"),
    ("spine-align", "SpineAlign", "SpineAlign",
     ["spinal-rest-copy", "spinal-rest-copy-copy", "spinal-rest-copy-copy-copy-copy"],
     "Ferme", 11, "Hybride"),
    ("reve-aise", "RêveAisé", "EasyDream",
     ["dream-mattress-single", "dream-mattress-double", "dream-mattress-queen",
      "dream-mattress-king"], "Moyen", 12, "Hybride"),
    ("platinum-sommeil", "PlatinumSommeil", "PlatinumSleep",
     ["platinum-series-single-mattress-nano-pocket-coil-support",
      "platinum-series-double-mattress-nano-pocket-coil-support-montreal",
      "platinum-series-queen-mattress-nano-pocket-coil-support-montreal",
      "platinum-series-king-mattress-nano-pocket-coil-support-montreal"],
     "Moyen-ferme", 12, "Hybride"),
    ("lumina-deluxe", "Lumina Deluxe", "Lumina Deluxe",
     ["hudson-deluxe-queen-mattress-tencel-memory-foam",
      "hudson-deluxe-double-mattress-tencel-memory-foam-montreal",
      "hudson-deluxe-queen-mattress-tencel-memory-foam-montreal",
      "hudson-deluxe-king-mattress-tencel-memory-foam-montreal"],
     "Moelleux", 13, "Euro-Top"),
    ("soutien-ferme", "Soutien Ferme", "Firm Support",
     ["brick-copy", "brick-copy-copy", "brick-copy-copy-copy",
      "brick-copy-copy-copy-copy"], "Extra-ferme", 10, "Ressorts ensachés"),
]

SIZES = [
    ("simple", "Simple 39\"", "Twin 39\"", 39, 75),
    ("double", "Double 54\"", "Double 54\"", 54, 75),
    ("queen", "Queen 60\"", "Queen 60\"", 60, 80),
    ("king", "King 78\"", "King 78\"", 78, 80),
]

TAG_SIZE = {"mattress_single": "simple", "mattress_double": "double",
            "mattress_queen": "queen", "mattress_king": "king"}


def strip_html(h):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h or "")).strip()


def size_from_tag(tags):
    for t in tags:
        if t.lower() in TAG_SIZE:
            return TAG_SIZE[t.lower()]
    return None


def size_from_handle(handle):
    h = handle.lower()
    # 'single' before 'double' would misread nothing, but check the longest first
    for needle, size in (("single", "simple"), ("double", "double"),
                         ("queen", "queen"), ("king", "king")):
        if needle in h:
            return size
    return None


def main():
    prods = []
    for f in ("prod_1.json", "prod_2.json"):
        prods += json.load(open(os.path.join(ROOT, "data", f)))["products"]
    by = {p["handle"]: p for p in prods}

    catalog, render_list, missing, conflicts = [], [], [], []
    for slug, fr, en, handles, firm, height, kind in FAMILIES:
        live = [by[h] for h in handles if h in by]
        missing += [h for h in handles if h not in by]
        if not live:
            continue

        rows = []
        for p in live:
            # The tag is what the store filters on, so the tag is the size the
            # customer is sold. Where the URL disagrees, that is a real defect
            # worth reporting rather than quietly papering over.
            tagged, in_url = size_from_tag(p["tags"]), size_from_handle(p["handle"])
            if tagged and in_url and tagged != in_url:
                conflicts.append((p["handle"], in_url, tagged, p["title"]))
            price = float(p["variants"][0]["price"])
            cmp_at = p["variants"][0].get("compare_at_price")
            rows.append(dict(size=tagged or in_url, price=price,
                             compare_at=float(cmp_at) if cmp_at else None,
                             handle=p["handle"],
                             image=p["images"][0]["src"].split("?")[0] if p["images"] else None))

        # Anything still unsized takes the next free size, cheapest first —
        # the store prices small to large without exception.
        unknown = [r for r in rows if not r["size"]]
        taken = {r["size"] for r in rows if r["size"]}
        for r, s in zip(sorted(unknown, key=lambda r: r["price"]),
                        [s[0] for s in SIZES if s[0] not in taken]):
            r["size"] = s

        rows = [r for r in rows if r["size"]]
        rows.sort(key=lambda r: [s[0] for s in SIZES].index(r["size"]))

        desc = max((strip_html(p["body_html"]) for p in live), key=len, default="")
        hero = next((r["image"] for r in rows if r["image"]), None)

        catalog.append(dict(
            slug=slug, name_fr=fr, name_en=en, firmness=firm,
            height_in=height, kind=kind, description_fr=desc,
            image=hero, live_handles=[p["handle"] for p in live],
            sizes=[dict(
                key=r["size"],
                label_fr=next(s[1] for s in SIZES if s[0] == r["size"]),
                label_en=next(s[2] for s in SIZES if s[0] == r["size"]),
                w=next(s[3] for s in SIZES if s[0] == r["size"]),
                l=next(s[4] for s in SIZES if s[0] == r["size"]),
                price=r["price"], compare_at=r["compare_at"],
            ) for r in rows],
        ))
        if hero:
            render_list.append([slug, hero + "?width=1200"])

    out = os.path.join(ROOT, "data")
    json.dump(catalog, open(os.path.join(out, "catalog.json"), "w"),
              ensure_ascii=False, indent=2)
    json.dump(render_list, open(os.path.join(out, "mattresses.json"), "w"),
              ensure_ascii=False, indent=2)

    live_count = sum(1 for p in prods
                     if p["product_type"] == "Matelas"
                     or any("Mattress" in t for t in p["tags"]))
    json.dump(dict(live_listings=live_count, distinct=len(catalog),
                   removed=live_count - len(catalog),
                   size_conflicts=[dict(handle=h, url_says=u, filed_as=t, title=ti)
                                   for h, u, t, ti in conflicts]),
              open(os.path.join(out, "audit.json"), "w"), ensure_ascii=False, indent=2)

    print("live mattress listings : %d" % live_count)
    print("distinct mattresses    : %d" % len(catalog))
    print("listings removed       : %d" % (live_count - len(catalog)))
    if missing:
        print("handles not found      : %s" % ", ".join(sorted(set(missing))))
    for m in catalog:
        pr = [s["price"] for s in m["sizes"]]
        print("  %-18s %-22s %d sizes  $%.0f-%.0f" %
              (m["slug"], m["name_fr"][:22], len(m["sizes"]), min(pr), max(pr)))
    if conflicts:
        print("\nSIZE CONFLICTS — the URL and the filing disagree, so the "
              "customer can be shipped the wrong bed:")
        for h, u, t, ti in conflicts:
            print("  %-62s url says %-6s filed as %s" % (h[:62], u, t))


if __name__ == "__main__":
    main()
