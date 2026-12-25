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

echo "=== [1/4] Linking Broadcom ARMv7 Toolchain ==="
mkdir -p /opt
ln -sfn "${TC_BASE}" /opt/brcm-arm
ln -sfn "${TC_BASE}" "${PLATFORM_DIR}/toolchains"
ln -sfn "${TC_BASE}" "${SRC_ROOT}/release/src-rt/toolchains"
which arm-brcm-linux-uclibcgnueabi-gcc
arm-brcm-linux-uclibcgnueabi-gcc --version | head -n 1

if [ "${CLEAN_UPSTREAM}" = "full" ]; then
    echo "=== [1.5/4] Full Clean Reset of Upstream Tree (${SRC_ROOT}) ==="
    git -C "${SRC_ROOT}" checkout -- .
    git -C "${SRC_ROOT}" clean -fdx
elif [ "${CLEAN_UPSTREAM}" = "1" ] || [ "${CLEAN_UPSTREAM}" = "patches" ]; then
    echo "=== [1.5/4] Resetting Patched Upstream Source Paths (${SRC_ROOT}) ==="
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

echo "=== [2/4] Applying Idempotent STORM Patches (${STORM_VER}) ==="
python3 /scripts/apply_storm_patches.py

echo "=== [3/4] Compiling STORM ASUS RT-87U ${STORM_VER} (Merlin 384.13_10 + 382.52545 Blobs + ASUS 388/3006 Pack + Wi-Fi Unlocker) ==="
cd "${PLATFORM_DIR}"
# Remove any stale TRX images before compiling so export can never pick up an old artifact
rm -f "${PLATFORM_DIR}"/image/RT-AC87U_*.trx
nice -n 10 make rt-ac87u

echo "=== [4/4] Exporting Verified TRX Artifact ==="
mkdir -p /out
rm -f /out/STORM_ASUS_RT-87U_1.0.*.trx
TRX_SRC="$(ls -t "${PLATFORM_DIR}"/image/RT-AC87U_*.trx 2>/dev/null | head -n 1 || true)"
if [ -z "${TRX_SRC}" ] || [ ! -f "${TRX_SRC}" ]; then
    echo "ERROR: Built TRX image not found in ${PLATFORM_DIR}/image/"
    ls -la "${PLATFORM_DIR}/image/" || true
    exit 1
fi
cp -f "${TRX_SRC}" "/out/STORM_ASUS_RT-87U_${STORM_VER}.trx"
(cd /out && sha256sum "STORM_ASUS_RT-87U_${STORM_VER}.trx" > "SHA256SUMS.txt")
ls -lh "/out/STORM_ASUS_RT-87U_${STORM_VER}.trx"
cat "/out/SHA256SUMS.txt"
echo "=== BUILD COMPLETE ==="
