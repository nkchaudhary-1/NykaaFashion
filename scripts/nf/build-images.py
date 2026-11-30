#!/usr/bin/env python3
"""
Nykaa Home 2027 — image pipeline.

Turns the photographs from the Figma library "Nykaa Fashion New Look 2027" (Images page) into the files the app reads:

  1. products   Product-set keys in the library equal catalogue ids. Each photo becomes public/img/nf/p/<id>-front.webp and
                <id>-alt.webp (a crop of the same photograph), 4:5, 960×1200. The legacy catalogue images are NOT modified.
  2. cutouts    Backgrounds removed with rembg (isnet-general-use) → transparent WebP in public/img/nf/cut-*.
  3. scenes     Wide / portrait editorial images → public/img/nf/<name>.webp (+ tiny blur placeholder).
  4. guides     Tight 4:5 crops used by the Style-guides tiles.

Everything is registered in src/data/generated/nf-meta.json (w, h, avg, blur) so <Img> reserves space and shows a
tonal placeholder. Raw downloads are not committed; `--raw` points at a folder of `<set>/NN.jpg` (same numbering as
MANIFEST below, which records provenance: library set + position).

    pip install rembg onnxruntime pillow numpy
    python3 scripts/nf/build-images.py --raw /path/to/raw [--only products,cutouts,scenes,guides]
"""
import argparse, base64, io, json, os, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PUB = ROOT / "public" / "img"
META = ROOT / "src" / "data" / "generated" / "nf-meta.json"   # Home 2027 only — the legacy image-meta.json is never touched

# ── provenance: library set → {position: catalogue product id} ─────────────────────────────────────────────────
PRODUCTS = {
    "dresses":  {1: "twd-02", 2: "twd-03", 3: "twd-01", 4: "twd-05", 5: "twd-06", 6: "twd-04", 7: "rsv-01", 8: "rsv-03", 9: "twd-07", 10: "ind-02", 11: "mau-01"},
    "indian":   {1: "lik-01", 2: "lik-02", 3: "lik-04", 4: "aja-02", 5: "noo-01", 6: "lik-05", 7: "aja-01", 8: "lik-03", 9: "kor-01", 10: "til-01", 11: "maa-04", 12: "maa-01", 13: "maa-03", 14: "maa-02", 15: "noo-02"},
    "bags":     {1: "ves-01", 2: "rsv-05", 3: "pip-03", 4: "gaj-04", 5: "til-03", 6: "ves-03"},
    "tops":     {1: "rsv-02", 2: "jun-02", 3: "nyk-04", 4: "kor-02", 5: "nyk-01", 6: "jun-04"},
    "trousers": {1: "hav-01", 2: "jun-03", 3: "hav-02", 4: "nyk-02", 5: "aja-03", 6: "mau-03", 7: "jun-01", 8: "jun-05"},
    "knit":     {1: "mir-03", 2: "nyk-03", 3: "mir-01", 4: "loo-04", 5: "mir-02"},
    "jackets":  {1: "mau-02", 2: "noo-03", 3: "hav-03"},
}
# where the "detail" crop is centred (fraction of height) — trousers/skirts read best at the hem, bags at the centre
DETAIL_CY = {"trousers": 0.64, "bags": 0.5}

CUTOUTS = {  # name → (set, position). Lead-in categories and the stylist-feed looks (Home 2027 keeps only what a widget or the feed still uses)
    "cut-cat-western": ("jackets", 1), "cut-cat-indian": ("indian", 14), "cut-cat-acc": ("bags", 3),
    "cut-look-1": ("tops", 2), "cut-look-2": ("indian", 10), "cut-look-3": ("trousers", 3), "cut-look-4": ("knit", 5),
    "cut-look-5": ("dresses", 7), "cut-look-6": ("trousers", 5), "cut-look-7": ("jackets", 2), "cut-look-8": ("bags", 5),
}
SCENES = {  # name → (set, position, max width): hero slides + the destination pages (seasonal, global, NExpress)
    "hero-1": ("home", 2, 1600), "hero-2": ("home", 1, 1600), "hero-3": ("edits", 1, 1600),
    "season-winter": ("newnext", 3, 1200), "season-party": ("home", 3, 1400), "season-shaadi": ("edits", 4, 1400),
    "luxe-hero": ("newnext", 4, 1200), "global-revolve": ("newnext", 18, 1400), "global-store": ("newnext", 13, 1400),
    "nexpress-hero": ("popups", 3, 1400),
}
GUIDES = {}  # (the Style-guide tiles are not a Widgets-page widget and were removed)

WIDGETS = {  # name → (set, position, max width). Photography exported from the Figma Widgets page (NFHP26, ordered flow) — see docs/HOME_2027.md
    "plan-desk": ("lead", 1, 640), "plan-night": ("lead", 5, 640), "plan-weekend": ("lead", 4, 640),
    "flash-denim": ("flash", 5, 720), "flash-tank": ("flash", 2, 720), "flash-shirt": ("flash", 1, 720),
    "nx-hero": ("nexp", 1, 900), "nx-bag": ("nexp", 3, 700),
    "genz-a": ("genz", 1, 800), "genz-b": ("genz", 2, 800),
    "rev-hero": ("revolve", 5, 1400), "rev-night": ("revolve", 1, 800), "rev-detail": ("revolve", 4, 800),
    "lux-hero": ("luxe", 4, 1200), "lux-a": ("luxe", 1, 800), "lux-b": ("luxe", 6, 800),
    "hid-a": ("hidden", 1, 800), "hid-b": ("hidden", 3, 800),
    "win-hero": ("winter", 3, 1400), "win-knit": ("winter", 4, 800), "win-coat": ("winter", 6, 800),
    "sha-hero": ("shaadi", 2, 1400), "sha-mehendi": ("shaadi", 6, 640), "sha-sangeet": ("shaadi", 1, 640), "sha-big": ("shaadi", 5, 640),
    "bag-hero": ("bags", 1, 1400), "bag-tote": ("bags", 3, 700), "bag-mini": ("bags", 4, 700), "bag-hobo": ("bags", 8, 700), "bag-p1": ("bags", 6, 800), "bag-p2": ("bags", 2, 800),
    "sn-hero": ("sneaker", 4, 1400), "sn-p1": ("sneaker", 1, 800), "sn-p2": ("sneaker", 2, 800), "sn-p3": ("sneaker", 8, 800),
    "stylist-city": ("stylist", 1, 1000),
    # ── Widgets page · sections 01 (Redesigned), 02 (Original) and 03 (Concepts). Set `fNNN` = Figma `download_assets` of frame 1:NNN, position = order in `rawImages`.
    "tr-teal": ("f267", 12, 720), "tr-gold": ("f267", 2, 720), "tr-blue": ("f267", 1, 720), "tc-shoes": ("f267", 13, 640), "tc-bag": ("f267", 17, 600),            # Trending styles · Top selling categories
    "na-shirt": ("f1341", 4, 700), "na-tops": ("f1341", 9, 700), "na-dress": ("f1341", 10, 700), "na-heels": ("f1341", 8, 600), "na-bag": ("f1341", 17, 600),   # New arrivals
    "sb-a": ("f1646", 2, 720), "sb-b": ("f1646", 3, 720), "sb-bw": ("f1405", 1, 720), "spot-hero": ("f1682", 2, 930),                                        # Stylish brands · Brand in spotlight
    "br-iconic": ("f1429", 1, 720), "br-celine": ("f1429", 4, 720), "cat-bags": ("f1429", 6, 600), "cat-perfume": ("f1429", 9, 600), "cat-jewel": ("f1429", 8, 600),   # Shop by brands
    "so-brown": ("f589", 7, 700), "so-cream": ("f589", 1, 700), "so-bride": ("f1524", 7, 900),                                                                 # Splurge this season (Offers)
    "aw-brown": ("f1766", 1, 720), "aw-navy": ("f1766", 2, 720), "aw-sage": ("f1766", 10, 720),                                                                  # Activewear
    "lx-gold": ("f1820", 1, 900), "lx-denim": ("f1820", 3, 700), "gs-hero": ("f1853", 5, 960), "gs-prada": ("f1853", 4, 360), "gs-boss": ("f1853", 8, 360), "gs-only": ("f1853", 11, 360),  # Luxe spotlight · Global stores
    "sg-hero": ("f1738", 1, 960), "sg-shoe": ("f1738", 3, 700), "sz-everyday": ("f1792", 6, 700), "sz-outdoor": ("f1792", 8, 700), "sz-retro": ("f1792", 1, 700),  # Sneaker guide · Offers zone
    "if-kazo": ("f141", 1, 960), "pk-denim": ("f82", 3, 640), "pk-shirt": ("f82", 2, 640), "pk-dress": ("f82", 5, 640),                                         # In focus · Picked around you
    "lb-libas": ("f45", 5, 640), "lb-kazo": ("f45", 3, 640), "ds-occasion": ("f63", 1, 1200),                                                                  # Labels to love · Discover stores
    "lf-brown": ("f589", 7, 700), "lf-cream": ("f589", 1, 700), "lf-green": ("f589", 6, 700), "lf-black": ("f589", 8, 700),                                     # Looks for you
    "oc-airport": ("f683", 2, 640), "oc-brunch": ("f683", 7, 640), "oc-trip": ("f683", 10, 640), "oc-sea": ("f683", 1, 640),                                    # Occasion rail
    "oc-office": ("f386", 1, 720), "oc-date": ("f386", 10, 720), "oc-resort": ("f386", 3, 600), "oc-print": ("f386", 12, 720),                                   # Shop by occasion
    "ww-outfit": ("f660", 4, 480), "ww-watch": ("f660", 1, 640), "ww-bags": ("f660", 7, 640), "ww-heels": ("f660", 8, 640),                                     # Complete wedding look
}
LOGOS = {  # brand wordmarks with transparency kept (WebP alpha) → public/img/nf/w/lg-*.webp. Nike / Lacoste / Boss are SVGs, copied as is.
    "lg-levis": ("f167", 1, 400), "lg-biba": ("f167", 2, 400), "lg-gap": ("f1568", 1, 400), "lg-puma": ("f1568", 3, 300), "lg-cider": ("f1568", 4, 500), "lg-vero": ("f167", 6, 400),
}
CROPS = {  # name → (set, position, (x0, y0, x1, y1) as fractions of the image, max width): one tile cut from a composed Figma photograph (the text-bearing middle band is left out)
    "lf-zip-a": ("f653", 1, (0, 0.02, 1, 0.34), 700), "lf-zip-c": ("f653", 1, (0, 0.71, 1, 1.0), 700),
    "ds-work": ("f76", 1, (0.13, 0, 0.87, 1), 700),
}


def flat(im: Image.Image, bg=(236, 234, 230)) -> Image.Image:
    """Photographs that carry transparency are laid on a flat warm grey, never on black (`convert("RGB")` would turn alpha into black)."""
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        base = Image.new("RGB", im.size, bg)
        base.paste(im, mask=im.split()[3])
        return base
    return im.convert("RGB")


def load(raw: Path, s: str, i: int) -> Image.Image:
    for ext in ("jpg", "png", "webp"):
        p = raw / s / f"{i:02d}.{ext}"
        if p.exists():
            return flat(Image.open(p))
    raise FileNotFoundError(f"{s}/{i:02d}")


def trim_dark(im: Image.Image, thr: float = 28, maxpx: int = 24) -> Image.Image:
    """Some Figma exports carry a hairline black frame; trim up to `maxpx` of near-black edge rows/columns."""
    import numpy as np
    a = np.asarray(im.convert("L"), dtype=float)
    H, W = a.shape
    t = b = l = r = 0
    while t < maxpx and a[t, :].mean() < thr: t += 1
    while b < maxpx and a[H - 1 - b, :].mean() < thr: b += 1
    while l < maxpx and a[:, l].mean() < thr: l += 1
    while r < maxpx and a[:, W - 1 - r].mean() < thr: r += 1
    return im.crop((l, t, W - r, H - b)) if (t or b or l or r) else im


def avg_hex(im: Image.Image) -> str:
    r, g, b = im.convert("RGB").resize((1, 1), Image.LANCZOS).getpixel((0, 0))
    return f"#{r:02x}{g:02x}{b:02x}"


def blur_uri(im: Image.Image) -> str:
    t = im.convert("RGB").copy()
    t.thumbnail((24, 24))
    buf = io.BytesIO()
    t.save(buf, "WEBP", quality=40)
    return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()


def crop(im: Image.Image, scale: float, cx: float, cy: float, ratio: float = 0.8) -> Image.Image:
    """`scale` = crop height as a fraction of the image height; ratio = w/h; centre at (cx, cy) fractions, clamped inside."""
    W, H = im.size
    h = min(H, scale * H)
    w = h * ratio
    if w > W:
        w = W; h = w / ratio
    x0 = min(max(cx * W - w / 2, 0), W - w)
    y0 = min(max(cy * H - h / 2, 0), H - h)
    return im.crop((round(x0), round(y0), round(x0 + w), round(y0 + h)))


def fit45(im: Image.Image, w=960, h=1200) -> Image.Image:
    """centre-crop to 4:5 then resize"""
    return crop(im, 1.0, 0.5, 0.5, w / h).resize((w, h), Image.LANCZOS)


def save(im: Image.Image, path: Path, q=82, alpha=False):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "WEBP", quality=q, method=6, **({"exact": True} if alpha else {}))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--raw", required=True)
    ap.add_argument("--only", default="products,cutouts,scenes,guides,widgets")
    a = ap.parse_args()
    raw, only = Path(a.raw), set(a.only.split(","))
    text = META.read_text() if META.exists() else "{}"
    meta = json.loads(text or "{}")
    pretty = False
    stats = {"products": 0, "cutouts": 0, "scenes": 0, "guides": 0, "skipped": []}

    if "products" in only:
        for s, m in PRODUCTS.items():
            for i, pid in m.items():
                im = load(raw, s, i)
                front = fit45(im)
                alt = crop(im, 0.80, 0.5, 0.46).resize((960, 1200), Image.LANCZOS)
                for shot, img in (("front", front), ("alt", alt)):
                    save(img, PUB / "nf" / "p" / f"{pid}-{shot}.webp", q=80)
                    meta[f"nf/p/{pid}-{shot}"] = {"w": 960, "h": 1200, "avg": avg_hex(img)}
                stats["products"] += 1

    if "cutouts" in only:
        from rembg import new_session, remove
        sess = new_session("isnet-general-use")
        for name, (s, i) in CUTOUTS.items():
            out = remove(load(raw, s, i), session=sess).convert("RGBA")
            r, g, b, al = out.split()
            al = al.point(lambda v: 0 if v < 12 else min(255, int((v - 12) * 1.06)))  # trim faint halo
            out = Image.merge("RGBA", (r, g, b, al))
            bb = al.point(lambda v: 255 if v > 40 else 0).getbbox()
            if bb:
                px = round(0.02 * out.height)
                out = out.crop((max(bb[0] - px, 0), max(bb[1] - px, 0), min(bb[2] + px, out.width), min(bb[3] + px, out.height)))
            if out.height > 1200:
                out = out.resize((round(out.width * 1200 / out.height), 1200), Image.LANCZOS)
            save(out, PUB / "nf" / f"{name}.webp", q=88, alpha=True)
            meta[f"nf/{name}"] = {"w": out.width, "h": out.height, "avg": "transparent"}
            stats["cutouts"] += 1

    if "scenes" in only:
        for name, (s, i, mw) in SCENES.items():
            im = load(raw, s, i)
            if im.width > mw:
                im = im.resize((mw, round(im.height * mw / im.width)), Image.LANCZOS)
            save(im, PUB / "nf" / f"{name}.webp", q=78)
            meta[f"nf/{name}"] = {"w": im.width, "h": im.height, "avg": avg_hex(im), "blur": blur_uri(im)}
            stats["scenes"] += 1

    if "widgets" in only:
        for name, (s, i, mw) in WIDGETS.items():
            if not (raw / s).exists() and (PUB / "nf" / "w" / f"{name}.webp").exists():
                continue  # raw set not on this machine; the committed output is kept
            im = trim_dark(load(raw, s, i))
            if im.width > mw:
                im = im.resize((mw, round(im.height * mw / im.width)), Image.LANCZOS)
            save(im, PUB / "nf" / "w" / f"{name}.webp", q=78)
            meta[f"nf/w/{name}"] = {"w": im.width, "h": im.height, "avg": avg_hex(im), **({"blur": blur_uri(im)} if mw >= 1000 else {})}
            stats["widgets"] = stats.get("widgets", 0) + 1

    if "wlogos" in only:
        for name, (s, i, mw) in LOGOS.items():
            im = None
            for ext in ("png", "jpg", "webp"):
                p = raw / s / f"{i:02d}.{ext}"
                if p.exists():
                    im = Image.open(p).convert("RGBA"); break
            if im is None: raise FileNotFoundError(f"{s}/{i:02d}")
            bb = im.split()[3].point(lambda v: 255 if v > 24 else 0).getbbox()
            if bb: im = im.crop(bb)
            if im.width > mw: im = im.resize((mw, round(im.height * mw / im.width)), Image.LANCZOS)
            save(im, PUB / "nf" / "w" / f"{name}.webp", q=90, alpha=True)
            meta[f"nf/w/{name}"] = {"w": im.width, "h": im.height, "avg": "transparent"}
            stats["widgets"] = stats.get("widgets", 0) + 1

    if "wcrops" in only:
        for name, (s, i, box, mw) in CROPS.items():
            im = load(raw, s, i)
            W, H = im.size
            im = im.crop((round(box[0] * W), round(box[1] * H), round(box[2] * W), round(box[3] * H)))
            if im.width > mw: im = im.resize((mw, round(im.height * mw / im.width)), Image.LANCZOS)
            save(im, PUB / "nf" / "w" / f"{name}.webp", q=78)
            meta[f"nf/w/{name}"] = {"w": im.width, "h": im.height, "avg": avg_hex(im)}
            stats["widgets"] = stats.get("widgets", 0) + 1

    if "guides" in only:
        for name, (s, i, sc, cx, cy) in GUIDES.items():
            im = crop(load(raw, s, i), sc, cx, cy).resize((800, 1000), Image.LANCZOS)
            save(im, PUB / "nf" / f"{name}.webp", q=80)
            meta[f"nf/{name}"] = {"w": 800, "h": 1000, "avg": avg_hex(im)}
            stats["guides"] += 1

    META.write_text(json.dumps(meta, indent=2) + "\n" if pretty else json.dumps(meta, separators=(",", ":")))
    print(json.dumps(stats))


if __name__ == "__main__":
    sys.exit(main())
