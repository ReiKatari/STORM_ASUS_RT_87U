"""Build canonical STORM MONOLITH studio_sculpture_3d (Var. 5) unboxed transparent RGBA icons, 9-layer ICO, and token-safe SVG mark."""
import argparse
import os
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS_DIR = os.path.join(PROJECT_ROOT, "assets")
DEFAULT_SRC_IMG = os.path.join(ASSETS_DIR, "storm_rt87u_icon_master.jpg")
DEFAULT_FAVICON_SRC_IMG = os.path.join(ASSETS_DIR, "storm_rt87u_favicon_master.jpg")

CANVAS_SIZE = 1024
MAX_FILL_PX = 840  # ~82% canvas fill (~9% even transparent safe margin on all edges, 0 clipping)


def purge_transparent_rgb(img):
    """Enforce K59 alpha hygiene: zero RGB channels wherever alpha == 0 and clamp stray fringe alpha."""
    arr = np.array(img.convert("RGBA"), dtype=np.uint8)
    low_a = arr[:, :, 3] < 8
    arr[low_a] = 0
    return Image.fromarray(arr, mode="RGBA")


def extract_unboxed_sculpture_1024(src_img, boost_contrast=True):
    """Extract an unboxed 3D studio sculpture from uniform flat background (light #FFFFFF global key or dark #080716 edge flood-fill) with anti-aliased de-fringing."""
    rgb_im = src_img.convert("RGB")
    arr = np.asarray(rgb_im, dtype=np.float32)
    h, w, _ = arr.shape

    border_pixels = np.concatenate([
        arr[:8, :, :].reshape(-1, 3),
        arr[-8:, :, :].reshape(-1, 3),
        arr[:, :8, :].reshape(-1, 3),
        arr[:, -8:, :].reshape(-1, 3),
    ], axis=0)
    bg = np.median(border_pixels, axis=0)
    bg_lum = float(0.299 * bg[0] + 0.587 * bg[1] + 0.114 * bg[2])
    is_light_bg = bg_lum > 180.0

    dist = np.sqrt(np.sum((arr - bg) ** 2, axis=2))
    cmax = arr.max(axis=2)
    cmin = arr.min(axis=2)
    sat = cmax - cmin
    if is_light_bg:
        # Clean studio white cutout: catch near-white edges without biting blue/cyan/violet specular highlights
        is_bg_cand = (dist < 28.0) & (sat < 22.0)
    else:
        lum = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
        is_bg_cand = ((dist < 22.0) & (sat < 26.0)) | ((lum < 20.0) & (sat < 16.0))

    # For pure-white studio cutouts, enclosed interior white pockets (e.g. gaps between antennas, arcs, and bolt)
    # MUST also be keyed out cleanly - never confuse with saturated cyan/blue/violet/gold sculpture pixels.
    if is_light_bg:
        bg_mask = is_bg_cand.copy()
    else:
        bg_mask = np.zeros((h, w), dtype=bool)
        q = deque()
        for x in range(w):
            if is_bg_cand[0, x]:
                bg_mask[0, x] = True
                q.append((0, x))
            if is_bg_cand[h - 1, x]:
                bg_mask[h - 1, x] = True
                q.append((h - 1, x))
        for y in range(h):
            if is_bg_cand[y, 0] and not bg_mask[y, 0]:
                bg_mask[y, 0] = True
                q.append((y, 0))
            if is_bg_cand[y, w - 1] and not bg_mask[y, w - 1]:
                bg_mask[y, w - 1] = True
                q.append((y, w - 1))

        while q:
            cy, cx = q.popleft()
            for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                if 0 <= ny < h and 0 <= nx < w and not bg_mask[ny, nx] and is_bg_cand[ny, nx]:
                    bg_mask[ny, nx] = True
                    q.append((ny, nx))

    alpha_bin = (~bg_mask).astype(np.uint8) * 255
    alpha_im = Image.fromarray(alpha_bin, mode="L")
    eroded = alpha_im.filter(ImageFilter.MinFilter(3))
    feathered = alpha_im.filter(ImageFilter.GaussianBlur(radius=0.8))
    er_arr = np.asarray(eroded, dtype=np.float32)
    fe_arr = np.asarray(feathered, dtype=np.float32)
    ab_arr = np.asarray(alpha_im, dtype=np.float32)
    alpha_out = np.where(ab_arr == 0, 0.0, np.where(er_arr == 255, 255.0, np.clip(fe_arr * 1.12, 0.0, 255.0)))
    alpha_u8 = alpha_out.astype(np.uint8)
    alpha_u8[alpha_u8 < 10] = 0

    # Strip disconnected outer noise specks (< 250 px) while preserving Wi-Fi arcs & bolt
    visited = np.zeros((h, w), dtype=bool)
    keep = np.zeros((h, w), dtype=bool)
    fg_u8 = alpha_u8 > 0
    for y in range(h):
        for x in range(w):
            if fg_u8[y, x] and not visited[y, x]:
                comp = []
                cq = deque([(y, x)])
                visited[y, x] = True
                while cq:
                    py, px = cq.popleft()
                    comp.append((py, px))
                    for ny, nx in ((py - 1, px), (py + 1, px), (py, px - 1), (py, px + 1)):
                        if 0 <= ny < h and 0 <= nx < w and fg_u8[ny, nx] and not visited[ny, nx]:
                            visited[ny, nx] = True
                            cq.append((ny, nx))
                if len(comp) >= 250:
                    for py, px in comp:
                        keep[py, px] = True
    alpha_u8[~keep] = 0

    # Color decontamination (de-fringe white edge halo on light-bg cutouts for razor-sharp dark-theme compositing)
    rgb_arr = np.asarray(rgb_im, dtype=np.float32).copy()
    if is_light_bg:
        edge_band = (er_arr < 255) & (alpha_u8 > 0)
        a_norm = np.clip(alpha_u8.astype(np.float32) / 255.0, 0.25, 1.0)
        for ch in range(3):
            unblended = (rgb_arr[:, :, ch] - bg[ch] * (1.0 - a_norm)) / a_norm
            rgb_arr[:, :, ch] = np.where(edge_band, np.clip(unblended, 0.0, 255.0), rgb_arr[:, :, ch])
    rgb_proc = Image.fromarray(rgb_arr.astype(np.uint8), mode="RGB")

    if boost_contrast:
        rgb_proc = ImageEnhance.Contrast(rgb_proc).enhance(1.06)
        rgb_proc = ImageEnhance.Color(rgb_proc).enhance(1.10)
        rgb_proc = ImageEnhance.Brightness(rgb_proc).enhance(1.00 if is_light_bg else 1.04)

    rgba_arr = np.dstack([np.asarray(rgb_proc, dtype=np.uint8), alpha_u8])
    full_rgba = Image.fromarray(rgba_arr, mode="RGBA")
    ys, xs = np.where(alpha_u8 > 20)
    if len(xs) == 0 or len(ys) == 0:
        raise RuntimeError("Flood-fill extracted empty sculpture mask!")
    x0, x1 = max(0, int(xs.min()) - 2), min(w - 1, int(xs.max()) + 2)
    y0, y1 = max(0, int(ys.min()) - 2), min(h - 1, int(ys.max()) + 2)
    crop = full_rgba.crop((x0, y0, x1 + 1, y1 + 1))

    cw, ch = crop.size
    scale = MAX_FILL_PX / float(max(cw, ch))
    nw = max(1, int(round(cw * scale)))
    nh = max(1, int(round(ch * scale)))
    resized = crop.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (CANVAS_SIZE, CANVAS_SIZE), (0, 0, 0, 0))
    ox = (CANVAS_SIZE - nw) // 2
    oy = (CANVAS_SIZE - nh) // 2
    canvas.paste(resized, (ox, oy), resized)
    out = purge_transparent_rgb(canvas)

    oa = np.asarray(out)[:, :, 3]
    nz = np.argwhere(oa > 20)
    by0, bx0 = nz.min(axis=0)
    by1, bx1 = nz.max(axis=0)
    L, R = int(bx0), int(CANVAS_SIZE - 1 - bx1)
    T, B = int(by0), int(CANVAS_SIZE - 1 - by1)
    print(f"Extracted unboxed studio_sculpture_3d ({'light' if is_light_bg else 'dark'}-bg) bbox=({bx0},{by0},{bx1},{by1}) size={bx1-bx0+1}x{by1-by0+1} L={L} R={R} T={T} B={B} dLR={L-R} dTB={T-B}")
    return out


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


def save_multi_ico(icon_1024, out_path, sizes):
    """Save multi-layer ICO with native square layers derived strictly from single 1024x1024 master."""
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
        description="Build canonical STORM MONOLITH studio_sculpture_3d (Var. 5) unboxed icons, 9-layer ICO, and token-safe SVG mark."
    )
    parser.add_argument(
        "--source",
        default=DEFAULT_SRC_IMG,
        help="Path to the source Nano Banana master image.",
    )
    parser.add_argument(
        "--favicon-source",
        default=DEFAULT_FAVICON_SRC_IMG,
        help="Unused legacy flag kept for CLI compatibility (single-master parity enforced).",
    )
    args = parser.parse_args()
    src_img_path = os.path.abspath(args.source)
    if not os.path.isfile(src_img_path):
        raise FileNotFoundError(f"Source icon image not found: {src_img_path}")

    os.makedirs(ASSETS_DIR, exist_ok=True)
    master_dst = os.path.abspath(os.path.join(ASSETS_DIR, "storm_rt87u_icon_master.jpg"))
    fav_master_dst = os.path.abspath(DEFAULT_FAVICON_SRC_IMG)
    with Image.open(src_img_path) as raw_copy:
        rgb_master = raw_copy.convert("RGB")
        if src_img_path != master_dst:
            rgb_master.save(master_dst, format="JPEG", quality=95, subsampling=0)
        rgb_master.save(fav_master_dst, format="JPEG", quality=95, subsampling=0)
        img = raw_copy.convert("RGBA")

    # Unboxed 1024x1024 studio_sculpture_3d master (zero tile, zero border, zero screws, zero text)
    icon_1024 = extract_unboxed_sculpture_1024(img, boost_contrast=True)
    icon_1024.save(os.path.join(ASSETS_DIR, "icon.png"), optimize=True)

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
        out = resize_crisp(icon_1024, sz, sharpen_small=True)
        out.save(os.path.join(ASSETS_DIR, fname), optimize=True)

    # Full 9-layer Windows ICO (16, 20, 24, 32, 40, 48, 64, 128, 256 px) + multi-size favicon.ico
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

    # Canonical unboxed studio_sculpture_3d vector brand mark (0 enclosing box, 0 screws, 0 linearGradient, Century Gothic)
    svg_logo = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 44" width="256" height="44" role="img" aria-label="STORM ASUS RT-87U">
  <g transform="translate(2,3.65)">
    <path d="M5 24 L6.5 11 M12 22 L12.8 8 M26 22 L25.2 8 M33 24 L31.5 11" fill="none" stroke="var(--ico-indigo, #818cf8)" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M11 8.5 A11 11 0 0 1 27 8.5" fill="none" stroke="var(--ico-violet, #8b5cf6)" stroke-width="2" stroke-linecap="round"/>
    <path d="M14 12.2 A7 7 0 0 1 24 12.2" fill="none" stroke="var(--ico-cyan, #22d3ee)" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M5 25 L10 21 H28 L33 25 L31 32 H7 Z" fill="#1e293b" stroke="var(--ico-sky, #38bdf8)" stroke-width="1.3" stroke-linejoin="round"/>
    <circle cx="12" cy="28.7" r="1.15" fill="var(--ico-emerald, #34d399)"/>
    <circle cx="19" cy="28.7" r="1.15" fill="var(--ico-cyan, #22d3ee)"/>
    <circle cx="26" cy="28.7" r="1.15" fill="var(--ico-amber, #fbbf24)"/>
    <path d="M20.5 12.4 L14.0 19.6 H18.2 L16.2 24.6 L23.5 17.0 H19.2 Z" fill="var(--ico-cyan, #22d3ee)" stroke="#f59e0b" stroke-width="0.9" stroke-linejoin="round"/>
  </g>
  <text x="48" y="29" font-family="'Century Gothic', 'Segoe UI', system-ui, -apple-system, sans-serif" font-size="19" font-weight="700" letter-spacing="0.85"><tspan fill="var(--t-fg, #0F172A)">STORM</tspan><tspan dx="8" font-size="19" font-weight="700" letter-spacing="0.85" fill="var(--t-fg, #0F172A)">ASUS RT-87U</tspan></text>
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
