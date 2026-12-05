#!/usr/bin/env python3
"""Build the Artistry Suite wordmark, home-screen icons, favicon, and the AR tile."""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
EST_LOGO = Path("/workspace/repos/artistry-estimates/assets/logo.png")
FONT_VAR = Path("/usr/share/fonts/truetype/sand-box/google/Playfair Display/PlayfairDisplay-VariableFont_wght.ttf")
FONT_SC = Path("/usr/share/fonts/truetype/sand-box/google/Playfair Display SC/PlayfairDisplaySC-Black.ttf")

ACCENT = (53, 94, 59, 255)
WHITE = (255, 255, 255, 255)
# Official Artistry AR launcher glyph, traced from mipmap-xxxhdpi/ic_launcher.png (192px).
AR_VERTS_192 = [(60, 71), (124, 60), (135, 113), (97, 131), (67, 120)]


def font(path: Path, size: int, weight: int | None = None) -> ImageFont.FreeTypeFont:
    f = ImageFont.truetype(str(path), size=size)
    if weight is not None:
        try:
            f.set_variation_by_axes([weight])
        except Exception:
            pass
    return f


def extract_pavers() -> Image.Image:
    im = Image.open(EST_LOGO).convert("RGBA")
    # Paver cluster is on the left of the Estimates wordmark; stop before the rule line under the title.
    crop = im.crop((18, 36, 198, 250))
    bbox = crop.getchannel("A").point(lambda a: 255 if a > 12 else 0).getbbox()
    if bbox:
        l, t, r, b = bbox
        pad = 4
        crop = crop.crop((max(0, l - pad), max(0, t - pad), min(crop.width, r + pad), min(crop.height, b + pad)))
    # Strip any leftover piece of the white title rule (a short bar at the bottom-right).
    px = crop.load()
    w, h = crop.size
    for y in range(h):
        run = 0
        run_x = 0
        for x in range(w + 1):
            is_bar = False
            if x < w:
                r, g, b, a = px[x, y]
                is_bar = a > 80 and r > 240 and g > 240 and b > 240
            if is_bar:
                if run == 0:
                    run_x = x
                run += 1
            else:
                if run >= 20:
                    for xx in range(run_x, run_x + run):
                        # Also clear a couple of rows of antialiasing around the bar.
                        for yy in range(max(0, y - 2), min(h, y + 1)):
                            rr, gg, bb, aa = px[xx, yy]
                            if aa > 0 and rr > 200 and gg > 200 and bb > 200:
                                px[xx, yy] = (0, 0, 0, 0)
                run = 0
    bbox = crop.getchannel("A").point(lambda a: 255 if a > 12 else 0).getbbox()
    if bbox:
        l, t, r, b = bbox
        pad = 2
        crop = crop.crop((max(0, l - pad), max(0, t - pad), min(crop.width, r + pad), min(crop.height, b + pad)))
    return crop


def make_logo(pavers: Image.Image) -> Image.Image:
    W, H = 1600, 333
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))

    target_h = 228
    scale = target_h / pavers.height
    pw = max(1, int(pavers.width * scale))
    ph = target_h
    tiles = pavers.resize((pw, ph), Image.Resampling.LANCZOS)
    tile_x = 40
    tile_y = (H - ph) // 2
    canvas.alpha_composite(tiles, (tile_x, tile_y))

    title_font = font(FONT_VAR, 116, 900)
    sub_font = font(FONT_SC, 26)

    text = "ARTISTRY SUITE"
    tag = "FOR HARDSCAPING EXPERTS"
    tx = tile_x + pw + 36

    # Measure with a scratch drawer so layout is exact.
    scratch = ImageDraw.Draw(Image.new("RGBA", (W, H), (0, 0, 0, 0)))
    tb = scratch.textbbox((0, 0), text, font=title_font, anchor="lt")
    tw, th = tb[2] - tb[0], tb[3] - tb[1]
    sb = scratch.textbbox((0, 0), tag, font=sub_font, anchor="lt")
    sw, sh = sb[2] - sb[0], sb[3] - sb[1]

    gap = 18
    block_h = th + gap + sh
    block_top = (H - block_h) // 2 - 4
    title_y = block_top - tb[1]
    tag_y = block_top + th + gap - sb[1]

    draw = ImageDraw.Draw(canvas)
    draw.text((tx, title_y), text, font=title_font, fill=WHITE, anchor="lt")

    mid_x = tx + tw / 2
    tag_x = mid_x - sw / 2
    # If the tagline would slide left of the title, pin it under the title start.
    if tag_x < tx:
        tag_x = tx
    draw.text((tag_x, tag_y), tag, font=sub_font, fill=WHITE, anchor="lt")

    # Rule lines, vertically centered on the tagline caps, like the other wordmarks.
    tag_bb = draw.textbbox((tag_x, tag_y), tag, font=sub_font, anchor="lt")
    line_cy = (tag_bb[1] + tag_bb[3]) / 2
    line_h = 5
    gutter = 16
    left_x1, left_x2 = tx, tag_bb[0] - gutter
    right_x1, right_x2 = tag_bb[2] + gutter, tx + tw
    if left_x2 - left_x1 > 24:
        draw.rounded_rectangle((left_x1, line_cy - line_h / 2, left_x2, line_cy + line_h / 2), radius=2, fill=WHITE)
    if right_x2 - right_x1 > 24:
        draw.rounded_rectangle((right_x1, line_cy - line_h / 2, right_x2, line_cy + line_h / 2), radius=2, fill=WHITE)
    return canvas


def make_suite_icon(pavers: Image.Image, size: int, maskable: bool) -> Image.Image:
    """Paver mark on a dark green field — the suite's own home-screen icon."""
    base = Image.new("RGBA", (size, size), (15, 32, 20, 255))
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    margin = int(size * (0.22 if maskable else 0.08))
    gd.ellipse((margin, margin, size - margin, size - margin), fill=(53, 94, 59, 180))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=size * 0.12))
    base.alpha_composite(glow)

    safe = 0.62 if maskable else 0.78
    target = int(size * safe)
    scale = target / max(pavers.width, pavers.height)
    pw, ph = max(1, int(pavers.width * scale)), max(1, int(pavers.height * scale))
    tiles = pavers.resize((pw, ph), Image.Resampling.LANCZOS)

    shadow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    sh = tiles.split()[-1].point(lambda a: int(a * 0.45))
    sh_img = Image.new("RGBA", tiles.size, (0, 0, 0, 0))
    sh_img.putalpha(sh)
    sh_img = sh_img.filter(ImageFilter.GaussianBlur(radius=max(2, size // 40)))
    x, y = (size - pw) // 2, (size - ph) // 2
    off = max(2, size // 64)
    shadow.alpha_composite(sh_img, (x + off, y + off))
    base.alpha_composite(shadow)
    base.alpha_composite(tiles, (x, y))
    return base


def make_ar_icon(size: int = 512) -> Image.Image:
    """Redraw the official AR measured-plot glyph, sharply, on black."""
    scale = size / 192
    verts = [(x * scale, y * scale) for x, y in AR_VERTS_192]
    super_size = size * 4
    s = 4
    canvas = Image.new("RGBA", (super_size, super_size), (0, 0, 0, 255))
    draw = ImageDraw.Draw(canvas)
    pts = [(x * s, y * s) for x, y in verts]
    # Light rim first (slightly outset), then accent fill, matching the original white edge.
    # Expand along normals a little for the rim.
    import math

    def outset(points, dist):
        n = len(points)
        out = []
        for i in range(n):
            px, py = points[i]
            qx, qy = points[(i - 1) % n]
            rx, ry = points[(i + 1) % n]
            v1x, v1y = px - qx, py - qy
            v2x, v2y = rx - px, ry - py
            # outward normal is to the right of the edge (clockwise polygon? check)

            def norm(vx, vy):
                L = math.hypot(vx, vy) or 1
                # inward/outward: polygon is clockwise (top goes right), outward is right-of-edge = (vy, -vx) or opposite
                return (vy / L, -vx / L)

            n1x, n1y = norm(v1x, v1y)
            n2x, n2y = norm(v2x, v2y)
            nx, ny = n1x + n2x, n1y + n2y
            L = math.hypot(nx, ny) or 1
            out.append((px + nx / L * dist, py + ny / L * dist))
        return out

    rim_w = 3.2 * s
    draw.polygon(outset(pts, rim_w), fill=(220, 230, 222, 255))
    draw.polygon(pts, fill=ACCENT)
    return canvas.resize((size, size), Image.Resampling.LANCZOS)


def make_favicon(src: Image.Image, dest: Path) -> None:
    sizes = [(16, 16), (32, 32), (48, 48)]
    imgs = [src.resize(s, Image.Resampling.LANCZOS).convert("RGBA") for s in sizes]
    imgs[0].save(dest, format="ICO", sizes=sizes, append_images=imgs[1:])


def main() -> None:
    pavers = extract_pavers()
    logo = make_logo(pavers)
    (ROOT / "assets").mkdir(parents=True, exist_ok=True)
    (ROOT / "icons").mkdir(parents=True, exist_ok=True)
    logo.save(ROOT / "assets" / "logo.png", optimize=True)
    print("logo", logo.size, "pavers", pavers.size)

    icon512 = make_suite_icon(pavers, 512, maskable=False)
    icon192 = make_suite_icon(pavers, 192, maskable=False)
    mask512 = make_suite_icon(pavers, 512, maskable=True)
    mask192 = make_suite_icon(pavers, 192, maskable=True)
    icon512.save(ROOT / "icons" / "icon-512.png", optimize=True)
    icon192.save(ROOT / "icons" / "icon-192.png", optimize=True)
    mask512.save(ROOT / "icons" / "icon-512-maskable.png", optimize=True)
    mask192.save(ROOT / "icons" / "icon-192-maskable.png", optimize=True)
    apple = make_suite_icon(pavers, 180, maskable=False)
    apple.save(ROOT / "icons" / "apple-touch-icon.png", optimize=True)
    fav32 = make_suite_icon(pavers, 32, maskable=False)
    fav32.save(ROOT / "icons" / "favicon-32.png", optimize=True)
    make_favicon(icon512, ROOT / "favicon.ico")

    ar = make_ar_icon(512)
    (ROOT / "icons" / "apps").mkdir(parents=True, exist_ok=True)
    ar.save(ROOT / "icons" / "apps" / "ar.png", optimize=True)
    print("ar", ar.size)
    print("done")


if __name__ == "__main__":
    main()
