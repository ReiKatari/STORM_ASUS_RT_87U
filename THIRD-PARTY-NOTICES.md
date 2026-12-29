# Third-Party Notices and Regulatory Information

## Upstream Open-Source Software
- **Asuswrt-Merlin** (`384.13_10`, `RMerl/asuswrt-merlin.ng`): GNU GPLv2. Base router firmware source tree compiled inside Docker.
- **Linux Kernel** (`2.6.36.4brcmarm`, Broadcom ARM SDK): GNU GPLv2.
- **BusyBox** (`1.25.1`): GNU GPLv2.
- **uClibc** (`0.9.32.x`, Broadcom ARM SDK): GNU LGPLv2.1.
- **Entware** (optional user-installed USB package repository): individual open-source licenses per package.
- **OpenSSL**: OpenSSL / SSLeay License.
- **Dropbear SSH**: MIT License.
- **dnsmasq**: GNU GPLv2 / GPLv3.
- **Stubby (DNS-over-TLS)**: BSD 3-Clause License.
- **OpenVPN**: GNU GPLv2.
- **curl / libcurl**: curl License (MIT-style).
- **iptables / ip6tables / ebtables**: GNU GPLv2.
- **jQuery & jQuery UI**: MIT License.
- **Mozilla NSS CA Certificate Bundle** (`assets/ca-certificates.crt`): MPL 2.0.

## AdBlock Upstream Filter Lists (Fetched at Runtime by User)
- **AdAway Default Blocklist** (`https://adaway.org/hosts.txt`): Creative Commons Attribution 3.0 Unported (`CC BY 3.0`).
- **StevenBlack Unified Hosts** (`https://raw.githubusercontent.com/StevenBlack/hosts/master/hosts`): MIT License.

## Proprietary Binary Drivers (Excluded from Git)
Official ASUS RT-AC87U `3.0.0.4.382.52545` binary blobs (Quantenna 5 GHz firmware, Trend Micro bwdpi rules/modules, and Broadcom/Tuxera filesystem modules) are **not** stored in this Git repository. Developers extract them locally from the official ASUS archive (`FW_RT_AC87U_300438252545.zip`) using `scripts/extract_stock_blobs.py` with fail-closed SHA-256 and CRC32 verification.

## Trademarks
ASUS, RT-AC87U, Broadcom, Quantenna, Trend Micro, Cloudflare, AdGuard, Quad9, Google, NextDNS, and Steam are trademarks of their respective owners. STORM ASUS RT-87U is an independent community firmware project and is not affiliated with or endorsed by ASUSTeK Computer Inc.

## RF / DFS Regulatory Notice
The STORM Wi-Fi Unlocker `ALL` profile unlocks 2.4 GHz channels 1-13 and 5 GHz channels 36-165 without DFS/CAC waiting delays. Users are solely responsible for complying with local radio frequency, EIRP power, and DFS radar-avoidance regulations in their jurisdiction (select `US`, `EU`, `RU`, or `stock` CFE mode where required).

## Typography Assets
Local Century Gothic WOFF2 font files (`assets/fonts/century-gothic-*.woff2`) are bundled strictly for offline router WebUI rendering with full Cyrillic and Latin coverage; system fallback fonts are defined in CSS for all environments.
