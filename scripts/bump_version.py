"""Atomic STORM ASUS RT-87U version synchronizer (enforces pure X.Y.Z without v/V prefix and pure LF)."""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def bump_version(new_ver: str) -> None:
    if not re.fullmatch(r"\d+\.\d+\.\d+", new_ver):
        raise ValueError(f"Invalid version {new_ver!r}: expected X.Y.Z without v/V prefix")

    # 1. scripts/apply_storm_patches.py
    ap_p = ROOT / "scripts" / "apply_storm_patches.py"
    ap = ap_p.read_text(encoding="utf-8")
    ap2 = re.sub(r'^(?:# STORM ASUS RT-87U - Full Source-Level Patcher \(|"""Idempotently apply STORM ASUS RT-87U )[0-9]+\.[0-9]+\.[0-9]+', lambda m: m.group(0)[:m.group(0).rfind(' ')+1] + new_ver if 'Idempotently' in m.group(0) else m.group(0)[:m.group(0).rfind('(')+1] + new_ver, ap, count=1, flags=re.M)
    ap2 = re.sub(r'^(STORM_VER\s*=\s*")[0-9]+\.[0-9]+\.[0-9]+(")', rf'\g<1>{new_ver}\g<2>', ap2, count=1, flags=re.M)
    ap_p.write_text(ap2, encoding="utf-8", newline="\n")

    # 2. All 14 overlay/usr/sbin/storm-* headers (+ STORM_VER in storm-oc-boot)
    for sp in sorted((ROOT / "overlay" / "usr" / "sbin").glob("storm-*")):
        lines = sp.read_text(encoding="utf-8").splitlines()
        assert len(lines) >= 2, f"Unexpected short script: {sp}"
        lines[1] = re.sub(r'\([0-9]+\.[0-9]+\.[0-9]+\)', f'({new_ver})', lines[1])
        txt = "\n".join(lines) + "\n"
        if sp.name == "storm-oc-boot":
            txt = re.sub(r'^STORM_VER="[0-9]+\.[0-9]+\.[0-9]+"', f'STORM_VER="{new_ver}"', txt, count=1, flags=re.M)
        assert "\r" not in txt, f"CR byte in {sp}"
        sp.write_text(txt, encoding="utf-8", newline="\n")

    # 3. overlay/www/storm/storm-ui.js
    ui_p = ROOT / "overlay" / "www" / "storm" / "storm-ui.js"
    ui = ui_p.read_text(encoding="utf-8")
    ui2 = re.sub(r'var STORM_VERSION = "[0-9]+\.[0-9]+\.[0-9]+";', f'var STORM_VERSION = "{new_ver}";', ui, count=1)
    ui_p.write_text(ui2, encoding="utf-8", newline="\n")

    # 4. overlay/www/STORM_Center.asp (header version badge/text)
    sc_p = ROOT / "overlay" / "www" / "STORM_Center.asp"
    sc = sc_p.read_text(encoding="utf-8")
    sc2 = re.sub(r'(STORM ASUS RT-87U\s+)[0-9]+\.[0-9]+\.[0-9]+', rf'\g<1>{new_ver}', sc)
    sc2 = re.sub(r'(Версия\s+)[0-9]+\.[0-9]+\.[0-9]+', rf'\g<1>{new_ver}', sc2)
    sc2 = re.sub(r'(Прошивка\s+)[0-9]+\.[0-9]+\.[0-9]+', rf'\g<1>{new_ver}', sc2)
    sc2 = re.sub(r'(firmware:\s*")[0-9]+\.[0-9]+\.[0-9]+(")', rf'\g<1>{new_ver}\g<2>', sc2)
    sc_p.write_text(sc2, encoding="utf-8", newline="\n")

    print(f"Synchronized version to {new_ver} across apply_storm_patches.py, 14 daemons, storm-ui.js, and STORM_Center.asp")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python scripts/bump_version.py <X.Y.Z>")
        sys.exit(2)
    bump_version(sys.argv[1])
