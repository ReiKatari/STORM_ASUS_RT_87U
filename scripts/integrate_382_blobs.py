"""ELF __versions vs Module.symvers ABI verifier & safe 382.52545 blob integrator."""
import hashlib
import json
import os
import re
import shutil
import struct
import sys

SRC = "/work/asuswrt-merlin.ng"
PLATFORM = os.path.join(SRC, "release/src-rt-6.x.4708")
LINUX_DIR = os.path.join(PLATFORM, "linux/linux-2.6.36")
TARGET_DIR = sys.argv[1] if len(sys.argv) > 1 else os.path.join(SRC, "release/src/router/arm-uclibc/target")
STOCK_BLOBS = "/stock_blobs"
EXPECTED_TRX_SHA256 = "12c4bf626058fc96955d4c1088a7ef056d12fc3032979ebe117c06d2dfa1811f"


def parse_module_symvers(path):
    syms = {}
    if not os.path.exists(path):
        return syms
    with open(path, "r", encoding="utf-8", errors="replace") as f:
        for line in f:
            parts = line.strip().split()
            if len(parts) >= 2:
                try:
                    syms[parts[1]] = int(parts[0], 16)
                except ValueError:
                    continue
    return syms


def read_elf32_sections(data):
    """Parse ELF32 LE section header table and return dict {name: bytes}."""
    if data[:4] != b"\x7fELF" or data[4] != 1 or data[5] != 1:
        return {}
    e_shoff = struct.unpack("<I", data[32:36])[0]
    e_shentsize, e_shnum, e_shstrndx = struct.unpack("<HHH", data[46:52])
    if e_shoff == 0 or e_shnum == 0:
        return {}
    shdrs = []
    for i in range(e_shnum):
        off = e_shoff + i * e_shentsize
        sh_name, sh_type, sh_flags, sh_addr, sh_offset, sh_size = struct.unpack(
            "<IIIIII", data[off : off + 24]
        )
        shdrs.append((sh_name, sh_type, sh_offset, sh_size))
    str_off, str_sz = shdrs[e_shstrndx][2], shdrs[e_shstrndx][3]
    shstr = data[str_off : str_off + str_sz]
    secs = {}
    for sh_name, sh_type, sh_offset, sh_size in shdrs:
        end = shstr.find(b"\x00", sh_name)
        name = shstr[sh_name:end].decode("ascii", errors="replace")
        if sh_type != 8:  # skip SHT_NOBITS
            secs[name] = data[sh_offset : sh_offset + sh_size]
    return secs


def parse_ko_versions(ko_bytes):
    secs = read_elf32_sections(ko_bytes)
    modinfo = secs.get(".modinfo", b"")
    vm = re.findall(rb"vermagic=([^\x00]+)", modinfo)
    vermagic = vm[0].decode("ascii", errors="replace") if vm else ""
    vers = {}
    vsec = secs.get("__versions", b"")
    for off in range(0, len(vsec) - 63, 64):
        crc = struct.unpack("<I", vsec[off : off + 4])[0]
        sym = vsec[off + 4 : off + 64].split(b"\x00", 1)[0].decode("ascii", errors="replace")
        if sym:
            vers[sym] = crc
    return vermagic, vers


def verify_stock_blob(rel, src_bytes, manifest_blobs):
    """Fail-closed SHA-256 and size verification of a /stock_blobs file against manifest.json."""
    key = "/" + rel
    entry = manifest_blobs.get(key)
    if not isinstance(entry, dict) or not entry.get("sha256"):
        raise RuntimeError(f"manifest.json missing SHA-256 entry for {key}")
    got_sha = hashlib.sha256(src_bytes).hexdigest()
    exp_sha = entry["sha256"].lower()
    if got_sha != exp_sha:
        raise RuntimeError(f"SHA-256 mismatch for {key}: got={got_sha} expected={exp_sha}")
    exp_size = entry.get("size")
    if exp_size is not None and len(src_bytes) != int(exp_size):
        raise RuntimeError(f"Size mismatch for {key}: got={len(src_bytes)} expected={exp_size}")
    return got_sha


def main():
    symvers_path = os.path.join(LINUX_DIR, "Module.symvers")
    symvers = parse_module_symvers(symvers_path)
    print(f"Loaded {len(symvers)} exported symbols from {symvers_path}")

    # Determine built target kernel vermagic from freshly built target module (e.g., mii.ko or et.ko)
    ref_vermagic = ""
    for cand in [
        "lib/modules/2.6.36.4brcmarm/kernel/drivers/net/mii.ko",
        "lib/modules/2.6.36.4brcmarm/kernel/drivers/net/et.ko",
        "lib/modules/2.6.36.4brcmarm/kernel/drivers/net/wl.ko",
    ]:
        p = os.path.join(TARGET_DIR, cand)
        if os.path.exists(p):
            with open(p, "rb") as f:
                ref_vermagic, _ = parse_ko_versions(f.read())
            if ref_vermagic:
                break
    if not ref_vermagic:
        print("ERROR: Could not determine built kernel reference vermagic from target modules", file=sys.stderr)
        sys.exit(1)
    print(f"Built kernel reference vermagic: {ref_vermagic!r}")

    manifest_path = os.path.join(STOCK_BLOBS, "manifest.json")
    if not os.path.exists(manifest_path):
        print(f"ERROR: Missing stock blob manifest: {manifest_path}", file=sys.stderr)
        sys.exit(1)
    with open(manifest_path, "rb") as mf:
        manifest_raw = mf.read()
    manifest_sha256 = hashlib.sha256(manifest_raw).hexdigest()
    manifest = json.loads(manifest_raw.decode("utf-8"))
    src_trx_sha = str(manifest.get("source_trx_sha256") or "").strip().lower()
    if src_trx_sha != EXPECTED_TRX_SHA256:
        print(f"ERROR: manifest.json source_trx_sha256 mismatch: got={src_trx_sha!r} expected={EXPECTED_TRX_SHA256!r}", file=sys.stderr)
        sys.exit(1)
    manifest_blobs = manifest.get("blobs")
    if not isinstance(manifest_blobs, dict) or not manifest_blobs:
        print("ERROR: manifest.json contains no blobs dictionary", file=sys.stderr)
        sys.exit(1)

    report = {
        "manifest_sha256": manifest_sha256,
        "ref_vermagic": ref_vermagic,
        "swapped": [],
        "identical": [],
        "kept_built": [],
        "verified_sha256": {},
    }

    # 1. Fail-closed verification & integration of required non-kernel blobs (Quantenna 5GHz & bwdpi)
    for rel in [
        "rom/qtn/boot/topaz-linux.lzma.img",
        "rom/qtn/boot/u-boot.bin",
        "usr/bwdpi/rule.trf",
        "usr/bwdpi/ntdasus2014.cert",
    ]:
        src_f = os.path.join(STOCK_BLOBS, rel)
        dst_f = os.path.join(TARGET_DIR, rel)
        if not os.path.exists(src_f):
            raise RuntimeError(f"Missing required stock blob in {STOCK_BLOBS}: /{rel}")
        if not os.path.exists(dst_f):
            raise RuntimeError(f"Missing target destination for stock blob in {TARGET_DIR}: /{rel}")
        if True:
            with open(src_f, "rb") as sf:
                s_bytes = sf.read()
            with open(dst_f, "rb") as df:
                d_bytes = df.read()
            s_sha = verify_stock_blob(rel, s_bytes, manifest_blobs)
            report["verified_sha256"]["/" + rel] = s_sha
            d_sha = hashlib.sha256(d_bytes).hexdigest()
            if s_sha == d_sha:
                print(f"  [IDENTICAL] /{rel} ({s_sha[:12]})")
                report["identical"].append("/" + rel)
            else:
                shutil.copy2(src_f, dst_f)
                print(f"  [SWAPPED]   /{rel} ({d_sha[:12]} -> {s_sha[:12]})")
                report["swapped"].append("/" + rel)

    # 2. ABI-checked integration of safe 382.52545 FS & DPI kernel modules (.ko)
    # CRITICAL FOR RT-AC87U 5 GHz (Quantenna QSR1000 over RGMII Port 5):
    # Keep Merlin 384.13_10 native et.ko (implements fa_bhdr_switch() required by Merlin rc bhdr_enable=1),
    # ctf.ko (implements Merlin CTF hooks), and wl.ko (matched to Merlin emf.ko/igs.ko).
    ko_candidates = [
        "lib/modules/2.6.36.4brcmarm/kernel/fs/tntfs.ko",
        "lib/modules/2.6.36.4brcmarm/kernel/fs/tfat.ko",
        "lib/modules/2.6.36.4brcmarm/kernel/fs/thfsplus.ko",
        "usr/bwdpi/tdts.ko",
        "usr/bwdpi/tdts_udb.ko",
        "usr/bwdpi/tdts_udbfw.ko",
    ]
    # Atomic Trend Micro DPI group: all 3 tdts*.ko modules must swap together or stay built together
    bwdpi_atomic_group = {
        "usr/bwdpi/tdts.ko",
        "usr/bwdpi/tdts_udb.ko",
        "usr/bwdpi/tdts_udbfw.ko",
    }

    evaluated = {}
    for rel in ko_candidates:
        src_f = os.path.join(STOCK_BLOBS, rel)
        dst_f = os.path.join(TARGET_DIR, rel)
        if not (os.path.exists(src_f) and os.path.exists(dst_f)):
            continue
        with open(src_f, "rb") as sf:
            s_bytes = sf.read()
        with open(dst_f, "rb") as df:
            d_bytes = df.read()
        s_sha = verify_stock_blob(rel, s_bytes, manifest_blobs)
        report["verified_sha256"]["/" + rel] = s_sha
        d_sha = hashlib.sha256(d_bytes).hexdigest()
        if s_sha == d_sha:
            evaluated[rel] = {"state": "identical", "src": src_f, "dst": dst_f, "s_sha": s_sha}
            continue

        s_vm, s_vers = parse_ko_versions(s_bytes)
        d_vm, d_vers = parse_ko_versions(d_bytes)
        mismatches = []
        if ref_vermagic and s_vm != ref_vermagic:
            mismatches.append(f"vermagic '{s_vm}' != '{ref_vermagic}'")
        for sym, crc in s_vers.items():
            # Compare against built kernel Module.symvers first, then against built .ko's own expected CRCs
            if sym in symvers and symvers[sym] != crc:
                mismatches.append(f"{sym}: 0x{crc:08x} != 0x{symvers[sym]:08x}")
            elif sym in d_vers and d_vers[sym] != crc:
                mismatches.append(f"{sym}(vs built ko): 0x{crc:08x} != 0x{d_vers[sym]:08x}")

        if not mismatches and len(s_vers) > 0:
            evaluated[rel] = {
                "state": "swap_ok",
                "src": src_f,
                "dst": dst_f,
                "s_sha": s_sha,
                "syms": len(s_vers),
                "d_len": len(d_bytes),
                "s_len": len(s_bytes),
            }
        else:
            evaluated[rel] = {"state": "keep_built", "reason": mismatches[:3]}

    # Enforce atomic swap/keep for Trend Micro bwdpi modules so mismatched tdts*.ko versions never mix
    bwdpi_present = [r for r in bwdpi_atomic_group if r in evaluated]
    if bwdpi_present and any(evaluated[r]["state"] == "keep_built" for r in bwdpi_present):
        for r in bwdpi_present:
            if evaluated[r]["state"] == "swap_ok":
                evaluated[r] = {
                    "state": "keep_built",
                    "reason": ["atomic bwdpi group lock: sibling tdts*.ko had ABI diff"],
                }

    for rel in ko_candidates:
        info = evaluated.get(rel)
        if not info:
            continue
        if info["state"] == "identical":
            print(f"  [IDENTICAL] /{rel} ({info['s_sha'][:12]})")
            report["identical"].append("/" + rel)
        elif info["state"] == "swap_ok":
            shutil.copy2(info["src"], info["dst"])
            print(f"  [SWAPPED ABI-OK] /{rel} ({info['syms']} syms matched, {info['d_len']:,} -> {info['s_len']:,} B)")
            report["swapped"].append("/" + rel)
        else:
            print(f"  [KEPT BUILT]     /{rel} (ABI diff: {info['reason']})")
            report["kept_built"].append({"path": "/" + rel, "reason": info["reason"]})

    os.makedirs("/out", exist_ok=True)
    with open("/out/blob_integration_report.json", "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    print("\nBlob integration summary:", json.dumps({k: len(v) for k, v in report.items() if isinstance(v, list)}))


if __name__ == "__main__":
    main()
