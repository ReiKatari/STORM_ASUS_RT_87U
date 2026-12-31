"""Local offline mock HTTP server rendering STORM_Center.asp for live headless Edge audit-matrix."""
import http.server
import json
import mimetypes
import os
import pathlib
import re
import socketserver
import sys
import urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent.parent
OVERLAY_WWW = ROOT / "overlay" / "www"
ASSETS = ROOT / "assets"

NVRAM_DEFAULTS = {
    "preferred_lang": "RU",
    "firmver": "3.0.0.4",
    "storm_oc_profile": "1200",
    "clkfreq": "1200,800",
    "storm_thermal_guard": "1",
    "storm_thermal_warn": "82",
    "storm_thermal_crit": "88",
    "storm_thermal_emerg": "93",
    "storm_net_tune": "1",
    "storm_dw_guard": "1",
    "storm_dw_flush": "1",
    "storm_dw_probes": "1.1.1.1, 8.8.8.8, 77.88.8.8",
    "wans_dualwan": "wan usb",
    "wans_mode": "lb",
    "wans_lb_ratio": "3:1",
    "wan1_enable": "1",
    "storm_ui_theme": "midnight",
    "storm_ui_accent": "violet",
    "storm_ui_anim": "full",
    "storm_ui_iconpack": "prism_crystal_3d",
    "storm_vpndir_en": "1",
    "storm_vpndir_ks": "1",
    "storm_vpndir_rules": "<Workstation>192.168.1.50>0.0.0.0>OVPN1>1<SmartTV>192.168.1.60>0.0.0.0>WAN>1",
    "storm_adblock_en": "1",
    "storm_adblock_profile": "balanced",
    "storm_adblock_wl": "ya.ru",
    "storm_adblock_bl": "tracker.example.com",
    "storm_adblock_stats": "1",
    "storm_dot_preset": "cloudflare",
    "storm_vpn_wd_en": "1",
    "storm_vpn_wd_host": "1.1.1.1",
    "storm_vpn_wd_max": "3",
    "storm_game_en": "1",
    "storm_game_fqcodel": "0",
    "storm_game_up_mbps": "100",
    "storm_game_devices": "192.168.1.50",
    "storm_opennat_rules": "<PS5>192.168.1.55",
    "storm_led_sched": "1",
    "storm_led_off_hr": "23",
    "storm_led_on_hr": "7",
    "storm_led_manual": "auto",
    "storm_iot_en": "1",
    "storm_iot_ssid": "STORM_IoT_2.4G",
    "storm_iot_bw": "20",
    "storm_wifi_region": "all",
    "storm_wifi_force40": "0",
    "storm_tg_en": "1",
    "storm_tg_chat": "123456789",
    "storm_tg_ev_boot": "1",
    "storm_tg_ev_wan": "1",
    "storm_tg_ev_mac": "0",
    "storm_tg_ev_temp": "1",
    "storm_tg_ev_vpn": "1",
    "storm_wol_hosts": "GamingPC>AA:BB:CC:DD:EE:01<HomeNAS>AA:BB:CC:DD:EE:02",
    "storm_reboot_en": "1",
    "storm_reboot_days": "0",
    "storm_reboot_hour": "4",
    "storm_reboot_min": "30",
    "storm_reboot_idle": "150",
}

MOCK_API_DATA = {
    "version": "1.0.40",
    "qtn_temp": 63,
    "telemetry": {
        "cpu_temp": 68, "wifi24_temp": 56, "wifi5_temp": 63,
        "peak_cpu": 74, "peak_24": 60, "peak_5": 68,
        "warn_temp": 82, "crit_temp": 88, "w24_warn": 90, "w24_crit": 96,
        "guard_state": "NORMAL", "tx_scale": 100, "clkfreq": "1200,800",
        "actual_mhz": 1200, "bogomips": 2394, "cpu_load": 18,
        "mem_total_kb": 262144, "mem_used_kb": 118784,
        "nvram_used_bytes": 46080, "nvram_free_bytes": 19456,
        "ctf_disable": "0", "ctf_fa_mode": "2", "uptime_sec": 184200,
    },
    "history": [
        {"c": 64, "w2": 53, "w5": 60, "l": 14},
        {"c": 66, "w2": 54, "w5": 61, "l": 16},
        {"c": 67, "w2": 55, "w5": 62, "l": 20},
        {"c": 68, "w2": 56, "w5": 63, "l": 18},
    ],
    "dualwan": {
        "dualwan_enabled": 1, "wans_mode": "lb", "lb_ratio": "3:1",
        "wan0": {"type": "wan", "ifname": "eth0", "ip": "198.51.100.10", "online": 1, "rtt_ms": 9, "loss_pct": 0, "rx_kbps": 12400, "tx_kbps": 3200},
        "wan1": {"type": "usb", "ifname": "usb0", "ip": "203.0.113.24", "online": 1, "rtt_ms": 28, "loss_pct": 0, "rx_kbps": 1800, "tx_kbps": 450},
    },
    "vpndir": {
        "enabled": True, "active_rules": 2,
        "tunnels": [
            {"iface": "OVPN1", "up": True, "ip": "10.8.0.2"},
            {"iface": "OVPN2", "up": False, "ip": ""},
        ],
    },
    "vpn_wd": {
        "enabled": True, "last_check": "29.12.2026 12:30", "recoveries": 0, "last_recovery": "--",
        "tunnels": [{"unit": 1, "iface": "OVPN1", "status": "ok", "fails": 0}],
    },
    "adblock": {
        "enabled": True, "updating": False, "domains": 54210, "wl_count": 1, "bl_count": 1,
        "stats_enabled": True, "blocked_hits": 1482, "last_update": "29.12.2026 04:30", "dot_active": True,
        "top_blocked": [
            {"domain": "doubleclick.net", "hits": 421},
            {"domain": "an.yandex.ru", "hits": 318},
            {"domain": "telemetry.microsoft.com", "hits": 205},
        ],
    },
    "speedtest": {
        "running": False, "download_mbps": 482.5, "upload_mbps": 310.4, "ping_ms": 8.4, "jitter_ms": 1.2,
        "message": "ГОТОВ", "ts": "29.12.2026 11:00",
        "history": [
            {"dl": 455.2, "ul": 298.1}, {"dl": 470.8, "ul": 304.6}, {"dl": 482.5, "ul": 310.4},
        ],
    },
    "game": {"enabled": True, "fq_codel": False, "qdisc": "pfifo_fast"},
    "iot_led": {"led_off": False, "iot_active": True, "iot_ssid": "STORM_IoT_2.4G", "iot_key_set": True},
    "clients": [
        {"name": "Workstation-PC", "mac": "AA:BB:CC:DD:EE:01", "ip": "192.168.1.50", "band": "LAN", "online": True, "paused": False, "blocked": False},
        {"name": "PlayStation-5", "mac": "AA:BB:CC:DD:EE:05", "ip": "192.168.1.55", "band": "5 ГГц", "online": True, "paused": False, "blocked": False},
    ],
    "diag": {"running": False, "host": "1.1.1.1", "ping_avg": 8.6, "loss_pct": 0, "mtu": 1500, "dns_ok": True, "wan0_ok": True, "wan1_ok": True, "ts": "29.12.2026 12:15", "log": "OK 1.1.1.1 avg=8.6ms loss=0% MTU=1500"},
    "alerts": {"enabled": True, "token_set": True, "last_event": "boot", "last_ts": "27.12.2026 09:00", "last_ok": True, "queued": 0},
    "ops": {"reboot_enabled": True, "reboot_time": "04:30", "last_reboot_check": "29.12.2026 04:30", "last_reboot_status": "Ожидание", "last_wol_ts": "--", "rma_bundle_ready": False},
}

MOCK_STATE_JS = r"""
function show_menu() {
  var mm = document.getElementById("mainMenu");
  if (!mm || mm.querySelector(".menu")) return;
  var items = [
    { id: "menu_StormCenter", label: "Центр STORM", href: "/STORM_Center.asp", active: true },
    { id: "menu_Index", label: "Карта сети", href: "/STORM_Center.asp#overview" },
    { id: "menu_GuestNetwork", label: "Гостевая сеть", href: "/STORM_Center.asp#iot_led" },
    { id: "menu_TrafficAnalyzer", label: "Анализатор трафика", href: "/STORM_Center.asp#diagnostics" },
    { id: "menu_QoS", label: "Игровой приоритет", href: "/STORM_Center.asp#game_speed" },
    { id: "menu_Wireless", label: "Беспроводная сеть", href: "/STORM_Center.asp#overview" },
    { id: "menu_WAN", label: "Двойной WAN", href: "/STORM_Center.asp#overview" },
    { id: "menu_VPN", label: "VPN Director", href: "/STORM_Center.asp#vpn_adblock" },
    { id: "menu_Administration", label: "Система и RMA", href: "/STORM_Center.asp#diagnostics" }
  ];
  var html = "";
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    html += '<div id="' + it.id + '" class="' + (it.active ? 'menu menuClicked' : 'menu') + '" onclick="window.location.href=\'' + it.href + '\'">' +
      '<span class="menu_Icon ' + it.id + '"></span>' +
      '<span class="menu_Desc">' + it.label + '</span>' +
    '</div>';
  }
  mm.innerHTML = html;
}
function showLoading() {}
function unload_body() {}
function reboot() {}
function logout() {}
(function(){
  if (!window.STORM_UI && !document.getElementById("storm-ui-script")) {
    var s = document.createElement("script");
    s.id = "storm-ui-script";
    s.type = "text/javascript";
    s.src = "/storm/storm-ui.js?v=1.0.40";
    (document.head || document.documentElement).appendChild(s);
  }
})();
"""


def render_center_asp():
    raw = (OVERLAY_WWW / "STORM_Center.asp").read_text(encoding="utf-8")
    def repl(m):
        key = m.group(1)
        val = NVRAM_DEFAULTS.get(key, "")
        return urllib.parse.quote(val, safe="")
    out = re.sub(r'<% nvram_char_to_ascii\("",\s*"([^"]+)"\); %>', repl, raw)
    out = re.sub(r'<%[^%]*%>', "", out)
    return out.encode("utf-8")


class Handler(http.server.BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def _send(self, code, ctype, data):
        if isinstance(data, str):
            data = data.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        ln = int(self.headers.get("Content-Length", "0") or "0")
        if ln > 0:
            self.rfile.read(ln)
        self._send(200, "application/json; charset=utf-8", json.dumps({"ok": True}))

    def do_GET(self):
        path = urllib.parse.urlsplit(self.path).path
        if path in ("/", "/STORM_Center.asp"):
            self._send(200, "text/html; charset=utf-8", render_center_asp())
            return
        if path in ("/storm_api.asp", "/storm_status.asp", "/ajax_storm_telemetry.asp"):
            self._send(200, "application/json; charset=utf-8", json.dumps(MOCK_API_DATA, ensure_ascii=False))
            return
        if path == "/index_style.css":
            fonts = (ASSETS / "fonts" / "storm-fonts.css").read_text(encoding="utf-8")
            aurora = (OVERLAY_WWW / "storm" / "storm-aurora.css").read_text(encoding="utf-8")
            self._send(200, "text/css; charset=utf-8", fonts + "\n" + aurora)
            return
        if path == "/form_style.css":
            self._send(200, "text/css; charset=utf-8", "/* mock form_style */\n")
            return
        if path == "/state.js":
            self._send(200, "text/javascript; charset=utf-8", MOCK_STATE_JS)
            return
        if path in ("/general.js", "/popup.js", "/help.js", "/js/jquery.js"):
            self._send(200, "text/javascript; charset=utf-8", "/* stub */\n")
            return
        if path == "/images/favicon.png":
            self._send(200, "image/png", (ASSETS / "favicon.png").read_bytes())
            return
        if path == "/favicon.ico":
            self._send(200, "image/x-icon", (ASSETS / "favicon.ico").read_bytes())
            return
        if path == "/storm/icon_64.png":
            self._send(200, "image/png", (ASSETS / "storm_rt87u_icon_64.png").read_bytes())
            return
        if path == "/storm/icon_180.png":
            self._send(200, "image/png", (ASSETS / "storm_rt87u_icon_180.png").read_bytes())
            return
        if path == "/storm/storm_logo.svg":
            self._send(200, "image/svg+xml", (ASSETS / "storm_logo.svg").read_bytes())
            return
        if path.startswith("/storm/fonts/"):
            fp = ASSETS / "fonts" / os.path.basename(path)
            if fp.is_file():
                ct = "font/woff2" if fp.suffix == ".woff2" else "text/css; charset=utf-8"
                self._send(200, ct, fp.read_bytes())
                return
        if path.startswith("/storm/"):
            fp = OVERLAY_WWW / "storm" / os.path.basename(path)
            if fp.is_file():
                ct = mimetypes.guess_type(str(fp))[0] or "application/octet-stream"
                self._send(200, ct, fp.read_bytes())
                return
        self._send(404, "text/plain", "not found")


class ReusableTCPServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 18787
    with ReusableTCPServer(("127.0.0.1", port), Handler) as httpd:
        print(f"MOCK_ROUTER_READY http://127.0.0.1:{port}/STORM_Center.asp", flush=True)
        httpd.serve_forever()
