#!/usr/bin/env python3
"""
Assemble the demo's pages from src/pages/ + src/partials/.

Six pages sharing one header by copy-paste would be six headers within a day,
so each page file holds only its own <main> and a short front-matter block:

    <!--
    title: Matelas — Meuble Divino
    desc:  Treize matelas, quatre formats, un prix par format.
    nav:   matelas
    js:    src/js/matelas.js
    -->

Everything else — <head>, header, footer, scripts — comes from the template.
Output goes to the project root so the demo is a folder you can open or drop
on a static host with no configuration.
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = os.path.join(ROOT, "src", "pages")
PARTS = os.path.join(ROOT, "src", "partials")


def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def front_matter(src):
    m = re.match(r"\s*<!--(.*?)-->", src, re.S)
    if not m:
        return {}, src
    meta = {}
    for line in m.group(1).strip().splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            meta[k.strip().lower()] = v.strip()
    return meta, src[m.end():]


def main():
    base = read(os.path.join(PARTS, "base.html"))
    header = read(os.path.join(PARTS, "header.html"))
    footer = read(os.path.join(PARTS, "footer.html"))

    built = 0
    for fn in sorted(os.listdir(PAGES)):
        if not fn.endswith(".html"):
            continue
        meta, body = front_matter(read(os.path.join(PAGES, fn)))

        scripts = ""
        for js in filter(None, (s.strip() for s in meta.get("js", "").split(","))):
            scripts += '  <script src="%s"></script>\n' % js

        # Mark the current page in the nav so the underline lands in the right
        # place without every page hand-editing a copy of the nav.
        nav = meta.get("nav", "")
        head = header.replace('data-nav="%s"' % nav, 'data-nav="%s" aria-current="page"' % nav) \
            if nav else header

        html = (base
                .replace("{{TITLE}}", meta.get("title", "Meuble Divino"))
                .replace("{{DESC}}", meta.get("desc", ""))
                .replace("{{BODYCLASS}}", meta.get("bodyclass", ""))
                .replace("{{HEADER}}", head)
                .replace("{{BODY}}", body.strip())
                .replace("{{FOOTER}}", footer)
                .replace("{{SCRIPTS}}", scripts.rstrip()))

        with open(os.path.join(ROOT, fn), "w", encoding="utf-8") as f:
            f.write(html)
        built += 1
        print("  %-18s %6d B" % (fn, len(html)))

    print("built %d page(s)" % built)
    if not built:
        sys.exit("no pages found in %s" % PAGES)


if __name__ == "__main__":
    main()
