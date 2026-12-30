# Security Policy - STORM ASUS RT-87U

## Supported Versions

Security updates are provided for the latest firmware release published on GitHub Releases and the official **STORM GAMES WORLD** mirror (`https://stormgamesworld.ru`).

| Version | Supported |
| :--- | :---: |
| Latest release (`main`) | Yes |
| Historical releases | No (upgrade to latest) |

## Integrity Verification

Every official firmware release ships with five verified artifacts:

- `STORM_ASUS_RT-87U_*.trx` (ARMv7 firmware image for ASUS RT-AC87U)
- `SHA256SUMS.txt` (SHA-256 digest of the `.trx` image)
- `BUILD_MANIFEST.json` (source commit provenance, design system version, image hash)
- `verify_report.json` (automated binary, ELF, vermagic, UI, and hygiene verification report)
- `blob_integration_report.json` (driver ABI and symbol verification report)

Always verify the SHA-256 checksum before flashing via Administration -> Firmware Upgrade or CFE MiniWeb Recovery.

## Firmware Security Architecture

- **WebUI (`httpd`)**: CSRF Referer validation, `fromapp` 403 block, POST-only control endpoints, `FD_CLOEXEC` socket hygiene, and strict XSS escaping.
- **VPN Director & Kill Switch**: `STORM_VPN_DNS_NAT` leak guard, TCP/UDP 53 and 853 DROP, `STORM_VPN_BLOCK` longest-prefix exemptions, and fail-closed IPv6 Kill Switch pending MAC resolution.
- **Diagnostics & RMA Bundle**: `storm-ops diag-bundle` writes `/tmp/storm_rma_bundle.tar.gz` with mode `0600` after redacting NVRAM secrets, PEM blocks, bot tokens, MAC addresses, `pppoe_username`, `ddns_username`/`ddns_hostname`, and WAN IPv4 addresses.
- **AdBlock & TLS**: locked `0640` DNS query log rotation and fresh 2026 Mozilla CA bundle for Stubby DoT and `curl --proto =https`.

## Reporting a Vulnerability

If you discover a security vulnerability, secret exposure, supply-chain defect, or unsafe firmware behavior in **STORM ASUS RT-87U**:

1. **Do not** disclose the exploit publicly in an open Issue before remediation.
2. Open a private GitHub Security Advisory at `https://github.com/ReiKatari/STORM_ASUS_RT_87U/security/advisories/new`, or contact the maintainers via `https://stormgamesworld.ru`.
3. Include the affected firmware version tag, router configuration context (redacted), reproduction steps, and impact assessment.

All valid security reports are triaged under the STORM TEAM Security Standard (Law 45) with zero secret retention in version control.
