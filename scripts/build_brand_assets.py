"""Build transparent squircle STORM ASUS RT-87U icons, favicons, and SVG wordmark."""
import argparse
import os
import shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS_DIR = os.path.join(PROJECT_ROOT, "assets")
DEFAULT_SRC_IMG = os.path.join(ASSETS_DIR, "storm_rt87u_icon_master.jpg")


def detect_squircle_bbox(img):
    """Find tight centered bounding box of the glass squircle via midline rim scan."""
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    h, w, _ = arr.shape
    bg = arr[16, 16]
    mid_y = h // 2
    mid_x = w // 2
    # Scan horizontal midline (left->center, right->center) and vertical midline (top->center, bottom->center)
    row_dist = np.sqrt(np.sum((arr[mid_y, :, :] - bg) ** 2, axis=1))
    col_dist = np.sqrt(np.sum((arr[:, mid_x, :] - bg) ** 2, axis=1))
    # Glass rim jumps sharply (>35 delta from dark #0A0C16 bg)
    xs = np.where(row_dist > 35.0)[0]
    ys = np.where(col_dist > 35.0)[0]
    x0, x1 = int(xs[0]), int(xs[-1])
    y0, y1 = int(ys[0]), int(ys[-1])
    # Slightly pad by 2px for crisp outer specular border and force exact square
    side = max(x1 - x0 + 1, y1 - y0 + 1) + 4
    cx, cy = (x0 + x1) / 2.0, (y0 + y1) / 2.0
    nx0 = max(0, int(round(cx - side / 2.0)))
    ny0 = max(0, int(round(cy - side / 2.0)))
    nx1 = min(w, nx0 + side)
    ny1 = min(h, ny0 + side)
    return (nx0, ny0, nx1, ny1)


def make_rounded_mask(size, radius_ratio=0.225):
    """Create crisp 4x supersampled anti-aliased rounded square mask."""
    scale = 4
    s = size * scale
    r = int(round(s * radius_ratio))
    m = Image.new("L", (s, s), 0)
    d = ImageDraw.Draw(m)
    d.rounded_rectangle([0, 0, s - 1, s - 1], radius=r, fill=255)
    return m.resize((size, size), Image.Resampling.LANCZOS)


def main():
    parser = argparse.ArgumentParser(
        description="Build STORM ASUS RT-87U icons, favicons, and SVG wordmark from a master image."
    )
    parser.add_argument(
        "--source",
        default=DEFAULT_SRC_IMG,
        help="Path to the source master image (defaults to assets/storm_rt87u_icon_master.jpg).",
    )
    args = parser.parse_args()
    src_img = os.path.abspath(args.source)
    if not os.path.isfile(src_img):
        raise FileNotFoundError(f"Source icon image not found: {src_img}")

    os.makedirs(ASSETS_DIR, exist_ok=True)
    master_dst = os.path.abspath(os.path.join(ASSETS_DIR, "storm_rt87u_icon_master.jpg"))
    if src_img != master_dst:
        shutil.copy2(src_img, master_dst)

    with Image.open(src_img) as raw_img:
        img = raw_img.convert("RGBA")
    bbox = detect_squircle_bbox(img)
    print(f"Detected squircle bbox: {bbox} (size {bbox[2]-bbox[0]}x{bbox[3]-bbox[1]})")
    cropped = img.crop(bbox)

    # Render clean 512x512 RGBA icon with anti-aliased rounded corners
    icon_512 = cropped.resize((512, 512), Image.Resampling.LANCZOS)
    mask_512 = make_rounded_mask(512, radius_ratio=0.225)
    icon_512.putalpha(mask_512)
    icon_512.save(os.path.join(ASSETS_DIR, "storm_rt87u_icon_512.png"), optimize=True)

    # Generate multi-size web & OS variants
    for fname, sz in [
        ("storm_rt87u_icon_180.png", 180),
        ("storm_rt87u_icon_128.png", 128),
        ("storm_rt87u_icon_64.png", 64),
        ("favicon.png", 48),
        ("favicon_32.png", 32),
    ]:
        out = icon_512.resize((sz, sz), Image.Resampling.LANCZOS)
        out.save(os.path.join(ASSETS_DIR, fname), optimize=True)

    # Multi-resolution ICO for Windows & /www/favicon.ico
    icon_512.save(
        os.path.join(ASSETS_DIR, "storm_rt87u_icon.ico"),
        format="ICO",
        sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
    )
    icon_512.save(
        os.path.join(ASSETS_DIR, "favicon.ico"),
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48)],
    )

    # Generate crisp SVG horizontal brand wordmark (STRICT ALL CAPS: STORM ASUS RT-87U)
    svg_logo = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 44" width="360" height="44" role="img" aria-label="STORM ASUS RT-87U">
  <defs>
    <linearGradient id="stormGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#A78BFA"/>
      <stop offset="52%" stop-color="#38BDF8"/>
      <stop offset="100%" stop-color="#22D3EE"/>
    </linearGradient>
    <linearGradient id="boltGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#C4B5FD"/>
      <stop offset="50%" stop-color="#F59E0B"/>
      <stop offset="100%" stop-color="#22D3EE"/>
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="1.6" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <g transform="translate(2,4)">
    <rect x="0" y="0" width="36" height="36" rx="9" fill="#13172B" stroke="url(#stormGrad)" stroke-width="1.6"/>
    <path d="M21 6 L11 20 H18 L15 30 L26 16 H19 Z" fill="url(#boltGrad)" filter="url(#glow)"/>
  </g>
  <text x="48" y="28" font-family="'Century Gothic', 'Segoe UI', system-ui, -apple-system, sans-serif" font-size="20" font-weight="800" letter-spacing="1.2" fill="url(#stormGrad)">STORM</text>
  <text x="131" y="28" font-family="'Century Gothic', 'Segoe UI', system-ui, -apple-system, sans-serif" font-size="18" font-weight="700" letter-spacing="0.8" fill="#F1F5F9">ASUS RT-87U</text>
</svg>
"""
    with open(os.path.join(ASSETS_DIR, "storm_logo.svg"), "w", encoding="utf-8", newline="\n") as f:
        f.write(svg_logo)

    for fn in sorted(os.listdir(ASSETS_DIR)):
        p = os.path.join(ASSETS_DIR, fn)
        print(f"  {fn:32s} {os.path.getsize(p):8,d} B")


if __name__ == "__main__":
    main()
