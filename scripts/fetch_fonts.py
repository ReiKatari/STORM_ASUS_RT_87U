"""Validate offline Century Gothic WOFF2 fonts and regenerate storm-fonts.css safely."""
import argparse
import hashlib
import os
import re
import sys

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS_DIR = os.path.join(PROJECT_ROOT, "assets", "fonts")

REQUIRED_FONTS = [
    ("Century Gothic Regular (400-500)", "100 500", "century-gothic-regular.woff2"),
    ("Century Gothic Bold (600-900)", "600 900", "century-gothic-bold.woff2"),
]

LEGACY_PATTERN = re.compile(r"^(inter|jetbrains-mono)-.*\.woff2$", re.IGNORECASE)


def main():
    parser = argparse.ArgumentParser(
        description="Validate local Century Gothic WOFF2 fonts and regenerate storm-fonts.css."
    )
    parser.add_argument(
        "--prune-legacy",
        action="store_true",
        help="Remove only legacy inter-*.woff2 and jetbrains-mono-*.woff2 files.",
    )
    args = parser.parse_args()

    os.makedirs(FONTS_DIR, exist_ok=True)

    if args.prune_legacy:
        removed = []
        for fn in sorted(os.listdir(FONTS_DIR)):
            if LEGACY_PATTERN.match(fn):
                os.remove(os.path.join(FONTS_DIR, fn))
                removed.append(fn)
        if removed:
            print(f"PRUNED legacy fonts: {', '.join(removed)}")
        else:
            print("No legacy fonts found to prune.")

    css_blocks = []
    total_bytes = 0
    for label, weight_range, fname in REQUIRED_FONTS:
        fpath = os.path.join(FONTS_DIR, fname)
        if not os.path.isfile(fpath):
            print(f"ERROR: Missing required font file: {fpath}", file=sys.stderr)
            return 1
        with open(fpath, "rb") as fh:
            data = fh.read()
        if data[:4] != b"wOF2":
            print(f"ERROR: Invalid WOFF2 magic in {fpath}", file=sys.stderr)
            return 1
        total_bytes += len(data)
        sha12 = hashlib.sha256(data).hexdigest()[:12]
        print(f"OK {fname:32s} {len(data):7,d} B  sha={sha12}")
        css_blocks.append(
            f"/* {label} - Full Cyrillic & Latin WOFF2 */\n"
            f"@font-face {{\n"
            f"  font-family: 'Century Gothic';\n"
            f"  font-style: normal;\n"
            f"  font-weight: {weight_range};\n"
            f"  font-display: swap;\n"
            f"  src: url(/storm/fonts/{fname}) format('woff2');\n"
            f"}}"
        )

    css_path = os.path.join(FONTS_DIR, "storm-fonts.css")
    with open(css_path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write("\n".join(css_blocks) + "\n")

    print(f"\nOffline Century Gothic WOFF2 payload: {total_bytes/1024:.1f} KB ({len(REQUIRED_FONTS)} files)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
