# Third-Party Notices and Regulatory Information

## Upstream Open-Source Projects
- **Asuswrt-Merlin** (`384.13_10`, `RMerl/asuswrt-merlin.ng`): GPLv2. Base router firmware tree compiled inside Docker.
- **Linux Kernel** (`2.6.36.4brcmarm`, Broadcom ARM SDK): GPLv2.
- **Mozilla NSS CA Certificate Bundle** (`assets/ca-certificates.crt`): MPL 2.0.

## Proprietary Binary Drivers (Excluded from Git)
Official ASUS RT-AC87U `3.0.0.4.382.52545` binary blobs (Quantenna 5 GHz firmware, Trend Micro bwdpi rules/modules, and Broadcom/Tuxera filesystem modules) are **not** stored in this Git repository. Developers extract them locally from the official ASUS archive (`FW_RT_AC87U_300438252545.zip`) using `scripts/extract_stock_blobs.py` with fail-closed SHA-256 and CRC32 verification.

## Trademarks
ASUS, RT-AC87U, Broadcom, Quantenna, and Trend Micro are trademarks of their respective owners. STORM ASUS RT-87U is an independent community firmware project and is not affiliated with or endorsed by ASUSTeK Computer Inc.

## RF / DFS Regulatory Notice
The STORM Wi-Fi Unlocker `ALL` profile unlocks 2.4 GHz channels 1-13 and 5 GHz channels 36-165 without DFS/CAC waiting delays. Users are solely responsible for complying with local radio frequency, EIRP power, and DFS radar-avoidance regulations in their jurisdiction (select `US`, `EU`, `RU`, or `stock` CFE mode where required).
