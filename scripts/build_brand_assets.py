"""Build canonical STORM neon squircle icons, favicons, multi-size ICOs, and SVG wordmark."""
import argparse
import os
import shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS_DIR = os.path.join(PROJECT_ROOT, "assets")
DEFAULT_SRC_IMG = os.path.join(ASSETS_DIR, "storm_rt87u_icon_master.jpg")

CANVAS_SIZE = 1024
SQUIRCLE_PAD = 36
SQUIRCLE_SIZE = CANVAS_SIZE - SQUIRCLE_PAD * 2  # 952x952
RADIUS_RATIO = 0.225  # ~214px corner radius on 952x952
RIM_WIDTH = 4


def is_dark_fullbleed(img):
    """Detect whether the source artwork is already a full-bleed dark obsidian canvas."""
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    h, w, _ = arr.shape
    samples = [
        arr[8, 8],
        arr[8, w - 9],
        arr[h - 9, 8],
        arr[h - 9, w - 9],
        arr[h // 2, 8],
        arr[h // 2, w - 9],
        arr[8, w // 2],
        arr[h - 9, w // 2],
    ]
    edge_lum = max(float(0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) for c in samples)
    return edge_lum < 48.0


def center_crop_square(img):
    """Center-crop an image to a square without trimming outer glow or antennas."""
    w, h = img.size
    side = min(w, h)
    x0 = (w - side) // 2
    y0 = (h - side) // 2
    return img.crop((x0, y0, x0 + side, y0 + side))


def detect_squircle_bbox(img):
    """Fallback bbox detector for non-dark background source images."""
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    h, w, _ = arr.shape
    bg = arr[16, 16]
    mid_y = h // 2
    mid_x = w // 2
    row_dist = np.sqrt(np.sum((arr[mid_y, :, :] - bg) ** 2, axis=1))
    col_dist = np.sqrt(np.sum((arr[:, mid_x, :] - bg) ** 2, axis=1))
    xs = np.where(row_dist > 35.0)[0]
    ys = np.where(col_dist > 35.0)[0]
    if len(xs) == 0 or len(ys) == 0:
        return (0, 0, w, h)
    x0, x1 = int(xs[0]), int(xs[-1])
    y0, y1 = int(ys[0]), int(ys[-1])
    side = max(x1 - x0 + 1, y1 - y0 + 1) + 4
    cx, cy = (x0 + x1) / 2.0, (y0 + y1) / 2.0
    nx0 = max(0, int(round(cx - side / 2.0)))
    ny0 = max(0, int(round(cy - side / 2.0)))
    nx1 = min(w, nx0 + side)
    ny1 = min(h, ny0 + side)
    return (nx0, ny0, nx1, ny1)


def make_rounded_mask(size, radius_ratio=RADIUS_RATIO):
    """Create crisp 4x supersampled anti-aliased rounded square mask."""
    scale = 4
    s = size * scale
    r = int(round(s * radius_ratio))
    m = Image.new("L", (s, s), 0)
    d = ImageDraw.Draw(m)
    d.rounded_rectangle([0, 0, s - 1, s - 1], radius=r, fill=255)
    return m.resize((size, size), Image.Resampling.LANCZOS)


def make_vertical_gradient(size, c_top, c_mid, c_bot):
    """Build an RGBA vertical 3-stop neon gradient image."""
    ys = np.linspace(0.0, 1.0, size, dtype=np.float32)
    grad = np.zeros((size, size, 4), dtype=np.uint8)
    for y_idx, t in enumerate(ys):
        if t <= 0.5:
            u = t * 2.0
            rgb = [c_top[i] + (c_mid[i] - c_top[i]) * u for i in range(3)]
        else:
            u = (t - 0.5) * 2.0
            rgb = [c_mid[i] + (c_bot[i] - c_mid[i]) * u for i in range(3)]
        grad[y_idx, :, 0] = int(round(rgb[0]))
        grad[y_idx, :, 1] = int(round(rgb[1]))
        grad[y_idx, :, 2] = int(round(rgb[2]))
        grad[y_idx, :, 3] = 255
    return Image.fromarray(grad, mode="RGBA")


def make_canonical_squircle_icon(src_img):
    """Wrap full-bleed neon artwork in the canonical 1024x1024 STORM squircle container."""
    if is_dark_fullbleed(src_img):
        sq_src = center_crop_square(src_img)
    else:
        bbox = detect_squircle_bbox(src_img)
        print(f"Detected non-dark squircle bbox: {bbox}")
        sq_src = src_img.crop(bbox)

    inner = sq_src.resize((SQUIRCLE_SIZE, SQUIRCLE_SIZE), Image.Resampling.LANCZOS).convert("RGBA")
    inner_mask = make_rounded_mask(SQUIRCLE_SIZE, radius_ratio=RADIUS_RATIO)

    # Outer soft dark drop shadow matching STORM READER / ARCHIVATOR / TORRENT
    canvas = Image.new("RGBA", (CANVAS_SIZE, CANVAS_SIZE), (0, 0, 0, 0))
    shadow_alpha = Image.new("L", (CANVAS_SIZE, CANVAS_SIZE), 0)
    shadow_shape = inner_mask.point(lambda p: int(p * 0.62))
    shadow_alpha.paste(shadow_shape, (SQUIRCLE_PAD, SQUIRCLE_PAD + 8))
    shadow_alpha = shadow_alpha.filter(ImageFilter.GaussianBlur(radius=12))
    shadow_layer = Image.new("RGBA", (CANVAS_SIZE, CANVAS_SIZE), (0, 0, 0, 255))
    shadow_layer.putalpha(shadow_alpha)
    canvas = Image.alpha_composite(canvas, shadow_layer)

    # Paste rounded neon artwork
    art_layer = Image.new("RGBA", (CANVAS_SIZE, CANVAS_SIZE), (0, 0, 0, 0))
    inner.putalpha(inner_mask)
    art_layer.paste(inner, (SQUIRCLE_PAD, SQUIRCLE_PAD))
    canvas = Image.alpha_composite(canvas, art_layer)

    # Crisp 4px vertical gradient rim stroke (cyan top -> blue mid -> magenta bottom)
    scale = 4
    rim_mask_hi = Image.new("L", (SQUIRCLE_SIZE * scale, SQUIRCLE_SIZE * scale), 0)
    d = ImageDraw.Draw(rim_mask_hi)
    r_hi = int(round(SQUIRCLE_SIZE * scale * RADIUS_RATIO))
    d.rounded_rectangle(
        [0, 0, SQUIRCLE_SIZE * scale - 1, SQUIRCLE_SIZE * scale - 1],
        radius=r_hi,
        fill=0,
        outline=255,
        width=RIM_WIDTH * scale,
    )
    rim_mask = rim_mask_hi.resize((SQUIRCLE_SIZE, SQUIRCLE_SIZE), Image.Resampling.LANCZOS)
    rim_grad = make_vertical_gradient(
        SQUIRCLE_SIZE,
        c_top=(0, 200, 220),    # #00C8DC electric cyan (matches STORM READER top rim)
        c_mid=(59, 130, 246),   # #3B82F6 electric blue
        c_bot=(182, 56, 214),   # #B638D6 neon purple/magenta (matches STORM READER bottom rim)
    )
    rim_grad.putalpha(rim_mask)
    rim_layer = Image.new("RGBA", (CANVAS_SIZE, CANVAS_SIZE), (0, 0, 0, 0))
    rim_layer.paste(rim_grad, (SQUIRCLE_PAD, SQUIRCLE_PAD))
    canvas = Image.alpha_composite(canvas, rim_layer)

    return canvas


def resize_crisp(icon_1024, size, sharpen_small=True):
    """Resize from 1024x1024 master with LANCZOS and subtle unsharp mask on <= 48px icons."""
    out = icon_1024.resize((size, size), Image.Resampling.LANCZOS)
    if sharpen_small and size <= 48:
        r, g, b, a = out.split()
        rgb = Image.merge("RGB", (r, g, b)).filter(
            ImageFilter.UnsharpMask(radius=0.8, percent=85, threshold=2)
        )
        out = Image.merge("RGBA", (*rgb.split(), a))
    return out


def save_multi_ico(icon_1024, out_path, sizes):
    """Save multi-layer ICO with crisp downsampled layers generated from the 1024x1024 master."""
    sorted_desc = sorted(sizes, reverse=True)
    frames = [resize_crisp(icon_1024, sz, sharpen_small=(sz <= 48)) for sz in sorted_desc]
    frames[0].save(
        out_path,
        format="ICO",
        sizes=[(sz, sz) for sz in sorted_desc],
        append_images=frames[1:],
    )


def main():
    parser = argparse.ArgumentParser(
        description="Build canonical STORM neon squircle icons, favicons, and SVG wordmark."
    )
    parser.add_argument(
        "--source",
        default=DEFAULT_SRC_IMG,
        help="Path to the source master image (defaults to assets/storm_rt87u_icon_master.jpg).",
    )
    args = parser.parse_args()
    src_img_path = os.path.abspath(args.source)
    if not os.path.isfile(src_img_path):
        raise FileNotFoundError(f"Source icon image not found: {src_img_path}")

    os.makedirs(ASSETS_DIR, exist_ok=True)
    master_dst = os.path.abspath(os.path.join(ASSETS_DIR, "storm_rt87u_icon_master.jpg"))
    if src_img_path != master_dst:
        with Image.open(src_img_path) as raw_copy:
            raw_copy.convert("RGB").save(master_dst, format="JPEG", quality=95, subsampling=0)

    with Image.open(src_img_path) as raw_img:
        img = raw_img.convert("RGBA")

    icon_1024 = make_canonical_squircle_icon(img)
    icon_1024.save(os.path.join(ASSETS_DIR, "icon.png"), optimize=True)

    # Generate multi-size web & OS variants from 1024x1024 master
    for fname, sz in [
        ("storm_rt87u_icon_512.png", 512),
        ("storm_rt87u_icon_180.png", 180),
        ("storm_rt87u_icon_128.png", 128),
        ("storm_rt87u_icon_64.png", 64),
        ("favicon.png", 48),
        ("favicon_32.png", 32),
    ]:
        out = resize_crisp(icon_1024, sz, sharpen_small=(sz <= 48))
        out.save(os.path.join(ASSETS_DIR, fname), optimize=True)

    # Full Law-14 multi-resolution ICO for Windows & multi-size favicon.ico
    save_multi_ico(
        icon_1024,
        os.path.join(ASSETS_DIR, "storm_rt87u_icon.ico"),
        [16, 20, 24, 32, 40, 48, 64, 128, 256],
    )
    save_multi_ico(
        icon_1024,
        os.path.join(ASSETS_DIR, "favicon.ico"),
        [16, 32, 48],
    )

    # Canonical STORM neon SVG horizontal brand wordmark (STRICT ALL CAPS: STORM ASUS RT-87U)
    svg_logo = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 44" width="360" height="44" role="img" aria-label="STORM ASUS RT-87U">
  <defs>
    <linearGradient id="stormRimGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#00E5FF"/>
      <stop offset="52%" stop-color="#3B82F6"/>
      <stop offset="100%" stop-color="#D946EF"/>
    </linearGradient>
    <linearGradient id="stormTextGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#00E5FF"/>
      <stop offset="55%" stop-color="#3B82F6"/>
      <stop offset="100%" stop-color="#D946EF"/>
    </linearGradient>
    <linearGradient id="boltGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#67E8F9"/>
      <stop offset="50%" stop-color="#00E5FF"/>
      <stop offset="100%" stop-color="#0EA5E9"/>
    </linearGradient>
    <filter id="glow" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="1.6" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <g transform="translate(2,4)">
    <rect x="0" y="0" width="36" height="36" rx="9" fill="#040E1A" stroke="url(#stormRimGrad)" stroke-width="1.8"/>
    <path d="M21 6 L11 20 H18 L15 30 L26 16 H19 Z" fill="url(#boltGrad)" filter="url(#glow)"/>
  </g>
  <text x="48" y="28" font-family="'Century Gothic', 'Segoe UI', system-ui, -apple-system, sans-serif" font-size="20" font-weight="800" letter-spacing="1.2" fill="url(#stormTextGrad)">STORM</text>
  <text x="131" y="28" font-family="'Century Gothic', 'Segoe UI', system-ui, -apple-system, sans-serif" font-size="18" font-weight="700" letter-spacing="0.8" fill="#F1F5F9">ASUS RT-87U</text>
</svg>
"""
    with open(os.path.join(ASSETS_DIR, "storm_logo.svg"), "w", encoding="utf-8", newline="\n") as f:
        f.write(svg_logo)

    for fn in sorted(os.listdir(ASSETS_DIR)):
        p = os.path.join(ASSETS_DIR, fn)
        if os.path.isfile(p):
            print(f"  {fn:32s} {os.path.getsize(p):8,d} B")


if __name__ == "__main__":
    main()
