# Privacy Policy - STORM ASUS RT-87U

## Local-First Router Firmware and Zero Telemetry

**STORM ASUS RT-87U** is designed as a local-first custom firmware for the ASUS RT-AC87U router within the STORM ecosystem:

- **No telemetry or analytics**: the firmware does not collect, track, profile, or transmit usage analytics, connected client lists, browsing history, device fingerprints, crash dumps, or personal data to STORM or third-party telemetry servers.
- **No hidden background network traffic**: external network requests occur strictly for explicit router features enabled by the administrator (for example: HTTPS AdBlock list updates, user-configured Telegram Alerts using the owner's own bot token, manual Speedtest benchmarks, or Dual WAN reachability probes).
- **Local router storage**: configuration settings remain strictly in the router's local NVRAM; live telemetry, DNS block statistics, and temporary status JSON snapshots stay in volatile RAM (`/tmp/`) to protect NAND flash longevity.
- **Credential and secret protection**: Wi-Fi keys, VPN certificates, PPPoE/DDNS credentials, and optional Telegram tokens stay locally on the router. The sanitized RMA diagnostic bundle (`storm-ops diag-bundle`, mode `0600`) strips PEM private keys, tokens, passwords, usernames, hostnames, MAC addresses, and WAN IPv4 addresses before export. Nothing sensitive is ever committed to source control.
- **Browser UI storage**: the STORM MONOLITH WebUI stores only non-sensitive appearance preferences (active theme, accent, navigation structure, icon pack, layout view, font, UI scale, and sidebar width) in browser `localStorage`.

## Contact

Privacy questions or requests regarding **STORM ASUS RT-87U** can be submitted via `https://github.com/ReiKatari/STORM_ASUS_RT_87U/issues` or `https://stormgamesworld.ru`.
