"""Build canonical STORM PRISM (5.0.0) pbr_miniature_3d (Var. 3) icons, bold favicons, multi-size ICOs, and token-safe SVG brand mark."""
import argparse
import os
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS_DIR = os.path.join(PROJECT_ROOT, "assets")
DEFAULT_SRC_IMG = os.path.join(ASSETS_DIR, "storm_rt87u_icon_master.jpg")
DEFAULT_FAVICON_SRC_IMG = os.path.join(ASSETS_DIR, "storm_rt87u_favicon_master.jpg")

CANVAS_SIZE = 1024
SQUIRCLE_PAD = 48  # ~4.7% safe inner margin on all 4 edges (zero edge clip, exact 2D center)
SQUIRCLE_SIZE = CANVAS_SIZE - SQUIRCLE_PAD * 2  # 928x928
RADIUS_RATIO = 0.105  # ~10.5% rounded square matching canonical pbr_miniature_3d titanium plate (Var. 3)
RIM_WIDTH = 0  # Preserve authentic Nano Banana machined titanium bevel & 4 corner screws untouched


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


def center_crop_square(img, zoom=1.0, center_on_emblem=False):
    """Center-crop an image to a square with optional zoom factor and optical emblem centering."""
    w, h = img.size
    side = int(round(min(w, h) / max(1.0, float(zoom))))
    cx, cy = w / 2.0, h / 2.0
    if center_on_emblem:
        arr = np.asarray(img.convert("RGB"), dtype=np.float32)
        lum = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
        ys, xs = np.where(lum > 42.0)
        if len(xs) > 0 and len(ys) > 0:
            cx = (float(xs.min()) + float(xs.max())) / 2.0
            cy = (float(ys.min()) + float(ys.max())) / 2.0
    x0 = max(0, min(w - side, int(round(cx - side / 2.0))))
    y0 = max(0, min(h - side, int(round(cy - side / 2.0))))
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


def purge_transparent_rgb(img):
    """Enforce K59 alpha hygiene: zero RGB channels wherever alpha == 0 and clamp stray fringe alpha."""
    arr = np.array(img.convert("RGBA"), dtype=np.uint8)
    # Strip sub-threshold fringe halo to pure transparent black (0,0,0,0)
    low_a = arr[:, :, 3] < 8
    arr[low_a] = 0
    return Image.fromarray(arr, mode="RGBA")


def detect_plate_bbox(img):
    """Detect the tight bounding box of the machined titanium plate on dark obsidian background."""
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    h, w, _ = arr.shape
    bg = np.median(
        np.concatenate(
            [
                arr[0:10, :, :].reshape(-1, 3),
                arr[-10:, :, :].reshape(-1, 3),
                arr[:, 0:10, :].reshape(-1, 3),
                arr[:, -10:, :].reshape(-1, 3),
            ]
        ),
        axis=0,
    )
    dist = np.sqrt(np.sum((arr - bg) ** 2, axis=2))
    # Sample middle 30% band so soft drop shadows / rounded corners don't skew edges
    xs_mid = np.where(dist[int(h * 0.35):int(h * 0.65), :].max(axis=0) > 36.0)[0]
    ys_mid = np.where(dist[:, int(w * 0.35):int(w * 0.65)].max(axis=1) > 36.0)[0]
    if len(xs_mid) == 0 or len(ys_mid) == 0:
        return (0, 0, w, h)
    x0, x1 = int(xs_mid[0]), int(xs_mid[-1])
    y0, y1 = int(ys_mid[0]), int(ys_mid[-1])
    side = min(x1 - x0 + 1, y1 - y0 + 1)
    cx = (x0 + x1) / 2.0
    cy = (y0 + y1) / 2.0
    nx0 = max(0, int(round(cx - side / 2.0)))
    ny0 = max(0, int(round(cy - side / 2.0)))
    nx1 = min(w, nx0 + side)
    ny1 = min(h, ny0 + side)
    # Keep exact square
    s = min(nx1 - nx0, ny1 - ny0)
    return (nx0, ny0, nx0 + s, ny0 + s)


def make_canonical_squircle_icon(
    src_img, pad=SQUIRCLE_PAD, rim_width=RIM_WIDTH, zoom=1.0, boost_contrast=False, center_on_emblem=False
):
    """Wrap authentic Nano Banana titanium plate tightly in a crisp 1024x1024 rounded icon with zero outer halo."""
    if is_dark_fullbleed(src_img):
        plate_box = detect_plate_bbox(src_img)
        print(f"Detected titanium plate bbox: {plate_box}")
        sq_src = src_img.crop(plate_box)
        if zoom > 1.0 or center_on_emblem:
            sq_src = center_crop_square(sq_src, zoom=zoom, center_on_emblem=center_on_emblem)
    else:
        bbox = detect_squircle_bbox(src_img)
        print(f"Detected non-dark squircle bbox: {bbox}")
        sq_src = src_img.crop(bbox)
        if zoom > 1.0 or center_on_emblem:
            sq_src = center_crop_square(sq_src, zoom=zoom, center_on_emblem=center_on_emblem)

    sq_size = CANVAS_SIZE - pad * 2
    inner = sq_src.resize((sq_size, sq_size), Image.Resampling.LANCZOS).convert("RGBA")
    if boost_contrast:
        rgb = inner.convert("RGB")
        rgb = ImageEnhance.Contrast(rgb).enhance(1.06)
        rgb = ImageEnhance.Color(rgb).enhance(1.08)
        rgb = ImageEnhance.Brightness(rgb).enhance(1.03)
        inner = rgb.convert("RGBA")

    # Mask hugs the authentic chamfered titanium plate corner radius cleanly (no double border!)
    mask_radius = 0.095 if is_dark_fullbleed(src_img) else RADIUS_RATIO
    inner_mask = make_rounded_mask(sq_size, radius_ratio=mask_radius)

    # Pure transparent background with zero fuzzy drop-shadow halo (K59 0 RGB>20 on alpha==0)
    canvas = Image.new("RGBA", (CANVAS_SIZE, CANVAS_SIZE), (0, 0, 0, 0))
    art_layer = Image.new("RGBA", (CANVAS_SIZE, CANVAS_SIZE), (0, 0, 0, 0))
    inner.putalpha(inner_mask)
    art_layer.paste(inner, (pad, pad))
    canvas = Image.alpha_composite(canvas, art_layer)

    # Optional rim stroke (disabled for pbr_miniature_3d where machined titanium bevel is native)
    if rim_width and rim_width > 0:
        scale = 4
        rim_mask_hi = Image.new("L", (sq_size * scale, sq_size * scale), 0)
        d = ImageDraw.Draw(rim_mask_hi)
        r_hi = int(round(sq_size * scale * mask_radius))
        d.rounded_rectangle(
            [0, 0, sq_size * scale - 1, sq_size * scale - 1],
            radius=r_hi,
            fill=0,
            outline=255,
            width=rim_width * scale,
        )
        rim_mask = rim_mask_hi.resize((sq_size, sq_size), Image.Resampling.LANCZOS)
        rim_grad = make_vertical_gradient(
            sq_size,
            c_top=(0, 229, 255),    # #00E5FF electric cyan
            c_mid=(59, 130, 246),   # #3B82F6 electric blue
            c_bot=(217, 70, 239),   # #D946EF neon magenta
        )
        rim_grad.putalpha(rim_mask)
        rim_layer = Image.new("RGBA", (CANVAS_SIZE, CANVAS_SIZE), (0, 0, 0, 0))
        rim_layer.paste(rim_grad, (pad, pad))
        canvas = Image.alpha_composite(canvas, rim_layer)

    return purge_transparent_rgb(canvas)


def resize_crisp(icon_1024, size, sharpen_small=True):
    """Resize from 1024x1024 master with LANCZOS, gentle unsharp mask on <= 48px, and K59 alpha purge."""
    out = icon_1024.resize((size, size), Image.Resampling.LANCZOS)
    if sharpen_small and size <= 48:
        r, g, b, a = out.split()
        rgb = Image.merge("RGB", (r, g, b)).filter(
            ImageFilter.UnsharpMask(radius=0.6, percent=55, threshold=4)
        )
        out = Image.merge("RGBA", (*rgb.split(), a))
    return purge_transparent_rgb(out)


def save_multi_ico(icon_large, icon_small, out_path, sizes):
    """Save multi-layer ICO using bold favicon master for <=48px and full master for >=64px."""
    sorted_desc = sorted(sizes, reverse=True)
    frames = [
        resize_crisp(icon_small if sz <= 48 else icon_large, sz, sharpen_small=(sz <= 48))
        for sz in sorted_desc
    ]
    frames[0].save(
        out_path,
        format="ICO",
        sizes=[(sz, sz) for sz in sorted_desc],
        append_images=frames[1:],
    )


def main():
    parser = argparse.ArgumentParser(
        description="Build canonical STORM PRISM (5.0.0) pbr_miniature_3d icons, crisp matching favicons, and token-safe SVG mark."
    )
    parser.add_argument(
        "--source",
        default=DEFAULT_SRC_IMG,
        help="Path to the source master image (defaults to assets/storm_rt87u_icon_master.jpg).",
    )
    parser.add_argument(
        "--favicon-source",
        default=DEFAULT_FAVICON_SRC_IMG,
        help="Path to favicon source image (defaults to assets/storm_rt87u_favicon_master.jpg).",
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

    # Master 1024x1024 pbr_miniature_3d plate (~10.5% rounded corners, zero drop-shadow halo, authentic titanium bevel)
    icon_1024 = make_canonical_squircle_icon(img, pad=SQUIRCLE_PAD, rim_width=0, zoom=1.0)
    icon_1024.save(os.path.join(ASSETS_DIR, "icon.png"), optimize=True)

    # 100% master-to-derivative parity: derive ALL favicons & ICO frames directly from canonical icon_1024
    # (prevents mismatched chassis/arcs/bolt & blurry halos at 32px/48px).
    fav_src_path = os.path.abspath(args.favicon_source)
    fav_master_dst = os.path.abspath(DEFAULT_FAVICON_SRC_IMG)
    if os.path.isfile(fav_src_path) and fav_src_path != src_img_path and fav_src_path != fav_master_dst:
        print(f"NOTE: keeping strict single-master parity; ignoring separate --favicon-source ({fav_src_path})")
    with Image.open(src_img_path) as raw_fav_sync:
        raw_fav_sync.convert("RGB").save(fav_master_dst, format="JPEG", quality=95, subsampling=0)
    favicon_master = icon_1024

    for fname, sz in [
        ("storm_rt87u_icon_512.png", 512),
        ("storm_rt87u_icon_180.png", 180),
        ("storm_rt87u_icon_128.png", 128),
        ("storm_rt87u_icon_64.png", 64),
    ]:
        out = resize_crisp(icon_1024, sz, sharpen_small=(sz == 64))
        out.save(os.path.join(ASSETS_DIR, fname), optimize=True)

    for fname, sz in [
        ("favicon.png", 48),
        ("favicon_32.png", 32),
    ]:
        out = resize_crisp(favicon_master, sz, sharpen_small=True)
        out.save(os.path.join(ASSETS_DIR, fname), optimize=True)

    # Full Law-14 multi-resolution ICO for Windows & multi-size favicon.ico
    save_multi_ico(
        icon_1024,
        favicon_master,
        os.path.join(ASSETS_DIR, "storm_rt87u_icon.ico"),
        [16, 20, 24, 32, 40, 48, 64, 128, 256],
    )
    save_multi_ico(
        icon_1024,
        favicon_master,
        os.path.join(ASSETS_DIR, "favicon.ico"),
        [16, 32, 48],
    )

    # Canonical STORM PRISM (5.0.0) pbr_miniature_3d vector brand mark (~10% titanium plate, 4 corner screws, ZERO inline linearGradient/filter)
    svg_logo = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 44" width="256" height="44" role="img" aria-label="STORM ASUS RT-87U">
  <g transform="translate(2,4)">
    <rect x="0" y="0" width="36" height="36" rx="4" fill="#080c17" stroke="var(--ico-cyan, #38bdf8)" stroke-width="1.6"/>
    <circle cx="4.5" cy="4.5" r="1.2" fill="#64748b"/>
    <circle cx="31.5" cy="4.5" r="1.2" fill="#64748b"/>
    <circle cx="4.5" cy="31.5" r="1.2" fill="#64748b"/>
    <circle cx="31.5" cy="31.5" r="1.2" fill="#64748b"/>
    <path d="M10 10.5 A10 10 0 0 1 26 10.5" fill="none" stroke="var(--ico-violet, #c084fc)" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M12.5 13.8 A6.5 6.5 0 0 1 23.5 13.8" fill="none" stroke="var(--ico-pink, #f472b6)" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M20.5 15.2 L12.5 23.4 H18 L15.5 30.6 L24 20.6 H18.5 Z" fill="var(--ico-cyan, #22d3ee)" stroke="var(--ico-sky, #38bdf8)" stroke-width="0.6" stroke-linejoin="round"/>
  </g>
  <text x="48" y="29" font-family="'Century Gothic', 'Segoe UI', system-ui, -apple-system, sans-serif" font-size="19" font-weight="700" letter-spacing="0.9"><tspan fill="var(--t-fg, #0F172A)">STORM</tspan><tspan dx="8" font-size="19" font-weight="700" letter-spacing="0.8" fill="var(--t-fg, #0F172A)">ASUS RT-87U</tspan></text>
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
