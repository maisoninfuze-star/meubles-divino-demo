#!/usr/bin/env python3
"""
Render the demo's images through fal.ai and write them into src/img/.

  python3 scripts/render.py            # anything not already rendered
  python3 scripts/render.py hero-salon # just these
  python3 scripts/render.py --force    # redo everything

Shots with a source image go through nano-banana edit, which keeps the product
identical while replacing everything around it. Shots without one are text to
image through the same model family so the light matches.

Renders run eight at a time; a shot that fails is reported and skipped rather
than taking the batch down with it.
"""
import concurrent.futures as cf
import json
import os
import sys
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotlist import SHOTS, build_prompt, mattress_shots  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "src", "img")
KEY = os.environ.get("FAL_KEY")

EDIT_MODEL = "fal-ai/nano-banana/edit"
GEN_MODEL = "fal-ai/nano-banana"


def post(url, payload):
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode(),
        headers={"Authorization": "Key " + KEY, "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=300) as r:
        return json.load(r)


def render(shot):
    name = shot["name"]
    dest = os.path.join(OUT, name + ".jpg")
    prompt = build_prompt(shot)

    if shot["srcs"]:
        body = {
            "prompt": prompt,
            "image_urls": shot["srcs"],
            "num_images": 1,
            "output_format": "jpeg",
        }
        if shot.get("aspect"):
            body["aspect_ratio"] = shot["aspect"]
        res = post("https://fal.run/" + EDIT_MODEL, body)
    else:
        body = {"prompt": prompt, "num_images": 1, "output_format": "jpeg"}
        if shot.get("aspect"):
            body["aspect_ratio"] = shot["aspect"]
        res = post("https://fal.run/" + GEN_MODEL, body)

    imgs = res.get("images") or []
    if not imgs:
        raise RuntimeError("no image returned: " + json.dumps(res)[:200])
    urllib.request.urlretrieve(imgs[0]["url"], dest)
    return name, os.path.getsize(dest)


def main():
    if not KEY:
        sys.exit("FAL_KEY not set — source ~/Claude/Projects/shared-keys/fal.env")
    os.makedirs(OUT, exist_ok=True)

    args = [a for a in sys.argv[1:] if not a.startswith("-")]
    force = "--force" in sys.argv

    shots = list(SHOTS)
    mat = os.path.join(ROOT, "data", "mattresses.json")
    if os.path.exists(mat):
        shots += mattress_shots(json.load(open(mat)))

    if args:
        shots = [s for s in shots if s["name"] in args]
    if not force:
        shots = [s for s in shots if not os.path.exists(os.path.join(OUT, s["name"] + ".jpg"))]

    if not shots:
        print("nothing to render — all shots present (use --force to redo)")
        return

    print("rendering %d shot(s)" % len(shots))
    ok = fail = 0
    with cf.ThreadPoolExecutor(max_workers=8) as pool:
        futs = {pool.submit(render, s): s["name"] for s in shots}
        for f in cf.as_completed(futs):
            name = futs[f]
            try:
                n, size = f.result()
                ok += 1
                print("  ok    %-22s %6d KB" % (n, size // 1024))
            except Exception as e:
                fail += 1
                print("  FAIL  %-22s %s" % (name, str(e)[:160]))
    print("done: %d rendered, %d failed" % (ok, fail))


if __name__ == "__main__":
    main()
