"""Atomic STORM ASUS RT-87U version synchronizer (pure X.Y.Z, zero v/V prefix, pure LF, fail-closed)."""
import argparse
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def parse_semver(ver: str):
    if not re.fullmatch(r"\d+\.\d+\.\d+", ver):
        raise ValueError(f"Invalid version {ver!r}: expected X.Y.Z without v/V prefix")
    return tuple(int(p) for p in ver.split("."))


def sub_required(pattern: str, repl, text: str, label: str, count: int = 0, flags: int = 0) -> str:
    out, n = re.subn(pattern, repl, text, count=count, flags=flags)
    if n < 1:
        raise RuntimeError(f"Version bump regex matched 0 times for {label}")
    return out


def verify_monotonic_bump(new_ver: str) -> None:
    new_t = parse_semver(new_ver)
    res = subprocess.run(
        ["git", "-C", str(ROOT), "tag", "--list"],
        capture_output=True,
        text=True,
        check=False,
    )
    if res.returncode != 0:
        raise RuntimeError(f"git tag failed: {res.stderr.strip()}")
    existing = []
    for tag in res.stdout.splitlines():
        tag = tag.strip()
        if re.fullmatch(r"\d+\.\d+\.\d+", tag):
            existing.append((parse_semver(tag), tag))
    if existing:
        max_t, max_tag = max(existing)
        if new_t <= max_t:
            raise RuntimeError(f"--require-version-bump failed: {new_ver} must be > latest git tag {max_tag}")


def bump_version(new_ver: str, require_bump: bool = False) -> None:
    parse_semver(new_ver)
    if require_bump:
        verify_monotonic_bump(new_ver)

    # 1. scripts/apply_storm_patches.py
    ap_p = ROOT / "scripts" / "apply_storm_patches.py"
    ap = ap_p.read_text(encoding="utf-8")
    ap2 = sub_required(
        r'^(?:# STORM ASUS RT-87U - Full Source-Level Patcher \(|"""Idempotently apply STORM ASUS RT-87U )[0-9]+\.[0-9]+\.[0-9]+',
        lambda m: m.group(0)[: m.group(0).rfind(" ") + 1] + new_ver
        if "Idempotently" in m.group(0)
        else m.group(0)[: m.group(0).rfind("(") + 1] + new_ver,
        ap,
        "apply_storm_patches.py docstring",
        count=1,
        flags=re.M,
    )
    ap2 = sub_required(
        r'^(STORM_VER\s*=\s*")[0-9]+\.[0-9]+\.[0-9]+(")',
        rf"\g<1>{new_ver}\g<2>",
        ap2,
        "apply_storm_patches.py STORM_VER",
        count=1,
        flags=re.M,
    )
    ap_p.write_text(ap2, encoding="utf-8", newline="\n")

    # 2. All 14 overlay/usr/sbin/storm-* headers (+ STORM_VER in storm-oc-boot)
    daemons = sorted((ROOT / "overlay" / "usr" / "sbin").glob("storm-*"))
    assert len(daemons) == 14, f"Expected 14 daemon scripts, found {len(daemons)}"
    for sp in daemons:
        lines = sp.read_text(encoding="utf-8").splitlines()
        assert len(lines) >= 2, f"Unexpected short script: {sp}"
        lines[1] = sub_required(
            r"\([0-9]+\.[0-9]+\.[0-9]+\)",
            f"({new_ver})",
            lines[1],
            f"{sp.name} header line 2",
            count=1,
        )
        txt = "\n".join(lines) + "\n"
        if sp.name == "storm-oc-boot":
            txt = sub_required(
                r'^STORM_VER="[0-9]+\.[0-9]+\.[0-9]+"',
                f'STORM_VER="{new_ver}"',
                txt,
                "storm-oc-boot STORM_VER",
                count=1,
                flags=re.M,
            )
        assert "\r" not in txt, f"CR byte in {sp}"
        sp.write_text(txt, encoding="utf-8", newline="\n")

    # 3. overlay/www/storm/storm-ui.js
    ui_p = ROOT / "overlay" / "www" / "storm" / "storm-ui.js"
    ui = ui_p.read_text(encoding="utf-8")
    ui2 = sub_required(
        r'var STORM_VERSION = "[0-9]+\.[0-9]+\.[0-9]+";',
        f'var STORM_VERSION = "{new_ver}";',
        ui,
        "storm-ui.js STORM_VERSION",
        count=1,
    )
    ui_p.write_text(ui2, encoding="utf-8", newline="\n")

    # 4. overlay/www/STORM_Center.asp (header version badge/text + export metadata)
    sc_p = ROOT / "overlay" / "www" / "STORM_Center.asp"
    sc = sc_p.read_text(encoding="utf-8")
    sc2 = re.sub(r"(STORM ASUS RT-87U\s+)[0-9]+\.[0-9]+\.[0-9]+", rf"\g<1>{new_ver}", sc)
    sc2 = re.sub(r"(Версия\s+)[0-9]+\.[0-9]+\.[0-9]+", rf"\g<1>{new_ver}", sc2)
    sc2 = sub_required(r"(Прошивка\s+)[0-9]+\.[0-9]+\.[0-9]+", rf"\g<1>{new_ver}", sc2, "STORM_Center.asp Прошивка")
    sc2 = sub_required(r'(firmware:\s*")[0-9]+\.[0-9]+\.[0-9]+(")', rf"\g<1>{new_ver}\g<2>", sc2, "STORM_Center.asp firmware export")
    sc_p.write_text(sc2, encoding="utf-8", newline="\n")

    print(f"Synchronized version to {new_ver} across apply_storm_patches.py, 14 daemons, storm-ui.js, and STORM_Center.asp")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Atomic STORM ASUS RT-87U version bumper.")
    parser.add_argument("version", help="Pure X.Y.Z semver without v/V prefix.")
    parser.add_argument("--require-version-bump", action="store_true", help="Fail if version <= latest git tag.")
    args = parser.parse_args()
    bump_version(args.version, require_bump=args.require_version_bump)
