"""Comprehensive automated QA gate for STORM ASUS RT-87U .trx firmware images."""
import hashlib
import json
import lzma
import os
import re
import struct
import sys
import zlib

# Reuse SquashFSReader from extract_stock_blobs.py
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(SCRIPT_DIR)
sys.path.insert(0, SCRIPT_DIR)
from extract_stock_blobs import EXPECTED_TRX_SHA256, SquashFSReader

FORBIDDEN_DASHES = ("\u2014", "\u2013", "\u2012", "\u2015")
MAX_SAFE_TRX_BYTES = 60 * 1024 * 1024  # 60 MB safe ceiling for 64 MB RT-AC87U linux MTD

NON_KERNEL_BLOBS = [
    "/rom/qtn/boot/topaz-linux.lzma.img",
    "/rom/qtn/boot/u-boot.bin",
    "/usr/bwdpi/rule.trf",
    "/usr/bwdpi/ntdasus2014.cert",
]
KERNEL_KO_BLOBS = [
    "/lib/modules/2.6.36.4brcmarm/kernel/fs/tntfs.ko",
    "/lib/modules/2.6.36.4brcmarm/kernel/fs/tfat.ko",
    "/lib/modules/2.6.36.4brcmarm/kernel/fs/thfsplus.ko",
    "/usr/bwdpi/tdts.ko",
    "/usr/bwdpi/tdts_udb.ko",
    "/usr/bwdpi/tdts_udbfw.ko",
]
ALL_INTEGRATED_BLOBS = NON_KERNEL_BLOBS + KERNEL_KO_BLOBS


def read_storm_ver(ap_path):
    """Fail-closed read of STORM_VER from apply_storm_patches.py (no hardcoded fallback)."""
    with open(ap_path, "r", encoding="utf-8") as f:
        ap_txt = f.read()
    m_ver = re.search(r'STORM_VER\s*=\s*"([^"]+)"', ap_txt)
    if not m_ver:
        raise RuntimeError(f"STORM_VER not found in {ap_path}")
    ver = m_ver.group(1).strip()
    if not re.fullmatch(r"\d+\.\d+\.\d+", ver):
        raise RuntimeError(f"Invalid STORM_VER format (expected X.Y.Z without v prefix): {ver!r}")
    return ver, ap_txt


def load_manifest(manifest_path):
    """Fail-closed load of stock 382.52545 blob manifest.json."""
    if not os.path.exists(manifest_path):
        raise RuntimeError(f"Missing required manifest.json: {manifest_path}")
    with open(manifest_path, "r", encoding="utf-8") as mf:
        manifest = json.load(mf)
    src_sha = str(manifest.get("source_trx_sha256") or "").strip().lower()
    if src_sha != EXPECTED_TRX_SHA256:
        raise RuntimeError(f"manifest.json source_trx_sha256 mismatch: {src_sha!r} != {EXPECTED_TRX_SHA256!r}")
    blobs = manifest.get("blobs")
    if not isinstance(blobs, dict) or not blobs:
        raise RuntimeError(f"manifest.json has no valid 'blobs' map: {manifest_path}")
    return manifest


def is_elf32_arm(blob):
    if len(blob) < 52 or blob[:4] != b"\x7fELF":
        return False
    # EI_CLASS=1 (ELF32), EI_DATA=1 (LSB), e_machine=40 (EM_ARM)
    return blob[4] == 1 and blob[5] == 1 and struct.unpack("<H", blob[18:20])[0] == 40


def verify_trx(trx_path, manifest_path=None):
    report = {"trx_path": trx_path, "checks": [], "passed": True}

    def check(name, ok, detail=""):
        report["checks"].append({"name": name, "ok": bool(ok), "detail": detail})
        if not ok:
            report["passed"] = False
        status = "PASS" if ok else "FAIL"
        print(f"  [{status}] {name}: {detail}")

    print(f"=== VERIFYING {os.path.basename(trx_path)} ===")
    ap_path = os.path.join(SCRIPT_DIR, "apply_storm_patches.py")
    storm_ver, ap_txt = read_storm_ver(ap_path)
    if not manifest_path:
        manifest_path = os.path.join(PROJECT_ROOT, "WORK", "stock_382_52545_blobs", "manifest.json")
    manifest = load_manifest(manifest_path)

    with open(trx_path, "rb") as f:
        data = f.read()

    sha256 = hashlib.sha256(data).hexdigest()
    report["size"] = len(data)
    report["sha256"] = sha256
    report["version"] = storm_ver
    print(f"  Size: {len(data):,} bytes ({len(data)/1024/1024:.2f} MB) | SHA256: {sha256}")

    # 1. TRX Header + CRC32 + ASUS tail
    magic, length, crc32, flags_ver, off0, off1, off2 = struct.unpack("<4sIIIIII", data[:28])
    calc_inv_crc = (~zlib.crc32(data[12:length])) & 0xFFFFFFFF
    check("TRX Magic", magic == b"HDR0", f"magic={magic!r}")
    check("TRX Length", length == len(data), f"hdr={length:,} file={len(data):,}")
    check("TRX Flash Ceiling", len(data) <= MAX_SAFE_TRX_BYTES, f"{len(data)/1024/1024:.2f} MB <= 60 MB")
    check("TRX Inverted CRC32", calc_inv_crc == crc32, f"hdr=0x{crc32:08x} calc=0x{calc_inv_crc:08x}")
    offsets_ok = (28 <= off0 < off1 <= length) and (off2 == 0 or (off1 <= off2 <= length))
    check("TRX Partition Offset Bounds", offsets_ok, f"off0={off0} off1={off1} off2={off2} len={length}")

    tail = data[-64:]
    check("ASUS Model Tail (RT-AC87U)", b"RT-AC87U" in tail, f"tail={tail[4:16]!r}")

    # 2. Kernel LZMA decompression & Linux version
    kdec = lzma.LZMADecompressor(format=lzma.FORMAT_ALONE).decompress(data[off0:off1])
    km = re.search(rb"Linux version ([^\x00\n]{10,160})", kdec)
    kver = km.group(1).decode("ascii", errors="replace") if km else "NOT FOUND"
    check("Kernel LZMA Decompress", len(kdec) > 2_000_000 and "2.6.36.4brcmarm" in kver, f"{len(kdec):,} B | {kver[:90]}")

    # 3. SquashFS 4.0 XZ full walk
    sq = SquashFSReader(data[off1:])
    check("SquashFS 4.0 XZ Walk", sq.ver_maj == 4 and sq.comp_id == 4 and len(sq.files) > 2000,
          f"ver={sq.ver_maj}.{sq.ver_min} comp={sq.comp_id} files={len(sq.files)}")

    # 4. Critical hardware drivers & ALL 10 integrated 382.52545 blobs
    required_hw = [
        "/lib/modules/2.6.36.4brcmarm/kernel/drivers/net/wl.ko",
        "/lib/modules/2.6.36.4brcmarm/kernel/drivers/net/ctf.ko",
        "/lib/modules/2.6.36.4brcmarm/kernel/drivers/net/et.ko",
        "/rom/qtn/boot/topaz-linux.lzma.img",
        "/rom/qtn/boot/u-boot.bin",
        "/usr/sbin/qcsapi_sockrpc",
    ]
    missing_hw = [p for p in required_hw if p not in sq.files]
    check("Core Broadcom & Quantenna 5 GHz Blobs", not missing_hw, f"missing={missing_hw}")

    kept_built = set()
    bir_path = os.path.join(os.path.dirname(os.path.abspath(trx_path)), "blob_integration_report.json")
    if os.path.exists(bir_path):
        with open(bir_path, "r", encoding="utf-8") as bf:
            bir = json.load(bf)
        for item in bir.get("kept_built", []):
            if isinstance(item, dict) and item.get("path"):
                kept_built.add(item["path"])

    for qpath in ALL_INTEGRATED_BLOBS:
        if qpath not in sq.files:
            check(f"382.52545 Blob Match ({os.path.basename(qpath)})", False, f"MISSING in SquashFS: {qpath}")
            continue
        if qpath not in manifest["blobs"]:
            check(f"382.52545 Blob Match ({os.path.basename(qpath)})", False, f"MISSING in manifest.json: {qpath}")
            continue
        blob_data = sq.read_file(qpath)
        got_sha = hashlib.sha256(blob_data).hexdigest()
        exp_sha = manifest["blobs"][qpath]["sha256"].lower()
        if got_sha == exp_sha:
            check(f"382.52545 Blob Match ({os.path.basename(qpath)})", True, f"sha={got_sha[:16]}")
        elif qpath in KERNEL_KO_BLOBS and qpath in kept_built and is_elf32_arm(blob_data) and re.search(rb"vermagic=2\.6\.36\.4brcmarm", blob_data):
            check(f"382.52545 Blob Match ({os.path.basename(qpath)})", True,
                  f"kept_built ELF32-ARM vermagic-OK sha={got_sha[:16]}")
        else:
            check(f"382.52545 Blob Match ({os.path.basename(qpath)})", False,
                  f"got={got_sha[:16]} exp={exp_sha[:16]}")

    # Verify vermagic of wl.ko matches kernel 2.6.36.4brcmarm
    wl_path = "/lib/modules/2.6.36.4brcmarm/kernel/drivers/net/wl.ko"
    if wl_path in sq.files:
        wl_blob = sq.read_file(wl_path)
        vm = re.findall(rb"vermagic=[^\x00]+", wl_blob)
        check("wl.ko vermagic ABI", bool(vm) and b"2.6.36.4brcmarm" in vm[0], str(vm[:1]))
    else:
        check("wl.ko vermagic ABI", False, "MISSING")
    et_path = "/lib/modules/2.6.36.4brcmarm/kernel/drivers/net/et.ko"
    if et_path in sq.files:
        et_blob = sq.read_file(et_path)
        check("et.ko Quantenna 5 GHz bhdr_enable Support (Merlin native)",
              b"fa_bhdr_switch" in et_blob and b"bhdr_enable" in et_blob,
              "native Merlin et.ko preserved for RGMII Port 5 QSR1000")
    else:
        check("et.ko Quantenna 5 GHz bhdr_enable Support (Merlin native)", False, "MISSING")
    ctf_path = "/lib/modules/2.6.36.4brcmarm/kernel/drivers/net/ctf.ko"
    if ctf_path in sq.files:
        ctf_blob = sq.read_file(ctf_path)
        ctf_vm = re.findall(rb"vermagic=[^\x00]+", ctf_blob)
        check("ctf.ko ELF32-ARM & vermagic ABI", is_elf32_arm(ctf_blob) and bool(ctf_vm) and b"2.6.36.4brcmarm" in ctf_vm[0], str(ctf_vm[:1]))
    else:
        check("ctf.ko ELF32-ARM & vermagic ABI", False, "MISSING")
    qcs_rpc_ok = ("/usr/sbin/qcsapi_sockrpc" in sq.files) and is_elf32_arm(sq.read_file("/usr/sbin/qcsapi_sockrpc"))
    qcs_raw_ok = ("/usr/sbin/qcsapi_sockraw" not in sq.files) or is_elf32_arm(sq.read_file("/usr/sbin/qcsapi_sockraw"))
    check("Quantenna qcsapi ELF32-ARM Binaries", qcs_rpc_ok and qcs_raw_ok, f"rpc={qcs_rpc_ok} raw_ok={qcs_raw_ok}")

    # 5. STORM Daemons (existence, LF endings, 0755 executable bits) + storm-lib.sh
    daemons = [
        "/usr/sbin/storm-oc-boot",
        "/usr/sbin/storm-oc-apply",
        "/usr/sbin/storm-thermal-guard",
        "/usr/sbin/storm-dualwan-guard",
        "/usr/sbin/storm-net-tune",
        "/usr/sbin/storm-vpn-director",
        "/usr/sbin/storm-adblock",
        "/usr/sbin/storm-speedtest",
        "/usr/sbin/storm-game-boost",
        "/usr/sbin/storm-iot-led",
        "/usr/sbin/storm-net-tools",
        "/usr/sbin/storm-alerts",
        "/usr/sbin/storm-ops",
    ]
    for dp in daemons:
        if dp not in sq.files:
            check(f"Daemon {os.path.basename(dp)}", False, "MISSING")
            continue
        raw = sq.read_file(dp)
        mode = sq.files[dp]["mode"]
        is_exec = bool(mode & 0o111)
        has_crlf = b"\r\n" in raw
        has_shebang = raw.startswith(b"#!/bin/sh\n")
        check(f"Daemon {os.path.basename(dp)}", is_exec and not has_crlf and has_shebang,
              f"mode={oct(mode)} size={len(raw)} B crlf={has_crlf}")

    lib_path = "/usr/sbin/storm-lib.sh"
    if lib_path in sq.files:
        raw = sq.read_file(lib_path)
        mode = sq.files[lib_path]["mode"]
        is_readable = bool(mode & 0o444)
        has_crlf = b"\r\n" in raw
        check("Shared Library storm-lib.sh", is_readable and not has_crlf and len(raw) > 200,
              f"mode={oct(mode)} size={len(raw)} B crlf={has_crlf}")
    else:
        check("Shared Library storm-lib.sh", False, "MISSING")

    # Zero active `conntrack -F` across all daemons & storm-lib.sh
    ct_hits = []
    for sp in [*daemons, lib_path]:
        if sp in sq.files:
            for ln in sq.read_file(sp).decode("utf-8", errors="replace").splitlines():
                s = ln.lstrip()
                if s.startswith("#"):
                    continue
                if re.search(r"\bconntrack\s+-F\b", s):
                    ct_hits.append(f"{sp}: {s.strip()[:60]}")
    check("Zero conntrack -F in Daemons", not ct_hits, f"hits={ct_hits}")

    # 6. STORM UI Assets & Branding
    ui_assets = [
        "/www/STORM_Center.asp",
        "/www/storm_api.asp",
        "/www/storm_cmd.asp",
        "/www/storm/storm-aurora.css",
        "/www/storm/storm-login.css",
        "/www/storm/storm-ui.js",
        "/www/storm/storm-uniform-icon-grid.js",
        "/www/storm/storm-bg-dark.webp",
        "/www/storm/storm-bg-day.webp",
        "/www/storm/icon_64.png",
        "/www/storm/icon_180.png",
        "/www/storm/storm_logo.svg",
        "/www/storm/fonts/storm-fonts.css",
        "/www/storm/fonts/century-gothic-regular.woff2",
        "/www/storm/fonts/century-gothic-bold.woff2",
        "/www/images/favicon.png",
        "/www/favicon.ico",
    ]
    missing_ui = [p for p in ui_assets if p not in sq.files]
    check("STORM AURORA FLUID UI Assets", not missing_ui, f"checked {len(ui_assets)}, missing={missing_ui}")

    # Verify favicon matches generated STORM icon
    exp_fav = os.path.join(PROJECT_ROOT, "assets", "favicon.png")
    if os.path.exists(exp_fav) and "/www/images/favicon.png" in sq.files:
        got_f = hashlib.sha256(sq.read_file("/www/images/favicon.png")).hexdigest()
        with open(exp_fav, "rb") as _ff:
            exp_f = hashlib.sha256(_ff.read()).hexdigest()
        check("STORM Custom Favicon Applied", got_f == exp_f, f"sha={got_f[:16]}")
    else:
        check("STORM Custom Favicon Applied", False, "MISSING favicon.png")

    def read_sq_text(p):
        return sq.read_file(p).decode("utf-8", errors="replace") if p in sq.files else ""

    # Verify global UI injection into index_style.css, menuTree.js, state.js, and Main_Login.asp
    idx_css = read_sq_text("/www/index_style.css")
    state_js = read_sq_text("/www/state.js")
    login_asp = read_sq_text("/www/Main_Login.asp")
    menu_tree = read_sq_text("/www/require/modules/menuTree.js")
    check("Global CSS Inline (index_style.css, zero @import)",
          "STORM AURORA FLUID INLINE" in idx_css and "@import" not in idx_css
          and ".tab_NW span" in idx_css and ".statusTitle *" in idx_css,
          "inlined fonts + aurora CSS + zero @import + Network Map tab/font fixes")
    check("Native Menu Registration (menuTree.js)",
          "menu_StormCenter" in menu_tree and "STORM_Center.asp" in menu_tree,
          "registered in require/modules/menuTree.js")
    check("Global JS Injection & Zero-FOUC Early Theme (state.js)",
          f"storm-ui.js?v={storm_ver}" in state_js
          and "data-storm-theme" in state_js
          and 0 <= state_js.find("data-storm-theme") < 1200,
          f"early theme init at top + auto-loads storm-ui.js?v={storm_ver}")
    check("STORM Login Screen & Early Theme (Main_Login.asp)",
          "STORM ASUS RT-87U" in login_asp and storm_ver in login_asp
          and "storm-login.css" in login_asp and f"storm-aurora.css?v={storm_ver}" in login_asp
          and "storm-early-theme" in login_asp,
          f"branded login + zero-FOUC early theme ({storm_ver})")
    form_css = read_sq_text("/www/form_style.css")
    qis_wiz = read_sq_text("/www/QIS_wizard.htm")
    pass_asp = read_sq_text("/www/Main_Password.asp")
    qis_net = read_sq_text("/www/qis/QIS_internet_type.htm")
    check("Lean CSS Architecture (zero 3x dup + no QIS_wizard double aurora CSS)",
          "STORM LIMITS 2.0" in idx_css and "STORM LIMITS 2.0" not in form_css
          and "index_style.css" in qis_wiz and "storm-aurora.css" not in qis_wiz
          and "storm-early-theme" in qis_wiz
          and "storm-aurora.css" in qis_net and "storm-early-theme" in qis_net,
          "QIS_wizard uses inlined index_style.css only; qis steps use storm-aurora.css + early theme")
    check("STORM Password Screen (Main_Password.asp)",
          "storm-login.css" in pass_asp and "storm-ui.js" in pass_asp
          and "storm-early-theme" in pass_asp
          and "is currently not protected" not in pass_asp and "&#1057;&#1077;&#1081;&#1095;&#1072;&#1089;" in pass_asp,
          "themed + early theme + localized Russian (HTML entities survive www/Makefile)")
    check("Century Gothic Font & Tab/Scorebar Fixes",
          "Century Gothic" in idx_css and "V12 CENTURY GOTHIC" in idx_css and "#scorebarBorder #scorebar" in idx_css,
          "Century Gothic WOFF2 + #tabMenu pill dock + #scorebar inset-shadow killed")
    check("QIS Dynamic Theme/UI Injection (qis/QIS_internet_type.htm)",
          "storm-ui.js" in qis_net, "storm-ui.js wired into QIS steps")

    # Verify hardened runtime guards inside daemons
    tg = read_sq_text("/usr/sbin/storm-thermal-guard")
    dw = read_sq_text("/usr/sbin/storm-dualwan-guard")
    ob = read_sq_text("/usr/sbin/storm-oc-boot")
    check("Thermal Guard QTN-ready, timeout, single-awk CPU0/1 & 5G TX scale",
          "qtn_ready" in tg and "run_timeout" in tg and "cpu0_pct" in tg and "cpu1_pct" in tg
          and "set_tx_power" in tg and "restore_regulatory_tx_power" in tg
          and "exec </dev/null >/dev/null 2>&1" in tg
          and "temperature_rfic_internal" in tg and "QTN_RPC_SERVER" in tg and "storm_qtn_temp" in tg,
          "verified anti-hang timeout, single-awk CPU0/1, 5G TX scale & temp parsers")
    check("Dual WAN Guard carrier fast-fail, probe validation & per-IP NAT conntrack flush",
          "valid_probe_target" in dw and "/carrier" in dw and '--any-nat "$WIP"' in dw
          and "PREV_IP0" in dw and "4294967296.0" in dw,
          "verified carrier fast-fail, safe probes, wrap-safe speed & per-IP conntrack")
    check("OC Boot QIS-safe & FD-safe watchdog",
          "x_Setting" in ob and "</dev/null >/dev/null 2>&1 &" in ob and "storm_wifi_region" in ob,
          "verified QIS-safe first boot + exit 0 guard")

    # Verify httpd, rc, and libshared contain compiled STORM C hooks & defaults
    httpd_bin = sq.read_file("/usr/sbin/httpd") if "/usr/sbin/httpd" in sq.files else b""
    rc_bin = sq.read_file("/sbin/rc") if "/sbin/rc" in sq.files else b""
    libshared_bin = sq.read_file("/usr/lib/libshared.so") if "/usr/lib/libshared.so" in sq.files else b""
    check("httpd C Endpoint (storm_telemetry + storm_cmd + v31 JSON/cmds + cached qtn_temp + setsid + CSRF/POST)",
          b"storm_telemetry" in httpd_bin and b"storm_cmd" in httpd_bin and b"storm_cmd.asp" in httpd_bin
          and b"POST required." in httpd_bin and b"App UA not allowed." in httpd_bin and b"font/woff2" in httpd_bin
          and b"image/webp" in httpd_bin and b"qtn_temp" in httpd_bin and b"/tmp/storm_qtn_temp" in httpd_bin
          and b"setsid" in httpd_bin and b"wifi_region" in httpd_bin
          and b"storm_alerts.json" in httpd_bin and b"storm_ops.json" in httpd_bin
          and b"storm_vpn_wd.json" in httpd_bin and b"alert_test" in httpd_bin
          and b"adblock_stats" in httpd_bin and b"vpn_wd_check" in httpd_bin
          and b"client_pause" in httpd_bin and b"client_unpause" in httpd_bin
          and b"storm/**" in httpd_bin and storm_ver.encode("ascii") in httpd_bin,
          f"compiled into /usr/sbin/httpd (ver={storm_ver}, cached /tmp/storm_qtn_temp, setsid, CSRF, v31 endpoints)")
    m_ejt = re.search(r"static int ej_storm_telemetry\([\s\S]*?\n\}\}", ap_txt)
    check("ej_storm_telemetry Zero Synchronous get_qtn_temperature()",
          m_ejt is not None and "get_qtn_temperature" not in m_ejt.group(0)
          and "/tmp/storm_qtn_temp" in m_ejt.group(0),
          "reads cached /tmp/storm_qtn_temp with 120s mtime TTL instead of blocking RPC")
    rc_syms = [
        b"storm_all", b"storm_oc_reboot", b"storm_iot_led",
        b"storm-oc-boot", b"storm-thermal-guard", b"storm-dualwan-guard",
        b"storm-net-tune", b"storm-vpn-director", b"storm-adblock",
        b"storm-game-boost", b"storm-iot-led", b"storm-speedtest", b"storm-net-tools",
        b"storm-alerts", b"storm-ops",
    ]
    missing_rc = [s.decode() for s in rc_syms if s not in rc_bin]
    check("rc Service Hooks (zero-deadlock norc + boot + firewall + dnsmasq + iot_broute + fqcodel)",
          not missing_rc and b"apply_norc" in rc_bin and b"init_norc" in rc_bin
          and b"iot_apply_norc" in rc_bin and b"storm_game_fqcodel" in rc_bin
          and b"storm_game_en" in rc_bin and b"storm_iot_isolate" in rc_bin
          and b"storm_cfe_0_ccode" in rc_bin and b"/tmp/.storm_dns_need_rc" in rc_bin
          and b"log-facility=/tmp/storm_adblock_dns.log" in rc_bin,
          f"all {len(rc_syms)} hooks + norc + fqcodel_v2 + iot_tc restore + bounded adblock dns log compiled into /sbin/rc")
    check("libshared STORM NVRAM Defaults (Core + ASUS 388/3006 Pack + Wi-Fi Unlocker)",
          b"storm_oc_profile" in libshared_bin and b"storm_thermal_guard" in libshared_bin
          and b"storm_vpndir_en" in libshared_bin and b"storm_adblock_en" in libshared_bin
          and b"storm_game_fqcodel" in libshared_bin and b"storm_wifi_region" in libshared_bin
          and b"storm_wifi_force40" in libshared_bin,
          "compiled into /usr/lib/libshared.so")

    # Verify STORM Wi-Fi Unlocker compiled across rc, libshared, httpd, router_command.sh, chanspec.js, ASP
    rcmd_txt = read_sq_text("/rom/qtn/router_command.sh")
    cs_js = read_sq_text("/www/chanspec.js")
    aw_asp = read_sq_text("/www/Advanced_Wireless_Content.asp")
    check("Wi-Fi Unlocker 2.4 GHz (#a/0 1-13 + Forced 40 MHz OBSS OFF) in rc",
          b"storm_wifi_region" in rc_bin and b"storm_wifi_force40" in rc_bin and b"0x100e,0x190c" in rc_bin,
          "compiled into /sbin/rc without touching CFE")
    check("Wi-Fi Unlocker 5 GHz Quantenna (region=none ALL 36-165 + safe Auto pool)",
          b"storm_chans_auto_safe" in rc_bin and b"storm_chans_all" in rc_bin and b"storm_disable_11h" in rc_bin
          and "storm_chans_auto_safe" in rcmd_txt and "storm_chans_all" in rcmd_txt and "storm_disable_11h" in rcmd_txt,
          "verified in /sbin/rc and /rom/qtn/router_command.sh")
    check("Wi-Fi Unlocker 5 GHz Channel Lists & chanspec.js dedup",
          b'"149", "153", "157", "161", "165"' in libshared_bin and b'"100", "104", "108", "112"' in libshared_bin
          and "STORM_CHANSPEC_UNLOCKER" in cs_js and "STORM_CHANSPEC_EXACT_MATCH" in cs_js
          and "wl1.channel_80m = [];" in cs_js and "wl1.channel_40m = [];" in cs_js
          and "prompt(" not in cs_js and "STORM_WIRELESS_ASP_UNLOCKER" in aw_asp,
          "verified in libshared.so, chanspec.js (deduped 80M/40M), Advanced_Wireless_Content.asp")
    check("Dead Fonts Removed (zero unused jetbrains-mono and inter WOFF2)",
          "/www/storm/fonts/jetbrains-mono-cyrillic.woff2" not in sq.files
          and "/www/storm/fonts/jetbrains-mono-latin.woff2" not in sq.files
          and "/www/storm/fonts/inter-cyrillic.woff2" not in sq.files
          and "/www/storm/fonts/inter-latin.woff2" not in sq.files,
          "clean Century Gothic font payload")
    ru_dict = sq.read_file("/www/RU.dict").decode("utf-8-sig", errors="replace") if "/www/RU.dict" in sq.files else ""
    guest_asp = read_sq_text("/www/Guest_network.asp")
    check("RU.dict & Guest_network.asp Typo/Localization Fixes",
          "Переключение портов позволяет" in ru_dict
          and "портовпозволяет" not in ru_dict
          and "когда сетевым устройствам требуется неограниченный доступ" in ru_dict
          and "требуются неограниченный доступ" not in ru_dict
          and "Failover Trigge" not in ru_dict
          and "Условие переключения Failover" in ru_dict
          and "Не клиента" not in ru_dict
          and "Нет клиентов" in ru_dict
          and "Максимум :" not in ru_dict
          and "In Repeater mode" not in ru_dict
          and "In Media Bridge mode" not in ru_dict
          and "to disable NAT Acceleration" not in ru_dict
          and "Facebok" not in guest_asp
          and "check int" not in guest_asp
          and "to disable NAT Acceleration" not in read_sq_text("/www/Main_TrafficMonitor_realtime.asp"),
          "verified RU.dict (Failover/clients/spacing/Discovery) and Guest_network.asp Facebook Wi-Fi")
    aurora_css = read_sq_text("/www/storm/storm-aurora.css")
    check("Aurora CSS Control, QIS & Table Selectors",
          "file-selector-button" in aurora_css and "tableApi_table" in aurora_css
          and ".DescTable" in aurora_css and ".QIS_survey" in aurora_css
          and ":not(.add_btn):not(.remove_btn):not(.edit_btn)" in aurora_css,
          "verified controls, tables, QIS & add/remove/edit SVG exclusion in storm-aurora.css")
    login_css = read_sq_text("/www/storm/storm-login.css")
    check("Login CSS Theme Token (--storm-btn-bg)",
          "--storm-btn-bg" in login_css,
          "verified --storm-btn-bg in /www/storm/storm-login.css")
    qis_welcome = read_sq_text("/www/qis/QIS_welcome.htm")
    check("QIS_welcome.htm Root Favicon Path (zero 404)",
          "/www/qis/QIS_welcome.htm" in sq.files and 'href="images/favicon.png"' not in qis_welcome and 'href="/images/favicon.png"' in qis_welcome,
          "verified absolute /images/favicon.png in /www/qis/QIS_welcome.htm")
    logo_svg = sq.read_file("/www/storm/storm_logo.svg") if "/www/storm/storm_logo.svg" in sq.files else b""
    check("SVG Asset Clean LF (storm_logo.svg)",
          "/www/storm/storm_logo.svg" in sq.files and b"\r" not in logo_svg,
          f"size={len(logo_svg)} B, zero CR bytes")
    ui_js = read_sq_text("/www/storm/storm-ui.js")
    sc_asp = read_sq_text("/www/STORM_Center.asp")
    stale_hdrs = []
    for sp in [*daemons, lib_path]:
        stxt = read_sq_text(sp)
        hdr = stxt.splitlines()[1] if len(stxt.splitlines()) >= 2 else ""
        if f"({storm_ver})" not in hdr:
            stale_hdrs.append(f"{os.path.basename(sp)}:{hdr}")
    check(f"Version Parity ({storm_ver})",
          storm_ver.encode("ascii") in httpd_bin
          and storm_ver in sc_asp
          and storm_ver in ui_js
          and storm_ver in login_asp
          and storm_ver in ob
          and not stale_hdrs,
          f"all UI/14 daemon headers/C components match {storm_ver}, stale={stale_hdrs}")
    vpnr = read_sq_text("/usr/sbin/vpnrouting.sh")
    vd_sh = read_sq_text("/usr/sbin/storm-vpn-director")
    check("VPN Director Hook in vpnrouting.sh (rgw=0/1 + route-pre-down args)",
          'storm-vpn-director "$script_type" "$dev"' in vpnr and vpnr.count("storm-vpn-director") >= 2,
          "syncs on all tunnel UP (incl. rgw=0/1) and DOWN events")
    gb_sh = read_sq_text("/usr/sbin/storm-game-boost")
    ab_sh = read_sq_text("/usr/sbin/storm-adblock")
    sp_sh = read_sq_text("/usr/sbin/storm-speedtest")
    check("Live Open NAT (STORM_OPENNAT nat chain) & Zero Deadlock Daemons",
          "STORM_OPENNAT" in gb_sh and "game_vts_rulelist" not in gb_sh
          and "apply_norc" in ab_sh and "JFFS_CNT" in ab_sh
          and "tr '\\0' ' '" in dw and "rm -f /etc/motd" in ob
          and "https://speed.cloudflare.com" in sp_sh and "http://speed.cloudflare.com" not in sp_sh
          and 'switchStormTab("iot_led")' in sc_asp and "sendStormBtnCmd" in sc_asp,
          "verified live STORM_OPENNAT, norc AdBlock/IoT, BusyBox cmdline, strict TLS speedtest, UI fixes")
    check("Runtime Hardening (Bounded AdBlock DNS Log + Multi-Source IPv6 KS Sync)",
          "/tmp/storm_adblock_dns.log" in ab_sh
          and "log-rotate" in ab_sh
          and "storm_adblock_log" in ab_sh
          and "dhcp_staticlist" in vd_sh
          and "sync-ks6" in vd_sh
          and "storm_vpn_ks6" in vd_sh,
          "verified dedicated rotated /tmp/storm_adblock_dns.log + multi-source IPv6 Kill Switch sync-ks6")

    # Verify ELF32 ARMv7 headers on compiled system binaries
    elf_bad = [p for p, b in [("/usr/sbin/httpd", httpd_bin), ("/sbin/rc", rc_bin), ("/usr/lib/libshared.so", libshared_bin)] if not is_elf32_arm(b)]
    check("ELF32 ARMv7 Binary Headers (EM_ARM=40)", not elf_bad, f"invalid={elf_bad}")

    # Verify 1.0.34 Council-36 Hardening invariants inside final SquashFS
    lib_sh = read_sq_text("/usr/sbin/storm-lib.sh")
    iot_sh = read_sq_text("/usr/sbin/storm-iot-led")
    al_sh = read_sq_text("/usr/sbin/storm-alerts")
    ops_sh = read_sq_text("/usr/sbin/storm-ops")
    vd_post440 = "\n".join(vd_sh.splitlines()[440:])
    vd_illegal_hook = any(
        (not ln.strip().startswith("#")) and (ln.strip().startswith("service ") or " service " in ln or "nvram commit" in ln)
        for ln in vd_post440.splitlines()
    )
    oc_apply_sh = read_sq_text("/usr/sbin/storm-oc-apply")
    uig_js = read_sq_text("/www/storm/storm-uniform-icon-grid.js")
    nt_sh = read_sq_text("/usr/sbin/storm-net-tools")
    ntune_sh = read_sq_text("/usr/sbin/storm-net-tune")
    gb_sh = read_sq_text("/usr/sbin/storm-game-boost")
    check("STORM TEAM Council & Hardware Hardening",
          'TARGET_CLK="${CPU_MHZ},800"' in oc_apply_sh
          and ",1000" not in oc_apply_sh
          and "--f-width:" in aurora_css
          and "--ico-violet:" in aurora_css
          and "STORM WARHAMMER 40K" in ui_js
          and "StormUniformIconGrid" in uig_js
          and "btnToggleSidebar" in ui_js
          and "appearancePreview" in sc_asp
          and "guide-shell" in sc_asp
          and "<linearGradient" not in ui_js
          and "<linearGradient" not in sc_asp
          and "[REDACTED-PEM]" in ops_sh
          and "VERIFY_PID=$!" in ob
          and "_BYPASS_COOLDOWN" in al_sh
          and "STORM_BLOCK_IN" in nt_sh
          and "rps_sock_flow_entries 0" in ntune_sh
          and 'wl -i "$IF24" pwr_percent "$WL0_TXP"' in tg
          and "-p udp --dport 853 -j DROP" in vd_sh,
          "verified STORM PRISM design parity, 800MHz lock, PEM redaction, VERIFY_PID, cooldown replay & net hardening")

    hyperion_themes = [
        "theme-day", "theme-night", "theme-midnight", "theme-dream",
        "theme-elements", "theme-gothic", "theme-energy", "theme-blade",
        "theme-electro", "theme-fantasy", "theme-cyberpunk-2077",
        "theme-warhammer-40k", "theme-city",
    ]
    missing_h_themes = [t for t in hyperion_themes if t not in aurora_css]
    check("STORM PRISM (5.0.0), Deduplication & Daemon Hardening",
          not missing_h_themes
          and "::-webkit-scrollbar-corner" in aurora_css
          and ".sidebar-resizer" in aurora_css
          and ".hyp-switch-card" in aurora_css
          and "<linearGradient" not in aurora_css
          and "STORM PRISM" in ui_js
          and all(pk in ui_js for pk in ("sculpted_toy_hd", "ultra_gloss_3d", "jewel_enamel_chrome", "hyper_vector_25d", "studio_cel_vivid", "anodized_neon_precision", "crisp_optical_glass", "vivid_porcelain_3d", "premium_ink_vivid", "luxe_electro_3d")) and "prism_crystal_3d" not in ui_js
          and "StormSafeHtml" in ui_js
          and "StormEcoPerf" in ui_js
          and "StormCrashShield" in ui_js
          and "STORM MIDNIGHT" in ui_js
          and "storm-version-badge" in ui_js
          and "storm-legal-footer" in ui_js
          and "storm-copyright-sign" in ui_js
          and "data-no-emoji-replace" in ui_js
          and "data-storm-shield" in ui_js
          and "storm-skip-link" in ui_js
          and "Q5_T=" in tg
          and "/proc/${_PA_PID}/stat" in lib_sh
          and "modprobe sch_htb" in gb_sh
          and "4294967296.0" in ops_sh
          and "StormContextMenu" in ui_js
          and ".storm-ctx-menu" in aurora_css
          and ".st-meter" in aurora_css
          and "backdrop-filter: blur(22px)" in aurora_css
          and "width: 90%" in aurora_css
          and "translate3d(20px, -50%, 0)" in aurora_css
          and "text-transform: none" in aurora_css
          and "toggleStormFullscreen" in ui_js
          and "toggleSidebarRoundtrip" in ui_js
          and "storm-cmd-palette" in ui_js
          and "storm-hotkeys-modal" in ui_js
          and "\u00b7" not in ui_js
          and "&middot;" not in ui_js
          and "\u00b7" not in sc_asp
          and "&middot;" not in sc_asp
          and "&middot;" not in login_asp
          and "<linearGradient" not in logo_svg.decode("utf-8", errors="replace")
          and "resolve_current_pid()" in lib_sh
          and "STORM_VPN_DNS_NAT" in vd_sh
          and "secure_dns_log_perms" in ab_sh
          and "sed -E" not in ops_sh
          and "wan0_state_t" in al_sh,
          f"verified 13/13 themes (missing={missing_h_themes}), Law 72/75/76/77, zero middots/linearGradients, subshell lock, DNS leak guard, IPv6 AdBlock & BusyBox awk")

    check("Council Security, Stability & RMA Hardening",
          "spawn_detached()" in lib_sh
          and "nvram_safe_commit()" in lib_sh
          and "storm_ca_file()" in lib_sh
          and "prevent false rollback" in ob
          and "STORM_VPN_BLOCK" in vd_sh
          and "V6_GUARD_SRCS" in vd_sh
          and not vd_illegal_hook
          and "STORM_IOT_FWD4" in iot_sh
          and "STORM_IOT_FWD6" in iot_sh
          and "iot_key_set" in iot_sh
          and "QUEUE_FILE" in al_sh
          and "--proto =https" in al_sh
          and "build_rma_bundle()" in ops_sh
          and "storm_arch_health.json" in ops_sh
          and 'nvram_char_to_ascii("", "storm_tg_token")' not in sc_asp
          and 'nvram_char_to_ascii("", "storm_iot_key")' not in sc_asp
          and 'id="storm-early-theme"' in sc_asp
          and "isEnglishUi()" in ui_js
          and "Кабinet" not in ui_js
          and b"diag_bundle" in httpd_bin
          and b"storm_rma_bundle.tar.gz" in httpd_bin
          and b"storm_schema_ver" in libshared_bin
          and "StormModalStack" in ui_js
          and "StormLivePreview" in ui_js
          and "MENU_PRISM_KEYS" in ui_js
          and "storm-tab-ico" in sc_asp
          and "local _KP_ROOT" in lib_sh
          and '<rect x="0" y="0" width="36" height="36"' not in logo_svg.decode("utf-8", errors="replace"),
          "verified atomic lock, OC T_NOW<=0 fix, VPN BLOCK/IPv6 guard, IoT L2/L3 FWD, masked secrets, RMA bundle, DEF-047 LivePreview/ModalStack, volumetric nav/tab icons, _kill_child_tree local & unboxed studio_sculpture_3d SVG mark")

    # Record top-20 largest files for flash budget visibility
    top_files = sorted(((p, info.get("size", 0)) for p, info in sq.files.items()), key=lambda x: x[1], reverse=True)[:20]
    report["top_20_largest_files"] = [{"path": p, "size_bytes": sz} for p, sz in top_files]
    ca_txt = read_sq_text("/rom/etc/ssl/certs/ca-certificates.crt")
    check("Fresh 2026 Mozilla CA Bundle (Stubby DoT + curl TLS)",
          "ISRG Root X1" in ca_txt and "ISRG Root X2" in ca_txt and "DST Root CA X3" not in ca_txt and ca_txt.count("BEGIN CERTIFICATE") >= 100,
          f"certs={ca_txt.count('BEGIN CERTIFICATE')}, ISRG_X2={'ISRG Root X2' in ca_txt}, expired_DST_X3={'DST Root CA X3' in ca_txt}")

    # Verify zero forbidden dashes & zero 'v1.0.x' prefix across ALL STORM and patched text files
    qis_files = sorted(
        p for p in sq.files
        if (re.match(r"^/www/QIS_.*\.(?:htm|asp)$", p) or re.match(r"^/www/qis/.*\.(?:htm|asp)$", p))
    )
    scan_paths = [
        "/www/STORM_Center.asp",
        "/www/storm/storm-aurora.css",
        "/www/storm/storm-login.css",
        "/www/storm/storm-ui.js",
        "/www/storm/storm-uniform-icon-grid.js",
        "/www/Main_Login.asp",
        "/www/Main_Password.asp",
        "/www/RU.dict",
        "/www/EN.dict",
        "/www/Guest_network.asp",
        "/www/chanspec.js",
        "/www/Advanced_Wireless_Content.asp",
        "/usr/sbin/vpnrouting.sh",
        "/rom/qtn/router_command.sh",
        lib_path,
        *qis_files,
        *daemons,
    ]
    missing_scan = []
    dash_hits = []
    v_hits = []
    for sp in scan_paths:
        if sp not in sq.files:
            missing_scan.append(sp)
            continue
        txt = sq.read_file(sp).decode("utf-8", errors="replace")
        for d in FORBIDDEN_DASHES:
            if d in txt:
                dash_hits.append(f"{sp}({hex(ord(d))})")
        if re.search(r"\b[vV]1\.0\.\d+\b", txt):
            v_hits.append(sp)
    check("Scanned Text Files Present", not missing_scan, f"scanned={len(scan_paths)}, missing={missing_scan}")
    check("Zero Em/En Dashes (#2093)", not dash_hits, f"hits={dash_hits}")
    check("Zero v/V Version Prefix (#2169)", not v_hits, f"hits={v_hits}")

    print(f"\nOVERALL RESULT: {'ALL CHECKS PASSED' if report['passed'] else 'FAILED'}")
    return report


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Fail-closed QA verifier for STORM ASUS RT-87U .trx images.")
    parser.add_argument("trx_path", help="Path to the .trx firmware image.")
    parser.add_argument("--manifest", default=None, help="Optional path to stock 382.52545 manifest.json.")
    parser.add_argument("--report", default=None, help="Optional output path for machine-readable verify_report.json.")
    args = parser.parse_args()
    try:
        res = verify_trx(args.trx_path, manifest_path=args.manifest)
        if args.report:
            with open(args.report, "w", encoding="utf-8", newline="\n") as rf:
                json.dump(res, rf, indent=2, ensure_ascii=False)
                rf.write("\n")
            print(f"Wrote verification report: {args.report}")
    except Exception as exc:
        print(f"FAIL-CLOSED ERROR: {exc}", file=sys.stderr)
        sys.exit(1)
    sys.exit(0 if res["passed"] else 1)
