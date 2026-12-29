#!/bin/bash
set -euo pipefail

# STORM ASUS RT-87U - Low-CPU ARMv7 Source Build Script (Docker Ubuntu 18.04)
# Runs inside Docker with --cpus=4 (<=25% host CPU) and nice -n 10

STORM_VER="$(python3 - <<'PY'
import re
with open("/scripts/apply_storm_patches.py", "r", encoding="utf-8") as fh:
    m = re.search(r'STORM_VER\s*=\s*"([^"]+)"', fh.read())
print(m.group(1) if m else "")
PY
)"
if [ -z "${STORM_VER}" ]; then
    echo "ERROR: Could not read STORM_VER from /scripts/apply_storm_patches.py"
    exit 1
fi
case "${STORM_VER}" in
    [vV]*)
        echo "ERROR: STORM_VER must not have a v/V prefix: ${STORM_VER}"
        exit 1
        ;;
esac

export SRC_ROOT="/work/asuswrt-merlin.ng"
export PLATFORM_DIR="${SRC_ROOT}/release/src-rt-6.x.4708"
export TC_BASE="/work/am-toolchains/brcm-arm-sdk"
export TC_ARM="${TC_BASE}/hndtools-arm-linux-2.6.36-uclibc-4.5.3"
# Append Broadcom toolchain AFTER system bin so modern host autotools remain default
export PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:${TC_ARM}/bin"
export LD_LIBRARY_PATH="${TC_ARM}/lib:${LD_LIBRARY_PATH:-}"
export KBUILD_BUILD_USER="storm"
export KBUILD_BUILD_HOST="rt87u"
export SOURCE_DATE_EPOCH="${SOURCE_DATE_EPOCH:-$(git -C "${SRC_ROOT}" log -1 --format=%ct 2>/dev/null || date +%s)}"
export STORM_GIT_COMMIT="${STORM_GIT_COMMIT:-unknown}"

# Optional clean upstream source reset: --clean-upstream (patched paths) or --clean-upstream=full
CLEAN_UPSTREAM="${CLEAN_UPSTREAM:-0}"
for arg in "$@"; do
    case "$arg" in
        --clean-upstream|--clean-upstream=patches)
            CLEAN_UPSTREAM="1"
            ;;
        --clean-upstream=full)
            CLEAN_UPSTREAM="full"
            ;;
        --help|-h)
            echo "Usage: $0 [--clean-upstream|--clean-upstream=full]"
            exit 0
            ;;
        *)
            echo "ERROR: Unknown argument: ${arg}" >&2
            exit 1
            ;;
    esac
done

echo "=== [0/5] Preflight Environment & Volume Checks ==="
for req_dir in "${SRC_ROOT}" "${TC_ARM}/bin" "/scripts" "/overlay" "/assets" "/stock_blobs"; do
    if [ ! -d "${req_dir}" ]; then
        echo "ERROR: Required build directory missing: ${req_dir}" >&2
        exit 1
    fi
done
if [ ! -f "/stock_blobs/manifest.json" ]; then
    echo "ERROR: Missing /stock_blobs/manifest.json - run extract_stock_blobs.py first" >&2
    exit 1
fi

echo "=== [1/5] Linking Broadcom ARMv7 Toolchain ==="
mkdir -p /opt
ln -sfn "${TC_BASE}" /opt/brcm-arm
ln -sfn "${TC_BASE}" "${PLATFORM_DIR}/toolchains"
ln -sfn "${TC_BASE}" "${SRC_ROOT}/release/src-rt/toolchains"
which arm-brcm-linux-uclibcgnueabi-gcc
arm-brcm-linux-uclibcgnueabi-gcc --version | head -n 1

if [ "${CLEAN_UPSTREAM}" = "full" ]; then
    echo "=== [1.5/5] Full Clean Reset of Upstream Tree (${SRC_ROOT}) ==="
    git -C "${SRC_ROOT}" checkout -- .
    git -C "${SRC_ROOT}" clean -fdx
elif [ "${CLEAN_UPSTREAM}" = "1" ] || [ "${CLEAN_UPSTREAM}" = "patches" ]; then
    echo "=== [1.5/5] Resetting Patched Upstream Source Paths (${SRC_ROOT}) ==="
    rm -f "${PLATFORM_DIR}/include/d11.h"
    git -C "${SRC_ROOT}" checkout -- \
        release/src/router/Makefile \
        release/src/router/infosvr/Makefile \
        release/src/router/shared/defaults.c \
        release/src/router/shared/sysdeps/qtn/web-qtn.c \
        release/src/router/rc/services.c \
        release/src/router/rc/firewall.c \
        release/src/router/rc/init.c \
        release/src/router/rc/lan.c \
        release/src/router/rc/wanduck.c \
        release/src/router/rc/watchdog.c \
        release/src/router/rc/qtn_monitor.c \
        release/src/router/rc/sysdeps/init-broadcom.c \
        release/src/router/rc/sysdeps/qtn/qtn.c \
        release/src/router/others/vpnrouting.sh \
        release/src/router/qtnimage/router_command.sh \
        release/src/router/httpd/httpd.c \
        release/src/router/httpd/web.c \
        release/src/router/httpd/sysdeps/web-broadcom.c \
        release/src/router/www
fi

echo "=== [2/5] Applying Idempotent STORM Patches (${STORM_VER}) ==="
python3 /scripts/apply_storm_patches.py

echo "=== [3/5] Compiling STORM ASUS RT-87U ${STORM_VER} (Merlin 384.13_10 + 382.52545 Blobs + ASUS 388/3006 Pack + Wi-Fi Unlocker) ==="
cd "${PLATFORM_DIR}"
# Remove any stale TRX images before compiling so export can never pick up an old artifact
rm -f "${PLATFORM_DIR}"/image/RT-AC87U_*.trx
nice -n 10 make rt-ac87u

echo "=== [4/5] Exporting TRX Artifact ==="
mkdir -p /out
rm -f /out/STORM_ASUS_RT-87U_*.trx
TRX_SRC="$(ls -t "${PLATFORM_DIR}"/image/RT-AC87U_*.trx 2>/dev/null | head -n 1 || true)"
if [ -z "${TRX_SRC}" ] || [ ! -f "${TRX_SRC}" ]; then
    echo "ERROR: Built TRX image not found in ${PLATFORM_DIR}/image/"
    ls -la "${PLATFORM_DIR}/image/" || true
    exit 1
fi
TRX_OUT="/out/STORM_ASUS_RT-87U_${STORM_VER}.trx"
cp -f "${TRX_SRC}" "${TRX_OUT}"
(cd /out && sha256sum "STORM_ASUS_RT-87U_${STORM_VER}.trx" > "SHA256SUMS.txt")
ls -lh "${TRX_OUT}"
cat "/out/SHA256SUMS.txt"

echo "=== [5/5] Fail-Closed TRX Verification & Build Manifest ==="
python3 /scripts/verify_firmware.py "${TRX_OUT}" --manifest /stock_blobs/manifest.json --report /out/verify_report.json
UPSTREAM_SHA="$(git -C "${SRC_ROOT}" rev-parse HEAD 2>/dev/null || echo unknown)"
python3 - "${STORM_VER}" "${UPSTREAM_SHA}" "${TRX_OUT}" "${SOURCE_DATE_EPOCH}" "${STORM_GIT_COMMIT}" <<'PY'
import hashlib, json, os, sys
ver, up_sha, trx_path, sde, storm_sha = sys.argv[1:6]
with open(trx_path, "rb") as f:
    trx_bytes = f.read()
with open("/stock_blobs/manifest.json", "rb") as f:
    mf_sha = hashlib.sha256(f.read()).hexdigest()
vr_sha = ""
if os.path.exists("/out/verify_report.json"):
    with open("/out/verify_report.json", "rb") as vf:
        vr_sha = hashlib.sha256(vf.read()).hexdigest()
manifest = {
    "version": ver,
    "design_system": "STORM HYPERION 2026",
    "design_system_version": "3.0.0",
    "storm_git_commit": storm_sha,
    "upstream_merlin_commit": up_sha,
    "source_date_epoch": int(sde) if sde.isdigit() else 0,
    "trx_filename": os.path.basename(trx_path),
    "trx_size_bytes": len(trx_bytes),
    "trx_sha256": hashlib.sha256(trx_bytes).hexdigest(),
    "stock_blob_manifest_sha256": mf_sha,
    "verify_report_sha256": vr_sha,
}
with open("/out/BUILD_MANIFEST.json", "w", encoding="utf-8", newline="\n") as out:
    json.dump(manifest, out, indent=2)
    out.write("\n")
print("Wrote /out/BUILD_MANIFEST.json")
PY
echo "=== BUILD COMPLETE ==="
