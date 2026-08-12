#!/usr/bin/env python3
"""
Render the hero film clips through fal.ai (Kling 2.5) and write them to src/video/.

  python3 scripts/render_video.py             # anything missing
  python3 scripts/render_video.py hero-salon  # just these
  python3 scripts/render_video.py --force

Each clip animates a still that already exists in src/img/, so the furniture in
the film is the furniture in the catalogue. The direction is deliberately
almost-still: a slow push, curtains breathing, light creeping. Furniture film
reads as expensive when the camera barely moves — anything faster makes an
image model warp the very edges the product is judged on.

Video generation runs on the queue API and takes a few minutes per clip, so
this polls rather than blocking on one request.
"""
import concurrent.futures as cf
import json
import os
import sys
import time
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "src", "video")
KEY = os.environ.get("FAL_KEY")
MODEL = "fal-ai/kling-video/v2.5-turbo/pro/image-to-video"

# Uploaded stills the video model reads from. fal needs a URL, so the local
# still is pushed to fal storage first.
SHOTS = [
    dict(
        name="hero-salon",
        still="hero-salon.jpg",
        duration="5",
        prompt=(
            "Extremely slow, smooth cinematic dolly-in toward the sofa, as if on a "
            "motion-control rail. The sheer linen curtains breathe gently in a draft. "
            "Warm sunlight creeps almost imperceptibly across the pale oak floor. "
            "The olive tree's leaves stir very slightly. "
            "The sofa, the coffee table and the rug stay perfectly still and perfectly "
            "solid — no warping, no morphing, no change of shape or colour. "
            "Locked-off elegance, no camera shake, no cuts, no people, no text. "
            "Photoreal interior cinematography, shallow depth of field, 24fps."
        ),
    ),
    dict(
        name="hero-chambre",
        still="ember-room.jpg",
        duration="5",
        prompt=(
            "Very slow cinematic lateral drift to the right across the bedroom, "
            "revealing the dresser and mirror. Morning light strengthens gently on "
            "the white linen bedding. Curtains stir faintly. "
            "The bed, nightstands and dresser stay perfectly still and structurally "
            "identical — no warping, no morphing, no change of shape or finish. "
            "No people, no text, no cuts. Photoreal, calm, expensive."
        ),
    ),
    dict(
        name="hero-detail",
        still="monroe-detail.jpg",
        duration="5",
        prompt=(
            "Extremely slow macro push across the upholstery seam, raking light "
            "travelling along the stitching and grain. The material stays completely "
            "still and unchanged — only the light moves. "
            "No people, no text, no cuts. Tactile, photoreal, very shallow focus."
        ),
    ),
]


def api(url, payload=None, method=None):
    data = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(url, data=data, method=method,
                                 headers={"Authorization": "Key " + KEY,
                                          "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.load(r)


def upload(path):
    """Push a local still to fal storage and return its URL."""
    name = os.path.basename(path)
    init = api("https://rest.alpha.fal.ai/storage/upload/initiate?storage_type=fal-cdn-v3",
               {"content_type": "image/jpeg", "file_name": name})
    with open(path, "rb") as f:
        body = f.read()
    put = urllib.request.Request(init["upload_url"], data=body, method="PUT",
                                 headers={"Content-Type": "image/jpeg"})
    urllib.request.urlopen(put, timeout=180)
    return init["file_url"]


def render(shot):
    name = shot["name"]
    dest = os.path.join(OUT, name + ".mp4")
    still = os.path.join(ROOT, "src", "img", shot["still"])
    if not os.path.exists(still):
        raise RuntimeError("missing still: " + shot["still"])

    url = upload(still)
    job = api("https://queue.fal.run/" + MODEL, {
        "prompt": shot["prompt"],
        "image_url": url,
        "duration": shot.get("duration", "5"),
        "negative_prompt": "warping, morphing, distortion, wobbling furniture, "
                           "melting edges, people, hands, text, watermark, "
                           "fast motion, camera shake, jump cut",
        "cfg_scale": 0.5,
    })

    status_url = job["status_url"]
    deadline = time.time() + 900
    while time.time() < deadline:
        time.sleep(10)
        st = api(status_url)
        if st.get("status") == "COMPLETED":
            res = api(job["response_url"])
            urllib.request.urlretrieve(res["video"]["url"], dest)
            return name, os.path.getsize(dest)
        if st.get("status") in ("FAILED", "ERROR"):
            raise RuntimeError("job failed: " + json.dumps(st)[:200])
    raise RuntimeError("timed out after 15 min")


def main():
    if not KEY:
        sys.exit("FAL_KEY not set")
    os.makedirs(OUT, exist_ok=True)

    args = [a for a in sys.argv[1:] if not a.startswith("-")]
    force = "--force" in sys.argv
    shots = [s for s in SHOTS if not args or s["name"] in args]
    if not force:
        shots = [s for s in shots if not os.path.exists(os.path.join(OUT, s["name"] + ".mp4"))]
    if not shots:
        print("nothing to render")
        return

    print("rendering %d clip(s) — a few minutes each" % len(shots))
    with cf.ThreadPoolExecutor(max_workers=3) as pool:
        futs = {pool.submit(render, s): s["name"] for s in shots}
        for f in cf.as_completed(futs):
            n = futs[f]
            try:
                nm, size = f.result()
                print("  ok    %-16s %6d KB" % (nm, size // 1024))
            except Exception as e:
                print("  FAIL  %-16s %s" % (n, str(e)[:200]))


if __name__ == "__main__":
    main()
