#!/usr/bin/env python3
"""
Cut products out of their backgrounds for the colour plates.

  python3 scripts/cutouts.py

The plates sit the product on a flat field of ochre, clay, moss or bone. That
only works with a real alpha channel — a white JPEG on an ochre field is a white
rectangle. Divino's own photography is already shot on white, which is the
easiest case for a matting model, so these come back clean.

Output: src/img/plate-*.png
"""
import concurrent.futures as cf
import json
import os
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "src", "img")
KEY = os.environ.get("FAL_KEY")
MODEL = "fal-ai/birefnet/v2"
CDN = "https://cdn.shopify.com/s/files/1/0661/8002/2360/files/"

# name -> source. Remote URLs are Divino's own product photography; local names
# are the studio renders this project already produced.
JOBS = [
    ("plate-monroe",   CDN + "8J33A02_2.jpg?width=1600"),
    ("plate-ember",    CDN + "8J31A02.jpg?width=1600"),
    ("plate-platinum", "matelas-platinum-sommeil.jpg"),
    ("plate-lumina",   "matelas-lumina-deluxe.jpg"),
]


def api(url, payload):
    req = urllib.request.Request(
        url, data=json.dumps(payload).encode(),
        headers={"Authorization": "Key " + KEY, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=300) as r:
        return json.load(r)


def upload(path):
    init = api("https://rest.alpha.fal.ai/storage/upload/initiate?storage_type=fal-cdn-v3",
               {"content_type": "image/jpeg", "file_name": os.path.basename(path)})
    with open(path, "rb") as f:
        body = f.read()
    put = urllib.request.Request(init["upload_url"], data=body, method="PUT",
                                 headers={"Content-Type": "image/jpeg"})
    urllib.request.urlopen(put, timeout=180)
    return init["file_url"]


def cut(name, src):
    url = src if src.startswith("http") else upload(os.path.join(OUT, src))
    res = api("https://fal.run/" + MODEL, {
        "image_url": url,
        "output_format": "png",       # alpha does not survive a JPEG
        "refine_foreground": True,    # cleans the edge halo left by matting
    })
    img = res.get("image") or (res.get("images") or [None])[0]
    if not img:
        raise RuntimeError("no image: " + json.dumps(res)[:200])
    dest = os.path.join(OUT, name + ".png")
    urllib.request.urlretrieve(img["url"], dest)
    return name, os.path.getsize(dest)


def main():
    if not KEY:
        sys.exit("FAL_KEY not set")
    todo = [(n, s) for n, s in JOBS
            if "--force" in sys.argv or not os.path.exists(os.path.join(OUT, n + ".png"))]
    if not todo:
        print("nothing to cut")
        return
    with cf.ThreadPoolExecutor(max_workers=4) as pool:
        futs = {pool.submit(cut, n, s): n for n, s in todo}
        for f in cf.as_completed(futs):
            n = futs[f]
            try:
                nm, size = f.result()
                print("  ok    %-18s %6d KB" % (nm, size // 1024))
            except Exception as e:
                print("  FAIL  %-18s %s" % (n, str(e)[:180]))


if __name__ == "__main__":
    main()
