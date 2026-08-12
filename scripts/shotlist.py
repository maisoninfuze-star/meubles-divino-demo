"""
Shot list for the Meuble Divino demo.

Every image in the demo comes from here. The point of a single file is that the
whole set reads as one photo shoot rather than twenty prompts: STYLE below is
appended to every shot, so the light, the floor and the palette stay put while
only the room and the product change.

Sources are Divino's own product cutouts, so the furniture in a render is the
furniture the customer receives.
"""

# One apartment, one afternoon, one photographer.
STYLE = (
    "Editorial interior photography for a furniture catalogue. Montreal apartment: "
    "wide-plank pale oak floor, white plaster walls, tall windows with sheer linen "
    "curtains. Soft directional late-morning daylight, warm and low-contrast. "
    "Warm neutral palette — cream, oak, walnut, muted sage, aged brass. "
    "35mm lens, eye level, natural perspective, gentle depth of field. "
    "Styling is restrained: two props at most, generous empty floor, nothing cluttered. "
    "Contact shadows ground every object on the floor. "
    "No people, no text, no signage, no watermarks."
)

FIDELITY = (
    "The reference furniture must appear EXACTLY as given — identical silhouette, "
    "proportions, cushion count, colour, material, stitching and leg style. "
    "Do not redesign, restyle or substitute it."
)

CDN = "https://cdn.shopify.com/s/files/1/0661/8002/2360/files/"


def src(name):
    return CDN + name + "?width=1600"


# name, source image(s), prompt, aspect
SHOTS = [
    # ---------------------------------------------------------------- home
    dict(
        name="hero-salon",
        srcs=[src("8J33A02_2.jpg")],
        aspect="21:9",
        prompt=(
            "Place this exact sofa in a wide, airy corner living room seen from a "
            "slight distance so the room breathes around it. Tall window on the left "
            "throwing a long rectangle of sun across the oak floor. A low walnut "
            "coffee table, a soft cream wool rug, one tall olive tree in a stone pot. "
            "The sofa sits right of centre; the left third of the frame is open, "
            "sunlit floor. Calm, expensive, unhurried."
        ),
    ),
    dict(
        name="room-salon",
        srcs=[src("8J31A02.jpg")],
        aspect="4:5",
        prompt=(
            "Place this exact armchair in a quiet reading corner. Oak floor, a small "
            "round side table with a ceramic cup, a brass floor lamp arcing overhead, "
            "a stack of books. Warm light from a window just out of frame right. "
            "Vertical composition with the chair centred and space above it."
        ),
    ),
    dict(
        name="room-chambre",
        srcs=[src("8J33A02.jpg")],
        aspect="4:5",
        prompt=(
            "Ignore the reference furniture's type and render instead a serene queen "
            "bedroom in the same house and the same light: an upholstered bed dressed "
            "in rumpled white linen, two walnut nightstands, a single ceramic vase, "
            "morning sun across the duvet. Vertical composition. Reference is for "
            "colour palette and material feel only."
        ),
    ),
    dict(
        name="room-manger",
        srcs=[],
        aspect="4:5",
        prompt=(
            "A dining corner in the same Montreal apartment: a solid oak dining table, "
            "four upholstered chairs in oatmeal fabric, a linen runner, one bowl of "
            "lemons, a paper pendant lamp above. Late morning light from a tall window. "
            "Vertical composition, table angled into frame."
        ),
    ),
    dict(
        name="room-matelas",
        srcs=[],
        aspect="4:5",
        prompt=(
            "A bed made up in crisp white bedding, seen close and low so the mattress "
            "edge and the layered sheets fill the frame. Soft morning light, a sliver "
            "of oak floor, one linen pillow slightly creased. Quiet, restful, tactile. "
            "Vertical composition."
        ),
    ),
    dict(
        name="showroom",
        srcs=[],
        aspect="16:9",
        prompt=(
            "The interior of a well-lit modern furniture showroom in Montreal: sofas "
            "and dining sets arranged in open vignettes on a polished concrete floor, "
            "tall industrial windows down one side, warm pendant lighting overhead, "
            "pale oak accents. Wide establishing shot, calm and orderly, no people."
        ),
    ),
    # ------------------------------------------------------- sofa PDP (Monroe)
    dict(
        name="monroe-room",
        srcs=[src("8J33A02_2.jpg")],
        aspect="4:3",
        prompt=(
            "Place this exact sofa against a plaster wall in a bright living room. "
            "A walnut coffee table with a ceramic bowl, a cream rug beneath, a framed "
            "print leaning against the wall to the right. Sun rakes in from the left. "
            "The sofa is the subject, shot straight on and generously framed."
        ),
    ),
    dict(
        name="monroe-detail",
        srcs=[src("8J33A02_2.jpg")],
        aspect="1:1",
        prompt=(
            "Extreme close macro of this exact sofa's arm and seat cushion junction — "
            "the grey leather-look upholstery, the seam stitching, the corner of the "
            "cushion, a hint of the black tapered metal leg below. Raking window light "
            "picking out the grain of the material. Tactile, premium, shallow focus."
        ),
    ),
    dict(
        name="monroe-loveseat",
        srcs=[src("8J32A02.jpg")],
        aspect="4:3",
        prompt=(
            "Place this exact loveseat in a smaller apartment living room — the same "
            "house, a tighter corner. A slim side table, a folded throw over one arm, "
            "a window behind and to the right. Shot three-quarter from the left."
        ),
    ),
    dict(
        name="monroe-armchair",
        srcs=[src("8J31A02.jpg")],
        aspect="4:3",
        prompt=(
            "Place this exact armchair beside a tall window, angled three-quarters "
            "toward the camera. A small walnut stool alongside with a folded newspaper. "
            "Long soft shadow across the oak floor. Quiet and considered."
        ),
    ),
    # -------------------------------------------------------- bedroom set PDP
    dict(
        name="ember-room",
        srcs=[src("8J33A02.jpg")],
        aspect="4:3",
        prompt=(
            "Ignore the reference furniture type. Render a complete queen bedroom set "
            "in the same house and light: a tall upholstered headboard bed in warm "
            "grey, matching walnut nightstands either side with brass pulls, a low "
            "dresser with a mirror against the far wall. Bed dressed in white linen. "
            "Wide shot showing the whole set together as one room."
        ),
    ),
    dict(
        # No source image. Handed the Monroe sofa and told to ignore it, the
        # model kept the sofa and put it in the bedroom; with nothing to hold
        # onto it renders the nightstand that was asked for.
        name="ember-detail",
        srcs=[],
        aspect="1:1",
        prompt=(
            "Close detail of a walnut nightstand drawer front with a slim brass pull, "
            "a ceramic lamp base and a hardcover book resting on top, and the corner "
            "of a bed dressed in white linen just entering the frame at the right. "
            "Warm morning light raking across the wood grain, shallow focus, tactile. "
            "No sofa, no armchair — a bedroom."
        ),
    ),
    # ------------------------------------------------------------- delivery
    dict(
        name="livraison",
        srcs=[],
        aspect="16:9",
        prompt=(
            "Two delivery movers in clean plain uniforms carrying a wrapped sofa up "
            "the exterior staircase of a Montreal triplex on a bright day — the "
            "distinctive curved wrought-iron staircase and red brick. Seen from "
            "across the street, documentary style, warm afternoon light. "
            "No faces in focus, no visible branding or text anywhere."
        ),
    ),
]

# Mattresses. The point of this page is that thirteen photographs taken by
# thirteen different suppliers come back looking like one catalogue, so the
# camera, the light, the crop and the angle are pinned down rather than
# described. Only the mattress itself is allowed to vary.
MATTRESS_STYLE = (
    "Studio product photograph of this exact mattress, alone. "
    "CAMERA: fixed three-quarter view, lens at mattress height, the near corner "
    "of the mattress pointing to the lower-left of frame and the long side "
    "receding to the upper-right. "
    "CROP: the mattress is centred and spans about 72% of the frame width, with "
    "even margins above and below. "
    "BACKGROUND: seamless flat warm off-white, RGB 247 245 242, edge to edge, no "
    "gradient, no vignette, no floor line, no horizon. "
    "LIGHT: broad soft key from the upper left, gentle fill from the right, one "
    "soft contact shadow directly beneath the mattress. "
    "The mattress rests on nothing. There is NO box spring, foundation, base, "
    "platform, slat or bed frame beneath it and none in the frame. "
    "No bedding, no pillows, no props, no people. "
    "No logos, no badges, no brand labels, no printed words, no numbers and no "
    "measurement callouts anywhere on the mattress or in the image. "
    "Keep the mattress's own cover fabric, quilting pattern, panel colour and "
    "height exactly as in the reference — that is the product being sold. "
    + FIDELITY
)


# A few supplier photographs fight the spec above — the mattress is sitting on a
# box spring the model wants to keep, or the source was shot upside down with the
# label reading backwards. Naming the specific defect fixes what the general
# instruction does not.
FIXUPS = {
    "carecore": "The reference shows the mattress sitting on a pale foundation. "
                "Remove the foundation entirely and show the mattress by itself.",
    "orthoflex": "IMPORTANT: in the reference the mattress rests on a tall pale "
                 "beige box spring. Delete that box spring. Keep only the upper "
                 "grey-blue quilted mattress and set it directly on the "
                 "background, so the finished image is about half as tall an "
                 "object as the reference. Nothing pale or beige may remain "
                 "under the mattress.",
    "reve-aise": "The reference shows the mattress sitting on a base. Remove the "
                 "base entirely and show the mattress by itself.",
    # The bamboo lettering is woven into this cover — it is the product, not a
    # sticker, so it stays. Only the upside-down framing needed correcting, and
    # a second supplier photograph already has it the right way up.
    "bambou-9": "Keep the woven 'bamboo' lettering and leaf motif on the top "
                "panel exactly as shown — it is the cover fabric's own pattern. "
                "The mattress must sit the right way up with that quilted panel "
                "facing the sky.",
}

# Where the first supplier photograph is unusable, a later one in the same
# product's gallery is not.
SRC_OVERRIDE = {
    "bambou-9": CDN + "9_-spine-support-bamboo-foam-mattress-matela-colchon1.png?width=1400",
}


def mattress_shots(items):
    """items: list of (slug, image_url)"""
    return [
        dict(name="matelas-" + n, srcs=[SRC_OVERRIDE.get(n, u)], aspect="4:3", plain=True,
             prompt=(MATTRESS_STYLE + " " + FIXUPS[n]) if n in FIXUPS else MATTRESS_STYLE)
        for n, u in items
    ]


def build_prompt(shot):
    if shot.get("plain"):
        return shot["prompt"]
    parts = [shot["prompt"], STYLE]
    if shot["srcs"]:
        parts.insert(1, FIDELITY)
    return " ".join(parts)
