"""Automated unit tests for STORM ASUS RT-87U scripts, CSS, JS, and brand invariants."""
import os
import re
import subprocess
import unittest

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FORBIDDEN_DASHES = ("\u2014", "\u2013", "\u2012", "\u2015")


def read_utf8(path):
    with open(path, "r", encoding="utf-8", errors="replace") as f:
        return f.read()


def read_current_storm_ver():
    ap_txt = read_utf8(os.path.join(PROJECT_ROOT, "scripts/apply_storm_patches.py"))
    m = re.search(r'^STORM_VER\s*=\s*"([^"]+)"', ap_txt, re.M)
    if not m:
        raise RuntimeError("STORM_VER not found in apply_storm_patches.py")
    ver = m.group(1).strip()
    assert re.fullmatch(r"\d+\.\d+\.\d+", ver), f"Invalid STORM_VER: {ver!r}"
    return ver


EXPECTED_VER = read_current_storm_ver()


class TestStormAssetsAndLogic(unittest.TestCase):
    def test_zero_forbidden_dashes(self):
        hits = []
        for sub in ("overlay", "scripts", "docker"):
            for dp, dirs, fs in os.walk(os.path.join(PROJECT_ROOT, sub)):
                dirs[:] = [d for d in dirs if d != "__pycache__"]
                for fn in fs:
                    if fn.endswith((".png", ".ico", ".jpg", ".woff2", ".pyc")):
                        continue
                    p = os.path.join(dp, fn)
                    txt = read_utf8(p)
                    for ch in FORBIDDEN_DASHES:
                        if ch in txt:
                            hits.append((p, hex(ord(ch))))
        readme = read_utf8(os.path.join(PROJECT_ROOT, "README.md"))
        for ch in FORBIDDEN_DASHES:
            if ch in readme:
                hits.append(("README.md", hex(ord(ch))))
        self.assertEqual(hits, [], f"Forbidden dashes found: {hits}")

    def test_zero_v_version_prefix(self):
        hits = []
        scan_files = [
            os.path.join(PROJECT_ROOT, "README.md"),
            os.path.join(PROJECT_ROOT, "THIRD-PARTY-NOTICES.md"),
        ]
        for sub in ("overlay", "scripts", "docker"):
            for dp, dirs, fs in os.walk(os.path.join(PROJECT_ROOT, sub)):
                dirs[:] = [d for d in dirs if d != "__pycache__"]
                for fn in fs:
                    if fn in ("test_storm_logic.py",) or fn.endswith((".png", ".ico", ".jpg", ".webp", ".woff2", ".pyc")):
                        continue
                    scan_files.append(os.path.join(dp, fn))
        for p in scan_files:
            if not os.path.isfile(p):
                continue
            body = read_utf8(p)
            if re.search(r"\b[vV]1\.0\.\d+\b", body):
                hits.append(os.path.relpath(p, PROJECT_ROOT))
        self.assertEqual(hits, [], f"Forbidden v1.0.x prefix in: {hits}")

    def test_readme_has_no_version_number(self):
        readme = read_utf8(os.path.join(PROJECT_ROOT, "README.md"))
        self.assertIsNone(re.search(r"\b1\.0\.\d+\b", readme), "Version number must not appear in README.md")

    def test_ram_clock_strictly_locked_800(self):
        oc_apply = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-oc-apply"))
        self.assertIn('TARGET_CLK="${CPU_MHZ},800"', oc_apply)
        self.assertNotIn(",1000", oc_apply)
        self.assertNotIn(",900", oc_apply)

    def test_css_balanced_braces(self):
        for rel in ("overlay/www/storm/storm-aurora.css", "overlay/www/storm/storm-login.css", "assets/fonts/storm-fonts.css"):
            txt = read_utf8(os.path.join(PROJECT_ROOT, rel))
            self.assertEqual(txt.count("{"), txt.count("}"), f"Unbalanced braces in {rel}")

    def test_all_13_themes_and_13_accents_defined(self):
        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        themes = re.findall(r'html\[data-storm-theme="([a-z0-9_]+)"\]', css)
        accents = re.findall(r'html\[data-storm-accent="([a-z]+)"\]', css)
        self.assertEqual(len(set(themes)), 13, f"Expected 13 HYPERION 2026 themes, got {set(themes)}")
        self.assertEqual(len(set(accents)), 13, f"Expected 13 accents, got {set(accents)}")

    def test_menu_icons_are_unique(self):
        js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))
        m = re.search(r"var MENU_PRISM_KEYS = \{(.*?)\};", js, re.S)
        self.assertIsNotNone(m, "MENU_PRISM_KEYS missing from storm-ui.js")
        vals = re.findall(r':\s*"([^"]+)"', m.group(1))
        self.assertGreaterEqual(len(vals), 19)
        self.assertEqual(len(vals), len(set(vals)), "Duplicate MENU_PRISM_KEYS icon mappings found!")

    def test_brand_assets_exist_and_valid(self):
        for fn in (
            "icon.png",
            "storm_rt87u_icon_512.png",
            "storm_rt87u_icon_180.png",
            "storm_rt87u_icon_64.png",
            "storm_rt87u_icon.ico",
            "favicon.png",
            "favicon.ico",
            "storm_logo.svg",
            "fonts/century-gothic-regular.woff2",
            "fonts/century-gothic-bold.woff2",
        ):
            p = os.path.join(PROJECT_ROOT, "assets", fn)
            self.assertTrue(os.path.exists(p) and os.path.getsize(p) > 200, f"Missing/empty asset: {fn}")
        with open(os.path.join(PROJECT_ROOT, "assets", "storm_logo.svg"), "rb") as fh:
            svg_raw = fh.read()
        self.assertNotIn(b"\r", svg_raw, "CR byte in storm_logo.svg")
        svg_txt = svg_raw.decode("utf-8")
        self.assertIn("var(--ico-cyan", svg_txt)
        self.assertIn("var(--ico-violet", svg_txt)
        self.assertIn("var(--ico-violet", svg_txt)
        self.assertNotIn('<rect x="0" y="0" width="36" height="36"', svg_txt)
        self.assertNotIn("<linearGradient", svg_txt)
        self.assertNotIn("#F59E0B", svg_txt)
        import struct as _st
        with open(os.path.join(PROJECT_ROOT, "assets", "icon.png"), "rb") as _pf:
            _phdr = _pf.read(29)
        self.assertEqual(_phdr[:8], b"\x89PNG\r\n\x1a\n")
        _pw, _ph, _pbd, _pct = _st.unpack(">IIBB", _phdr[16:26])
        self.assertEqual((_pw, _ph, _pct), (1024, 1024, 6), "icon.png must be 1024x1024 RGBA PNG")
        from PIL import Image
        for png_name in ("icon.png", "storm_rt87u_icon_180.png", "favicon.png", "favicon_32.png"):
            with Image.open(os.path.join(PROJECT_ROOT, "assets", png_name)) as im:
                im = im.convert("RGBA")
                w, h = im.size
                self.assertEqual(im.getpixel((0, 0)), (0, 0, 0, 0), f"{png_name} top-left must be clean transparent")
                self.assertEqual(im.getpixel((w - 1, h - 1)), (0, 0, 0, 0), f"{png_name} bottom-right must be clean transparent")

    def test_network_map_tab_and_serif_fixes(self):
        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        self.assertIn(".tab_NW span", css)
        self.assertIn("background: transparent !important;", css)
        self.assertIn(".statusTitle *", css)

    def test_all_11_storm_daemons_posix_clean(self):
        sbin = os.path.join(PROJECT_ROOT, "overlay/usr/sbin")
        expected = [
            "storm-oc-boot", "storm-oc-apply", "storm-thermal-guard",
            "storm-dualwan-guard", "storm-net-tune", "storm-vpn-director",
            "storm-adblock", "storm-speedtest", "storm-game-boost",
            "storm-iot-led", "storm-net-tools",
        ]
        for name in expected:
            p = os.path.join(sbin, name)
            self.assertTrue(os.path.exists(p), f"Missing daemon {name}")
            txt = read_utf8(p)
            self.assertTrue(txt.startswith("#!/bin/sh\n"), f"{name} must start with #!/bin/sh")
            self.assertNotIn("ARGIND", txt, f"{name} uses non-BusyBox awk ARGIND")

    def test_2026_ca_bundle_and_ui_alignment_fixes(self):
        ca = read_utf8(os.path.join(PROJECT_ROOT, "assets/ca-certificates.crt"))
        self.assertIn("ISRG Root X1", ca)
        self.assertIn("ISRG Root X2", ca)
        self.assertNotIn("DST Root CA X3", ca)
        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        self.assertIn("td.NM_radius_left", css)
        self.assertIn("border-right: 0 none transparent !important;", css)
        self.assertIn("-webkit-inner-spin-button", css)
        asp = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/STORM_Center.asp"))
        self.assertIn("1.1.1.1, 8.8.8.8, 77.88.8.8", asp)
        ab = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-adblock"))
        self.assertIn("restart_updateresolv", ab)
        self.assertIn('--cacert "$CA_PATH"', ab); self.assertIn("storm_ca_file", ab)

    def test_rtac87u_hardware_parsers_and_persistence(self):
        tg = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-thermal-guard"))
        ob = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-oc-boot"))
        vd = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-vpn-director"))
        gb = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-game-boost"))
        il = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-iot-led"))
        nt = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-net-tools"))
        self.assertIn("match($0, /[0-9]+(\\.[0-9]+)?/)", tg)
        self.assertIn("match($0, /[0-9]+(\\.[0-9]+)?/)", ob)
        self.assertIn("temperature_rfic_internal", tg)
        self.assertIn("MASQUERADE", vd)
        self.assertIn("STORM_OPENNAT", gb)
        self.assertIn("restart_firewall", il)
        self.assertIn("htb default 10", il)
        self.assertIn("get_count_assoc", nt)
        self.assertIn("get_station_mac_addr", nt)

    def test_v11_storm_limits_ui_and_qtn5_fix(self):
        # 1. Atmospheric WebP backdrops exist and are valid RIFF/WEBP
        for fn in ["storm-bg-dark.webp", "storm-bg-day.webp"]:
            fp = os.path.join(PROJECT_ROOT, "overlay/www/storm", fn)
            self.assertTrue(os.path.exists(fp), f"Missing {fn}")
            with open(fp, "rb") as fh:
                hdr = fh.read(16)
            self.assertEqual(hdr[:4], b"RIFF")
            self.assertEqual(hdr[8:12], b"WEBP")

        # 2. STORM LIMITS 2.0 QIS, DAY theme contrast lock, controls & switches
        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        for token in [
            "STORM LIMITS 2.0",
            "22px 22px",
            "--st-specular-rim:",
            "--storm-accent-rgb",
            "body.storm-in-iframe",
            ".storm-qis-login-preview",
            ".storm-qis-net-card",
            "#scorebarBorder[data-storm-strength=",
            'html[data-storm-theme="day"] .QISmain [style*="color"]',
        ]:
            self.assertIn(token, css, f"Missing CSS token {token}")

        # 3. storm-ui.js QIS, Password, Iframe sync & QTN fallback
        js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))
        for token in [
            "syncChildIframesTheme",
            "injectFloatingThemeBtn",
            "enhancePasswordPage",
            "enhanceQisUi",
            "data.qtn_temp",
        ]:
            self.assertIn(token, js, f"Missing JS token {token}")

        # 4. Quantenna 5 GHz TCP RPC / QTN_RPC_SERVER / C fallback
        tg = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-thermal-guard"))
        nt = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-net-tools"))
        ap = read_utf8(os.path.join(PROJECT_ROOT, "scripts/apply_storm_patches.py"))
        self.assertIn("QTN_RPC_SERVER", tg)
        self.assertIn("qcsapi_sockraw", tg)
        self.assertIn("/tmp/storm_qtn_temp", tg)
        self.assertIn("QTN_RPC_SERVER", nt)
        self.assertIn("get_qtn_temperature", ap)
        self.assertIn("image/webp", ap)
        self.assertIn("QIS_wizard.htm", ap)
        self.assertIn("Main_Password.asp", ap)


    def test_v12_qtn5_wifi_century_gothic_and_tabs(self):
        # 1. Century Gothic WOFF2 fonts & CSS declarations
        for fn in ["century-gothic-regular.woff2", "century-gothic-bold.woff2"]:
            fp = os.path.join(PROJECT_ROOT, "assets/fonts", fn)
            self.assertTrue(os.path.exists(fp), f"Missing {fn}")
            with open(fp, "rb") as fh:
                self.assertEqual(fh.read(4), b"wOF2")
        fcss = read_utf8(os.path.join(PROJECT_ROOT, "assets/fonts/storm-fonts.css"))
        self.assertIn("Century Gothic", fcss)
        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        self.assertIn("Century Gothic", css)
        self.assertIn("V12 CENTURY GOTHIC", css)
        self.assertIn("-webkit-box-shadow: none !important;", css)
        self.assertIn("#tabMenu.submenuBlock", css)

        # 2. RT-AC87U 5 GHz Quantenna fixes: keep Merlin et.ko/ctf.ko/wl.ko, no eth*/vlan* RPS, 130s QTN wait
        ib = read_utf8(os.path.join(PROJECT_ROOT, "scripts/integrate_382_blobs.py"))
        m_kc = re.search(r"ko_candidates\s*=\s*\[[\s\S]*?\]", ib)
        self.assertIsNotNone(m_kc)
        kc_txt = m_kc.group(0)
        self.assertNotIn("et.ko", kc_txt)
        self.assertNotIn("ctf.ko", kc_txt)
        self.assertNotIn("wl.ko", kc_txt)
        ntune = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-net-tune"))
        self.assertNotIn("/sys/class/net/eth*/queues", ntune)
        self.assertNotIn("/sys/class/net/vlan*/queues", ntune)
        self.assertNotIn("*eth0*", ntune)
        ocb = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-oc-boot"))
        self.assertIn('"$WAIT_SEC" -lt 130', ocb)

    def test_v13_wifi_unlocker_and_bugfixes(self):
        # 1. Wi-Fi Unlocker patches in apply_storm_patches.py
        ap = read_utf8(os.path.join(PROJECT_ROOT, "scripts/apply_storm_patches.py"))
        m_ver = re.search(r'STORM_VER\s*=\s*"([^"]+)"', ap)
        self.assertIsNotNone(m_ver)
        storm_ver = m_ver.group(1)
        self.assertEqual(storm_ver, EXPECTED_VER)
        for tok in [
            "STORM_DEFAULTS_PATCH_V3",
            '"storm_wifi_region", "all"',
            '"storm_wifi_force40", "0"',
            "STORM_WIFI_UNLOCKER_2G_V5",
            "STORM_FORCE40_2G_FIXED",
            "STORM_FQCODEL_CTF_V2",
            "STORM_QTN_UNLOCKER",
            "STORM_QTN_MONITOR_UNLOCKER",
            "STORM_QTN_EARLY_11H",
            "STORM_WD_CHANS_ALL",
            "storm_chans_auto_safe",
            "storm_chans_all",
            "storm_disable_11h",
            "STORM_WEB_QTN_UNLOCKER_V3",
            "STORM_FILTER_CH14",
            "STORM_CHANSPEC_UNLOCKER",
            "STORM_CHANSPEC_EXACT_MATCH",
            "STORM_WIRELESS_ASP_UNLOCKER",
            "STORM_SERVICES_PATCH_V8",
            "storm_run_iot_led",
            "STORM_VPNROUTING_PATCH_V5",
        ]:
            self.assertIn(tok, ap, f"Missing Wi-Fi Unlocker token {tok}")

        # 2. All 7 daemon bug fixes verified
        dw = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-dualwan-guard"))
        self.assertIn('--any-nat "$WIP"', dw)
        self.assertIn("PREV_IP0", dw)

        ocb = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-oc-boot"))
        self.assertIn(storm_ver, ocb)
        self.assertIn('storm_wifi_region="all"', ocb)
        self.assertGreaterEqual(ocb.count("exit 0"), 2)

        iot = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-iot-led"))
        self.assertIn("storm_iot_managed", iot)
        self.assertIn("nvram_safe_commit", iot)
        self.assertIn("apply_iot_wizard", iot)

        nt = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-net-tools"))
        self.assertIn("wl0_ifname", nt)
        self.assertRegex(nt, r"tr -d '[^']*\\r")

        vd = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-vpn-director"))
        self.assertIn('= "0.0.0.0/0"', vd)

        st = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-speedtest"))
        self.assertIn("$3+0", st)

        ab = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-adblock"))
        self.assertIn("[a-z0-9-]{2,}", ab)

        # 3. UI fixes & STORM Wi-Fi Unlocker card
        js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))
        self.assertIn("__STORM_UI_BOOTED", js)
        self.assertIn(f'STORM_VERSION = "{storm_ver}"', js)
        self.assertNotIn(": 12;", js)
        self.assertIn("Number(data.qtn_temp)", js)

        asp = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/STORM_Center.asp"))
        self.assertIn(storm_ver, asp)
        self.assertIn("f_wifi_region", asp)
        self.assertIn("f_wifi_force40", asp)
        self.assertIn("&#39;", asp)
        self.assertNotIn('<script type="text/javascript" src="/storm/storm-ui.js"></script>', asp)

        # 4. Dead jetbrains-mono fonts removed
        for dead in ["jetbrains-mono-cyrillic.woff2", "jetbrains-mono-latin.woff2"]:
            self.assertFalse(os.path.exists(os.path.join(PROJECT_ROOT, "assets/fonts", dead)))

    def test_v15_deep_audit_fixes(self):
        # 1. Live Open NAT (STORM_OPENNAT nat chain, zero dead game_vts_rulelist)
        gb = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-game-boost"))
        self.assertIn("STORM_OPENNAT", gb)
        self.assertIn("-I VSERVER 1 -j STORM_OPENNAT", gb)
        self.assertNotIn("game_vts_rulelist", gb)

        # 2. VPN Director route-pre-down & dst Kill Switch
        vd = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-vpn-director"))
        self.assertIn("is_dev_down_event", vd)
        self.assertIn("route-pre-down", vd)
        self.assertIn('-s "$R_SRC" -d "$R_DST" -j DROP', vd)

        # 3. BusyBox NUL cmdline fix, MOTD unlink, AdBlock cache guard + norc, Speedtest HTTPS -k, Thermal PID trap
        dw = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-dualwan-guard"))
        self.assertIn("tr '\\0' ' '", dw)
        self.assertIn('= "$$"', dw)
        ocb = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-oc-boot"))
        self.assertIn("rm -f /etc/motd", ocb)
        ab = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-adblock"))
        self.assertIn("apply_norc", ab)
        self.assertIn("init_norc", ab)
        self.assertIn("JFFS_CNT", ab)
        sp = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-speedtest"))
        self.assertNotIn("http://speed.cloudflare.com", sp)
        self.assertIn("/etc/ssl/certs/ca-certificates.crt", sp)
        self.assertIn("--cacert", sp)
        self.assertNotIn(" -k ", sp)
        tg = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-thermal-guard"))
        self.assertIn('= "$$"', tg)
        self.assertIn("txpwr1 -1", tg)
        nt = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-net-tools"))
        self.assertIn("tr '\\t' ' '", nt)

        # 4. Web UI & Day theme fixes
        asp = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/STORM_Center.asp"))
        self.assertNotIn("iot_clients", asp)
        self.assertIn('switchStormTab("iot_led")', asp)
        self.assertIn("sendStormBtnCmd", asp)
        self.assertIn("isValidIpCidr", asp)
        self.assertIn("nvram_char_to_ascii", asp)
        self.assertIn("restart_storm_oc_reboot;reboot", asp)
        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        self.assertIn("input.input_3_table", css)
        self.assertIn('html[data-storm-theme="day"] .storm-btn-sm.danger', css)
        self.assertIn('rgb(255, 204, 0)', css)
        js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))
        self.assertIn("app_link_table", js)
        self.assertIn('"20/40 MHz": "20/40 МГц"', js)




    def test_v16_deep_audit_fixes(self):
        def rd(*parts):
            with open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), *parts), "r", encoding="utf-8") as f:
                return f.read()

        # 1. Interruptible sleep in daemon loops (BusyBox ash SIGTERM safety)
        for name in ("storm-thermal-guard", "storm-dualwan-guard"):
            body = rd("overlay", "usr", "sbin", name)
            self.assertIn('wait "$SLEEP_PID"', body)
            self.assertIn('kill "$SLEEP_PID"', body)

        # 2. VPN Director rp_filter=0 + table 100 WAN bypass under rgw=1
        vd = rd("overlay", "usr", "sbin", "storm-vpn-director")
        self.assertIn("ensure_wan_table100()", vd)
        self.assertIn("/proc/sys/net/ipv4/conf/*/rp_filter", vd)

        # 3. AdBlock preserves native Merlin DoT on boot when unmanaged
        ab = rd("overlay", "usr", "sbin", "storm-adblock")
        self.assertIn("storm_dot_managed", ab)
        self.assertIn('storm_dot_preset="custom"', ab)

        # 4. OC boot profile sync when CPU_T >= 82
        ob = rd("overlay", "usr", "sbin", "storm-oc-boot")
        self.assertIn('nvram set storm_oc_profile="1000"', ob)

        # 5. rc/services.c v8 IoT wireless reload, conditional dns need_rc & qtn_monitor wl1_radio guard
        ap = rd("scripts", "apply_storm_patches.py")
        self.assertIn("STORM_SERVICES_PATCH_V8", ap)
        self.assertIn("/tmp/.storm_iot_need_wl", ap)
        self.assertIn('nvram_get_int("wl1_radio") != 0', ap)

        # 6. STORM_Center.asp XSS-safe hidden inputs + semantic Day-contrast classes
        sc = rd("overlay", "www", "STORM_Center.asp")
        self.assertIn("storm-c-ok", sc)
        self.assertIn("var f0 = document.form;", sc)
        self.assertNotIn("document.stormForm", sc)
        self.assertIn('name="storm_iot_key" value=""', sc)
        self.assertNotIn('style="color:#34d399;"', sc)

        # 7. storm-ui.js RU_LABELS coverage + empty scorebar hide + 0 forbidden dashes
        js = rd("overlay", "www", "storm", "storm-ui.js")
        for lbl in ("OpenVPN Client Settings", "TLS control channel security", "TLS Renegotiation Time", "Connection Retry attempts", "WAN MTU", "Disable LEDs", "Turbo QAM"):
            self.assertIn(f'"{lbl}":', js)
        for bad in ("\u2014", "\u2013", "\u2012", "\u2015"):
            self.assertNotIn(bad, js)
            self.assertNotIn(bad, sc)




    def test_v18_round1_audit_fixes(self):
        def rd(*parts):
            with open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), *parts), "r", encoding="utf-8") as f:
                return f.read()

        # 1. CRITICAL: storm-vpn-director must NOT run ip rule add under IFS="<"
        vd = rd("overlay", "usr", "sbin", "storm-vpn-director")
        self.assertIn("while IFS= read -r ENTRY; do", vd)
        self.assertNotIn('IFS="<"', vd)
        self.assertIn("acquire_lock vpndir", vd)
        self.assertIn("acquire_lock()", rd("overlay", "usr", "sbin", "storm-lib.sh"))

        # 2. storm-iot-led sources storm-lib.sh defining log_msg()
        iot = rd("overlay", "usr", "sbin", "storm-iot-led")
        self.assertIn("storm-lib.sh", iot)
        self.assertIn("log_msg()", rd("overlay", "usr", "sbin", "storm-lib.sh"))

        # 3. storm-game-boost normalizes preset case + supports MACs via storm-lib.sh + safe loop
        gb = rd("overlay", "usr", "sbin", "storm-game-boost")
        self.assertIn("valid_mac", gb)
        self.assertIn("valid_mac()", rd("overlay", "usr", "sbin", "storm-lib.sh"))
        self.assertIn("tr 'a-z' 'A-Z'", gb)
        self.assertNotIn('IFS="<"', gb)

        # 4. storm-net-tools preserves Cyrillic UTF-8 hostnames
        nt = rd("overlay", "usr", "sbin", "storm-net-tools")
        self.assertNotIn("[^A-Za-z0-9._ -]", nt)

        # 5. C patches: defaults V4, firewall V3, bw!=1, qtn 1:ccode, qtn_monitor write_text, storm_is_host, chanspec hoist
        ap = rd("scripts", "apply_storm_patches.py")
        for tok in (
            "STORM_DEFAULTS_PATCH_V6",
            "STORM_FIREWALL_PATCH_V4",
            "STORM_QTN_STOCK_GUARD_V2",
            "STORM_CHANSPEC_HOIST",
            "!isalnum((unsigned char)s[0])",
            '!nvram_match(strcat_r(prefix, "bw", tmp), "1")',
            'write_text(p_qm, txt)',
        ):
            self.assertIn(tok, ap, f"Missing R1 token {tok}")

        # 6. UI Day contrast & full localizeLegacyUi
        css = rd("overlay", "www", "storm", "storm-aurora.css")
        self.assertIn("V18 DAY-THEME HIGH CONTRAST SWEEP", css)
        js = rd("overlay", "www", "storm", "storm-ui.js")
        self.assertIn('input[type="button"]', js)
        self.assertIn('"Certificate Authority":', js)
        self.assertIn('"Auto select channel including channel 12, 13":', js)




    def test_v19_round2_hardening(self):
        def rd(*parts):
            with open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), *parts), "r", encoding="utf-8") as f:
                return f.read()

        # 1. storm-oc-boot strict clkfreq whitelist
        self.assertIn("1000,800|1200,800|1400,800)", rd("overlay", "usr", "sbin", "storm-oc-boot"))

        # 2. storm-net-tools locked block/unblock + strict DNS_OK
        nt = rd("overlay", "usr", "sbin", "storm-net-tools")
        self.assertIn("acquire_lock net_tools_block", nt)
        self.assertIn("/var/run/storm_", rd("overlay", "usr", "sbin", "storm-lib.sh"))
        self.assertIn("nslookup cloudflare.com 127.0.0.1", nt)

        # 3. storm-speedtest numeric & comma-decimal sanitization (+ curl rc=28 handling)
        st = rd("overlay", "usr", "sbin", "storm-speedtest")
        self.assertIn("tr ',' '.'", st)
        self.assertIn(r'gsub(/[\001-\037"\\]/,"",$1)', st)
        self.assertIn('awk -v b="${1:-0}" \'BEGIN{ print ((b + 0) > 0 ? 1 : 0) }\'', st)
        self.assertIn('"$DL_RC" -ne 28', st)

        # 4. storm-dualwan-guard & storm-thermal-guard numeric/JSON validation
        self.assertIn('[ "$GUARD_EN" = "0" ] || GUARD_EN="1"', rd("overlay", "usr", "sbin", "storm-dualwan-guard"))
        tg = rd("overlay", "usr", "sbin", "storm-thermal-guard")
        self.assertIn('case "$WARN_T" in \'\'|*[!0-9]*)', tg)
        self.assertIn('CLK_NOW="1000,800"', tg)

        # 5. storm-adblock >=50 lines guard & lock defer
        ab = rd("overlay", "usr", "sbin", "storm-adblock")
        self.assertIn("-ge 50", ab)
        self.assertIn("deferring rebuild", ab)

        # 6. C patches: vpnrouting v3, qtn runtime autoscan v2, web.c JSON boundary, RU.dict typo
        ap = rd("scripts", "apply_storm_patches.py")
        for tok in ("STORM_VPNROUTING_PATCH_V5", "STORM_RUNTIME_AUTOSCAN_V2", "buf[s] == '{{'", '"=Зкспорт"'):
            self.assertIn(tok, ap, f"Missing R2 token {tok}")

        # 7. UI: V19 WCAG AA contrast + complete RU_LABELS
        css = rd("overlay", "www", "storm", "storm-aurora.css")
        self.assertIn("V19 GLOBAL 9-THEME & 13-ACCENT WCAG AA CONTRAST", css)
        self.assertIn("--storm-btn-bg:", css)
        js = rd("overlay", "www", "storm", "storm-ui.js")
        for lbl in ("Log verbosity", "Block routed clients if tunnel goes down", "Router settings", "List of connected Wireless clients", "Зкспорт"):
            self.assertIn(f'"{lbl}":', js)

    def test_v22_security_hardening_and_regressions(self):
        ap = read_utf8(os.path.join(PROJECT_ROOT, "scripts/apply_storm_patches.py"))
        asp = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/STORM_Center.asp"))
        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))

        # 1. Dynamic version & cache-busting ?v= tags
        self.assertIn(f'STORM_VER = "{EXPECTED_VER}"', ap)
        self.assertIn("?v={STORM_VER}", ap)
        bsh = read_utf8(os.path.join(PROJECT_ROOT, "scripts/build_in_docker.sh"))
        self.assertIn("STORM_VER=", bsh)
        self.assertNotIn("1.0.21", bsh)

        # 2. CSRF + fromapp 403 + POST-only on storm_cmd.asp (httpd.c + web.c + STORM_Center.asp)
        for tok in (
            "STORM_HTTPD_CSRF_V2",
            "do_referer = CHECK_REFERER;",
            'send_error(403, "Forbidden", NULL, "App UA not allowed.");',
            'send_error(405, "Method Not Allowed", NULL, "POST required.");',
            "STORM_WEB_CMD_POST_V1",
            "do_storm_cmd_post",
            '{ "storm_cmd.asp", "application/json", no_cache_IE7, do_storm_cmd_post, do_ej, do_auth },',
        ):
            self.assertIn(tok, ap, f"Missing CSRF/POST token in apply_storm_patches.py: {tok}")
        m_cmd = re.search(r"function sendStormCmd[\s\S]*?\n\}", asp)
        self.assertIsNotNone(m_cmd, "sendStormCmd not found in STORM_Center.asp")
        self.assertIn('"POST"', m_cmd.group(0))
        self.assertNotIn('"GET"', m_cmd.group(0))

        # 3. C patches: defaults V6, firewall V4 early Kill Switch, services V8 dedup, web V4, Wi-Fi Unlocker & RU.dict
        for tok in (
            "STORM_DEFAULTS_PATCH_V6",
            '"storm_iot_managed"',
            '"storm_cfe_0_ccode"',
            '"storm_cfe_0_regrev"',
            "STORM_FIREWALL_PATCH_V4_VPNDIR",
            "STORM_FIREWALL_PATCH_V4",
            "STORM_SERVICES_HELPER_V6",
            "STORM_SERVICES_PATCH_V8",
            "STORM_DNSMASQ_ADBLOCK_V3",
            "STORM_WIFI_UNLOCKER_2G_V5",
            "STORM_WIFI_UNLOCKER_INIT_V4",
            "STORM_WEB_QTN_UNLOCKER_V3",
            "STORM_IMAGE_HOOK_V8",
            "STORM_WEB_PATCH_V4",
            "STORM_SPAWN_BG_V2",
            "STORM_WEB_TELEMETRY_V4",
            "STORM_HTTPD_FDCLOEXEC_V1",
            "STORM_IOT_BROUTE_RESTORE",
            "Переключение портов позволяет",
            "когда сетевым устройствам требуется неограниченный доступ",
            "deviceDiscorvy2=",
            "deviceDiscorvy4=",
        ):
            self.assertIn(tok, ap, f"Missing 1.0.28 C/www patch token: {tok}")
        self.assertNotIn("SKIP services.c (already patched v4)", ap)
        self.assertNotIn("cp -f /assets/storm_rt87u_icon_180.png $(TARGETDIR)/www/images/New_ui/networkmap/map-iconRouter_iphone.png", ap)
        self.assertIn("ln -sf ../../../storm/icon_180.png $(TARGETDIR)/www/images/New_ui/networkmap/map-iconRouter_iphone.png", ap)

        # 4. Zero curl -k/--insecure/-sk, zero timeout/mktemp binary calls, zero CRLF across overlay/ and scripts/
        curl_k_re = re.compile(r"\bcurl\b[^\n#]*(?:\s--insecure\b|\s-[A-Za-z]*k(?:\s|$))")
        bin_re = re.compile(r"(^|[;&|`(\s])(timeout|mktemp)\s")
        crlf_hits = []
        curl_hits = []
        bin_hits = []
        for sub in ("overlay", "scripts"):
            for dp, dirs, fs in os.walk(os.path.join(PROJECT_ROOT, sub)):
                dirs[:] = [d for d in dirs if d != "__pycache__"]
                for fn in fs:
                    if fn.endswith((".png", ".ico", ".jpg", ".webp", ".woff2", ".pyc")):
                        continue
                    p = os.path.join(dp, fn)
                    with open(p, "rb") as fh:
                        raw = fh.read()
                    if b"\r\n" in raw:
                        crlf_hits.append(p)
                    txt = raw.decode("utf-8", errors="replace")
                    if fn != "test_storm_logic.py":
                        for line in txt.splitlines():
                            s = line.lstrip()
                            if s.startswith("#"):
                                continue
                            if curl_k_re.search(s):
                                curl_hits.append((p, s.strip()))
                    if fn.startswith("storm-") or fn.endswith(".sh"):
                        for line in txt.splitlines():
                            s = line.lstrip()
                            if not s or s.startswith("#"):
                                continue
                            if bin_re.search(s):
                                bin_hits.append((p, s.strip()))
        self.assertEqual(crlf_hits, [], f"CRLF found in: {crlf_hits}")
        self.assertEqual(curl_hits, [], f"Insecure TLS flag with curl found in: {curl_hits}")
        self.assertEqual(bin_hits, [], f"timeout/mktemp binary calls found in: {bin_hits}")

        # 5. NVRAM key parity: every storm_* key in STORM_Center.asp and daemons exists in defaults.c patch
        asp_nv = set(re.findall(r'nvram_(?:get|char_to_ascii)[^)]*?(storm_[a-z0-9_]+)', asp))
        asp_inp = set(re.findall(r'name="(storm_[a-z0-9_]+)"', asp))
        sh_nv = set()
        sbin = os.path.join(PROJECT_ROOT, "overlay/usr/sbin")
        for fn in os.listdir(sbin):
            if fn.startswith("storm-"):
                body = read_utf8(os.path.join(sbin, fn))
                for k in re.findall(r'\bnvram\s+(?:get|set)\s+"?(storm_[a-z0-9_]+)', body):
                    sh_nv.add(k)
        ap_nv = set(re.findall(r'\{\s*"(storm_[a-z0-9_]+)"', ap))
        legacy_aliases = {"storm_iot_enable"}  # legacy fallback alias for storm_iot_en
        missing_nv = sorted((asp_nv | asp_inp | sh_nv) - ap_nv - legacy_aliases)
        self.assertEqual(missing_nv, [], f"storm_* NVRAM keys missing in defaults.c: {missing_nv}")

        # 6. Daemon security & logic checks
        gb = read_utf8(os.path.join(sbin, "storm-game-boost"))
        self.assertIn("STORM_GAME_QOS_IN", gb)
        self.assertIn("PREROUTING", gb)
        self.assertTrue(re.search(r"lan_ipaddr|LAN_NET|LAN_IP", gb), "storm-game-boost missing LAN subnet check")

        vd = read_utf8(os.path.join(sbin, "storm-vpn-director"))
        self.assertIn("ip6tables", vd)
        self.assertIn("53", vd)
        self.assertIn("tun1+", vd)
        self.assertIn("table 100", vd)
        self.assertIn("replace", vd)

        iot = read_utf8(os.path.join(sbin, "storm-iot-led"))
        self.assertIn("ebtables", iot)
        self.assertIn("ip6tables", iot)
        self.assertIn("INPUT", iot)

        tg = read_utf8(os.path.join(sbin, "storm-thermal-guard"))
        self.assertIn("MONITOR", tg)
        self.assertIn("cpu0_pct", tg)
        self.assertIn("cpu1_pct", tg)
        self.assertIn("MIN_CRIT=$((WARN_T + 3))", tg)
        self.assertIn("MIN_EMERG=$((CRIT_T + 3))", tg)
        self.assertIn("set_tx_power wifi0", tg)
        self.assertIn("restore_regulatory_tx_power wifi0", tg)

        ntune = read_utf8(os.path.join(sbin, "storm-net-tune"))
        self.assertIn("24576", ntune)

        ab = read_utf8(os.path.join(sbin, "storm-adblock"))
        self.assertTrue(".gz" in ab or "gzip" in ab, "storm-adblock missing gzip JFFS cache")

        # 7. UI checks: CSS selectors, JS XSS/signature guard, zero raw <% nvram_get( inside <script>
        for sel in (
            "::file-selector-button",
            ".tableApi_table",
            ".addRule",
            "#divSwitchMenu .block_filter_pressed",
            ".block_filter_pressed > div",
        ):
            self.assertIn(sel, css, f"Missing CSS selector: {sel}")

        self.assertIn("function enhanceNetworkMap(data)", js)
        self.assertIn("escHtml(pIp)", js)
        self.assertIn("escHtml(sIp)", js)
        for sb in re.findall(r"<script[^>]*>([\s\S]*?)</script>", asp, flags=re.IGNORECASE):
            self.assertNotIn("<% nvram_get(", sb, "Raw <% nvram_get( must not appear inside <script> in STORM_Center.asp")

    def test_v24_deep_audit_fixes(self):
        ap = read_utf8(os.path.join(PROJECT_ROOT, "scripts/apply_storm_patches.py"))
        sbin = os.path.join(PROJECT_ROOT, "overlay/usr/sbin")

        # 1. C patches: STORM_HTTPD_CSRF_V2 outside if(!fromapp), hex+dec strtoul chanspec, CFE #a backup, QIS favicon, vpnrouting V5
        self.assertIn("STORM_HTTPD_CSRF_V2", ap)
        self.assertIn('send_error(403, "Forbidden", NULL, "App UA not allowed.");', ap)
        self.assertIn('send_error(405, "Method Not Allowed", NULL, "POST required.");', ap)
        self.assertRegex(ap, r'csrf_v2_guard\s*=\s*"""\\t\}\n\\t/\* STORM_HTTPD_CSRF_V2 \*/')
        self.assertGreaterEqual(ap.count("strtoul(cs, &endp, 16)"), 2)
        self.assertGreaterEqual(ap.count("wf_chspec_ctlchan("), 2)
        self.assertNotIn("(int)(v & 0xff)", ap)
        self.assertIn('if (!nvram_safe_get("storm_cfe_0_ccode")[0] && c0[0] && strcmp(c0, "#a") != 0) {', ap)
        self.assertIn('href="/images/favicon.png"', ap)
        self.assertIn("STORM_VPNROUTING_PATCH_V5", ap)
        self.assertIn('echo "$ENTRY" | cut', ap)
        self.assertIn('"${PRIO:-0}" -ge', ap)
        self.assertIn('"${route_vpn_gateway:-}"', ap)

        # 2. storm-iot-led: --ip-dst in STORM_IOT_BROUTE, led_apply/led_toggle dispatcher, TCP 53, DHCPv6 546:547
        iot = read_utf8(os.path.join(sbin, "storm-iot-led"))
        self.assertIn("--ip-dst", iot)
        self.assertIn("STORM_IOT_BROUTE", iot)
        self.assertIn("led_apply", iot)
        self.assertIn("led_toggle", iot)
        self.assertRegex(iot, r"(tcp.*53|53.*tcp|--ip-proto tcp --ip-dport 53)")
        self.assertIn("546:547", iot)

        # 3. storm-oc-boot: numeric EMERG validation
        ob = read_utf8(os.path.join(sbin, "storm-oc-boot"))
        self.assertRegex(ob, r'case\s+"\$EMERG"\s+in\b[\s\S]{0,80}\[!0-9\]')

        # 4. storm-game-boost: /usr/sbin/realtc + qos_type guard + set -f
        gb = read_utf8(os.path.join(sbin, "storm-game-boost"))
        self.assertIn("/usr/sbin/realtc", gb)
        self.assertIn("qos_type", gb)
        self.assertIn("set -f", gb)

        # 5. storm-vpn-director: ACTIVE_ALL_SRCS + BLOCK target + PPPoE empty GW + newline rejection
        vd = read_utf8(os.path.join(sbin, "storm-vpn-director"))
        self.assertIn("ACTIVE_ALL_SRCS", vd)
        self.assertIn("BLOCK", vd)
        self.assertRegex(vd, r'(dev "\$WAN_IF" table 100|empty.*GW|WAN_GW.*-z|pppoe)')
        self.assertRegex(vd, r"(NR\s*[>!]=?\s*1|\\n|newline)")

        # 6. storm-net-tools: live get_count_assoc + % packet loss parser
        nt = read_utf8(os.path.join(sbin, "storm-net-tools"))
        self.assertIn("get_count_assoc", nt)
        self.assertIn(r"%[ \t]*packet loss", nt)

        # 7. storm-adblock: atomic mkdir lock via shared storm-lib.sh
        ab = read_utf8(os.path.join(sbin, "storm-adblock"))
        self.assertIn("acquire_lock adblock", ab)
        self.assertRegex(read_utf8(os.path.join(sbin, "storm-lib.sh")), r'mkdir\s+"\$_LDIR"')

        # 8. storm-speedtest: \001-\037 control char strip in history JSON
        st = read_utf8(os.path.join(sbin, "storm-speedtest"))
        m_hist = re.search(r"render_history_json\(\)\s*\{[\s\S]*?\n\}", st)
        self.assertIsNotNone(m_hist)
        self.assertIn(r"\001-\037", m_hist.group(0))

        # 9. UI CSS: storm-login.css --storm-btn-bg & storm-aurora.css .DescTable, .QIS_survey, 355px file input
        lcss = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-login.css"))
        self.assertIn("--storm-btn-bg", lcss)
        acss = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        for tok in (".DescTable", ".QIS_survey", "355px"):
            self.assertIn(tok, acss, f"Missing CSS token {tok} in storm-aurora.css")


    def test_v28_behavioral_pipeline_and_core_fixes(self):
        import hashlib
        import importlib.util
        import json
        import tempfile

        def load_mod(name, filename):
            path = os.path.join(PROJECT_ROOT, "scripts", filename)
            spec = importlib.util.spec_from_file_location(name, path)
            mod = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(mod)
            return mod

        ap = load_mod("storm_ap_test", "apply_storm_patches.py")
        ib = load_mod("storm_ib_test", "integrate_382_blobs.py")
        vf = load_mod("storm_vf_test", "verify_firmware.py")

        self.assertEqual(ap.STORM_VER, EXPECTED_VER)

        # 1. Behavioral test: verify_firmware.py fails closed on missing STORM_VER & manifest.json
        with tempfile.TemporaryDirectory() as td:
            bad_ap = os.path.join(td, "bad_apply.py")
            with open(bad_ap, "w", encoding="utf-8") as f:
                f.write("# no version here\n")
            with self.assertRaises(RuntimeError):
                vf.read_storm_ver(bad_ap)
            prefixed_ap = os.path.join(td, "v_apply.py")
            with open(prefixed_ap, "w", encoding="utf-8") as f:
                f.write('STORM_VER = "v1.0.28"\n')
            with self.assertRaises(RuntimeError):
                vf.read_storm_ver(prefixed_ap)
            with self.assertRaises(RuntimeError):
                vf.load_manifest(os.path.join(td, "missing_manifest.json"))
        self.assertNotIn('"1.0.24"', read_utf8(os.path.join(PROJECT_ROOT, "scripts/verify_firmware.py")))

        # 2. Behavioral test: integrate_382_blobs.py rejects SHA-256 mismatch & missing manifest entry
        good_bytes = b"good-blob-content"
        good_sha = hashlib.sha256(good_bytes).hexdigest()
        manifest = {"usr/bwdpi/rule.trf": {"sha256": good_sha, "size": len(good_bytes)}}
        # manifest keys must have leading slash
        manifest = {"/usr/bwdpi/rule.trf": {"sha256": good_sha, "size": len(good_bytes)}}
        self.assertEqual(ib.verify_stock_blob("usr/bwdpi/rule.trf", good_bytes, manifest), good_sha)
        with self.assertRaises(RuntimeError):
            ib.verify_stock_blob("usr/bwdpi/rule.trf", b"tampered", manifest)
        with self.assertRaises(RuntimeError):
            ib.verify_stock_blob("usr/bwdpi/unknown.bin", good_bytes, manifest)

        # 3. build_in_docker.sh deletes stale RT-AC87U_*.trx BEFORE make rt-ac87u
        bsh = read_utf8(os.path.join(PROJECT_ROOT, "scripts/build_in_docker.sh"))
        rm_pos = bsh.find('rm -f "${PLATFORM_DIR}"/image/RT-AC87U_*.trx')
        mk_pos = bsh.find("make rt-ac87u")
        self.assertTrue(0 <= rm_pos < mk_pos, "build_in_docker.sh must remove stale TRX before make")

        # 4. Behavioral test: apply_storm_patches.py upgrades mock 1.0.27 tree -> 1.0.28 and is idempotent
        with tempfile.TemporaryDirectory() as td:
            orig_src, orig_ov, orig_as = ap.SRC, ap.OVERLAY, ap.ASSETS
            try:
                ap.SRC = td
                ap.OVERLAY = os.path.join(PROJECT_ROOT, "overlay")
                ap.ASSETS = os.path.join(PROJECT_ROOT, "assets")
                rdir = os.path.join(td, "release/src/router")
                www = os.path.join(rdir, "www")
                os.makedirs(os.path.join(rdir, "httpd"), exist_ok=True)
                os.makedirs(os.path.join(rdir, "rc/sysdeps"), exist_ok=True)
                os.makedirs(os.path.join(rdir, "shared/sysdeps/qtn"), exist_ok=True)
                os.makedirs(os.path.join(www, "qis"), exist_ok=True)
                os.makedirs(os.path.join(www, "sysdep/RT-AC87U/www"), exist_ok=True)

                def wr(rel, txt):
                    p = os.path.join(rdir, rel)
                    with open(p, "w", encoding="utf-8", newline="\n") as f:
                        f.write(txt)
                    return p

                # httpd/httpd.c with existing CSRF_V2
                p_hc = wr(
                    "httpd/httpd.c",
                    '/* STORM_HTTPD_CSRF_V2 */\n'
                    '\t\t\tif (item->fd < 0) {\n\t\t\t\tperror("accept");\n\t\t\t\tfree(item);\n\t\t\t\tcontinue;\n\t\t\t}\n',
                )
                ap.patch_httpd_c()
                hc1 = read_utf8(p_hc)
                self.assertIn("STORM_HTTPD_FDCLOEXEC_V1", hc1)
                self.assertIn("fcntl(item->fd, F_SETFD, FD_CLOEXEC);", hc1)
                ap.patch_httpd_c()
                self.assertEqual(read_utf8(p_hc), hc1)

                # httpd/web.c upgrading V2 -> V4
                p_wc = wr(
                    "httpd/web.c",
                    '/* STORM_WEB_CMD_POST_V1 */\n'
                    '/* STORM_WEB_PATCH_V2 */\n'
                    'extern unsigned int get_qtn_temperature(void);\n'
                    'static int ej_storm_telemetry(void) { get_qtn_temperature(); }\n'
                    'struct ej_handler ej_handlers[] = {\n'
                    '\t{ "storm_cmd.asp", "application/json", no_cache_IE7, do_storm_cmd_post, do_ej, do_auth },\n'
                    '\t{ "**.webp", "image/webp", cache_object, NULL, do_file, NULL },\n'
                    '};\n',
                )
                ap.patch_web_c()
                wc1 = read_utf8(p_wc)
                self.assertIn("STORM_WEB_PATCH_V4", wc1)
                self.assertIn("STORM_SPAWN_BG_V2", wc1)
                self.assertIn("STORM_WEB_TELEMETRY_V4", wc1)
                self.assertNotIn("get_qtn_temperature", wc1)
                self.assertIn("/tmp/storm_qtn_temp", wc1)
                self.assertIn("setsid();", wc1)
                self.assertIn("for (cfd = 3; cfd <= 255; cfd++)", wc1)
                self.assertIn("ok = (storm_spawn_bg(av) == 0) ? 1 : 0;", wc1)
                ap.patch_web_c()
                self.assertEqual(read_utf8(p_wc), wc1)

                # rc/services.c upgrading V6 + STORM_DNSMASQ_ADBLOCK -> V8 + STORM_DNSMASQ_ADBLOCK_V2
                p_sv = wr(
                    "rc/services.c",
                    '\t/* STORM_DNSMASQ_ADBLOCK */\n'
                    '\tif (nvram_match("storm_adblock_en", "1") && f_exists("/tmp/storm_adblock.hosts"))\n'
                    '\t\tfprintf(fp, "addn-hosts=/tmp/storm_adblock.hosts\\n");\n'
                    '/* STORM_SERVICES_HELPER_V6 */\n'
                    'int\nstart_services(void)\n{\n'
                    '\t/* STORM_SERVICES_PATCH_V6 */\n'
                    '\tif (f_exists("/tmp/.storm_dns_need_rc")) { unlink("/tmp/.storm_dns_need_rc"); }\n'
                    '\trun_custom_script("services-start", 0, NULL, NULL);\n}\n'
                    '\telse if (!strcmp(script, "storm_oc_reboot"))\n{\n}\n'
                    '\telse if (!strcmp(script, "storm_all"))\n{\n'
                    '\t\tif (f_exists("/usr/sbin/storm-adblock")) {\n'
                    '\t\t\teval("/usr/sbin/storm-adblock", "apply_norc");\n'
                    '\t\t\tunlink("/tmp/.storm_dns_need_rc");\n'
                    '\t\t\tstop_dnsmasq();\n'
                    '\t\t}\n}\n'
                    '\telse\n\t{\n\t\tfprintf(stderr, "x");\n\t}\n',
                )
                ap.patch_services_c()
                sv1 = read_utf8(p_sv)
                self.assertIn("STORM_DNSMASQ_ADBLOCK_V3", sv1)
                self.assertIn("STORM_SERVICES_PATCH_V8", sv1)
                self.assertGreaterEqual(sv1.count('if (f_exists("/tmp/.storm_dns_need_rc"))'), 2)
                ap.patch_services_c()
                self.assertEqual(read_utf8(p_sv), sv1)

                # rc/wanduck.c (7 real flushes) & rc/lan.c (2 real flushes)
                wd_block = '\t\teval("ebtables", "-t", "broute", "-F");\n\t\teval("ebtables", "-t", "filter", "-F");\n'
                p_wd = wr("rc/wanduck.c", wd_block * 7)
                lan_block = '\tif (module_loaded("ebtables")) {\n\t\teval("ebtables", "-F");\n\t\teval("ebtables", "-t", "broute", "-F");\n\t}\n'
                p_lan = wr("rc/lan.c", lan_block * 2 + '\tif(get_model() == MODEL_APN12HP) {\n\t\teval("ebtables", "-t", "broute", "-F");\n\t}\n')
                ap.patch_iot_broute_restore()
                self.assertEqual(read_utf8(p_wd).count("STORM_IOT_BROUTE_RESTORE"), 7)
                self.assertEqual(read_utf8(p_lan).count("STORM_IOT_BROUTE_RESTORE"), 2)
                ap.patch_iot_broute_restore()
                self.assertEqual(read_utf8(p_wd).count("STORM_IOT_BROUTE_RESTORE"), 7)

                # HTML early-theme injection & QIS double CSS removal
                qis_in = '<html>\n<head>\n<link rel="stylesheet" href="index_style.css">\n<link rel="stylesheet" type="text/css" href="/storm/storm-aurora.css?v=1.0.27">\n</head></html>'
                p_qis = wr("www/QIS_wizard.htm", qis_in)
                p_qst = wr("www/qis/QIS_welcome.htm", '<html><head><link href="images/favicon.png"><link href="../form_style.css"></head></html>')
                p_idx = wr("www/index_style.css", "body{color:#fff;}\n")
                p_stj = wr("www/state.js", "document.write('x');\n")
                p_log = wr("www/Main_Login.asp", '<html><head><style>body{}</style><link rel="stylesheet" href="/storm/storm-aurora.css?v=1.0.27"><link rel="stylesheet" href="/storm/storm-login.css"><script src="/storm/storm-ui.js?v=1.0.27"></script></head><body>STORM ASUS RT-87U &middot; 1.0.27</body></html>')
                p_ru = wr("www/RU.dict", "Web_Title2=X\nWeb_Title=Y\ndualwan_failover_trigger=Условие Failover Trigge\nList_limit=Максимум :\ntraffic_analysis_noclients=Не клиента\n")
                p_gn = wr("www/Guest_network.asp", "<span>Facebook Wi-Fi lets customers check in to participating businesses on Facebok for free Wi-Fi access. When people check int to your Page, you can share offers and other announcements with them.</span>\n")
                ap.patch_www_sources()
                self.assertNotIn("@import", read_utf8(p_idx))
                self.assertTrue(read_utf8(p_stj).startswith("/* STORM_EARLY_THEME_V1 */"))
                qis_out = read_utf8(p_qis)
                self.assertIn('id="storm-early-theme"', qis_out)
                self.assertNotIn("storm-aurora.css", qis_out)
                self.assertIn(f"storm-aurora.css?v={EXPECTED_VER}", read_utf8(p_qst))
                self.assertIn('id="storm-early-theme"', read_utf8(p_qst))
                self.assertIn('id="storm-early-theme"', read_utf8(p_log))
                self.assertIn(EXPECTED_VER, read_utf8(p_log))
                ru_out = read_utf8(p_ru)
                self.assertIn("Условие переключения Failover", ru_out)
                self.assertIn("Нет клиентов", ru_out)
                self.assertIn("Максимум:", ru_out)
                self.assertNotIn("Facebok", read_utf8(p_gn))
                self.assertNotIn("check int", read_utf8(p_gn))

                # router/Makefile V7 -> V8 with storm-lib.sh
                p_mk = wr(
                    "Makefile",
                    '\t# STORM_IMAGE_HOOK_V7\n\t@echo "Installing STORM ASUS RT-87U 1.0.27 daemons"\n'
                    '\t@$(SRCBASE)/ctools/mksquashfs $(TARGETDIR) $(PLATFORMDIR)/target.image -all-root -noappend -Xbcj arm,armthumb\n',
                )
                ap.patch_router_makefile()
                mk_out = read_utf8(p_mk)
                self.assertIn("STORM_IMAGE_HOOK_V8", mk_out)
                self.assertIn("storm-lib.sh", mk_out)
                self.assertIn(EXPECTED_VER, mk_out)

                # Fail-closed assertion when anchor missing
                wr("httpd/httpd.c", "int main(){}\n")
                with self.assertRaises(AssertionError):
                    ap.patch_httpd_c()
            finally:
                ap.SRC, ap.OVERLAY, ap.ASSETS = orig_src, orig_ov, orig_as

    def test_v29_traffic_analyzer_redesign(self):
        import importlib.util, tempfile
        ap_path = os.path.join(PROJECT_ROOT, "scripts/apply_storm_patches.py")
        spec = importlib.util.spec_from_file_location("apply_storm_patches_v29", ap_path)
        ap = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(ap)

        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        for tok in (
            ".storm-ta-toolbar",
            ".storm-ta-intro-btn",
            ".storm-ta-clean-btn",
            ".storm-ta-bottom-grid",
            ".storm-ta-meta-table",
            ".ui-datepicker",
            ".storm-ta-kpi-grid",
            ".storm-ta-client-item",
            ".storm-ta-bar-fill",
        ):
            self.assertIn(tok, css, f"Missing CSS token {tok}")
        self.assertNotIn("html[data-storm-theme=\"day\"] div.analysis_bg,\nhtml[data-storm-theme=\"day\"] table.content_bg,", css)
        self.assertNotIn("html[data-storm-theme=\"day\"] #total_traffic_field,\nhtml[data-storm-theme=\"day\"] .FormTable_table thead,", css)
        self.assertNotIn("#7c2d12", css)

        js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))
        self.assertIn(f'var STORM_VERSION = "{EXPECTED_VER}";', js)
        self.assertIn("__STORM_REDRAW_TA_CHARTS", js)
        self.assertIn("enhanceTrafficAnalyzer", js)
        self.assertIn('"Весь трафик"', js)

        ta_fixture = (
            '\ufeff<html><head><style>\n'
            '#top_client_table tr:hover{background-color:#FFF;}\n'
            '.clean_log{float:right;}\n'
            '</style><script>\n'
            'function load_time(){\n'
            '\tdate_string = year + "/" + month + "/" + date + "/" + hour;\n'
            '\t$(\'#datepicker\').val(month + "/" + date + "/" + year);\n'
            '}\n'
            'function reg_dp(){\n'
            '\t$( "#datepicker" ).datepicker({\n'
            '\t\tonSelect: function(){}\n'
            '\t});\n'
            '}\n'
            'function convertTime(t){\n'
            '\tJS_timeObj.setTime(t*1000);\n'
            '\tJS_timeObj2 = JS_timeObj.toString();\n'
            '\treturn JS_timeObj2;\n'
            '}\n'
            'function get_client_used_apps_info(client_index, used_data_array, top5_info, type, type_detail){\n'
            '\tif(type == "router"){\n'
            '\t\tdocument.getElementById(\'top_client_title\').innerHTML = "<#Client_Name#>:";\n'
            '\t}\n'
            '\telse{\n'
            '\t\tdocument.getElementById(\'top_client_title\').innerHTML = "App:";\n'
            '\t}\n'
            '\tdocument.getElementById(\'top_client_traffic\').innerHTML = "<#traffic_analysis_notraffic#>";\n'
            '\t}\n'
            '\tpercent = parseInt((app_traffic/total_traffic)*100);\n'
            '\tif(percent < 1)\n'
            '\t\tpercent = 1;\n'
            '\ttraffic_temp = translate_traffic(app_traffic);\n'
            '\tcode += "<tr>";\n'
            '\tcode += "<td>x</td>";\n'
            '\tcode += "</tr>";\n'
            '}\n'
            'if(used_data_array.length > 5){\n'
            '\tcode += "<tr>";\n'
            '\tcode += "<td>More...</td>";\n'
            '\tcode += "</tr>";\n'
            '}\n'
            'function translate_traffic(flow){\n'
            '\tvar flow_unit = "Bytes";\n'
            '\tflow_unit = "KB"; flow_unit = "MB"; flow_unit = "GB";\n'
            '}\n'
            'function show_detail_info(mac){\n'
            '\tcode += \'<th colspan="4"><#Client_Name#>: \'+ getClientCurrentName(mac); +\'</th>\';\n'
            '\tcode += \'<th colspan="4">App: \'+ mac +\'</th>\';\n'
            '\tcode += \'<input value="Cancel">\';\n'
            '}\n'
            'function register_event(){\n'
            '/*for play icon*/\n'
            '$("#introduce_demo").hover(\n'
            'function(){ $("#play_icon").removeClass("a").addClass("b"); $(this).css("color","#69DAFE"); },\n'
            'function(){ $(this).css("color","#FFF"); }\n'
            ');\n'
            '}\n'
            'function change_top5_clients(index, type){\n'
            '\tvar duration = "";\n'
            '\tdocument.getElementById(\'top5_info_block\').style.backgroundColor = color[index];\n'
            '}\n'
            '// \u7d05#b3645b\n'
            'var color = ["#B3645B","#B98F53","#C6B36A","#849E75","#2B6692","#7C637A"];\n'
            'function draw_pie_chart(list_info, top5_info, type){\n'
            '\tif(top5_info == ""){\n'
            '\t\tpieData = [{label:"No Data"}];\n'
            '\t\tcode = \'<div style="width:110px;"><#traffic_analysis_noclients#></div>\';\n'
            '\t}\n'
            '\tlabel: "Others",\n'
            '\tif(i == 0)\n'
            '\t\tcode += \'<div onclick=\\\'change_top5_clients("\'+i+\'","\'+type+\'");\\\'>a</div>\';\n'
            '\telse if(i != 5)\n'
            '\t\tcode += \'<div onclick=\\\'change_top5_clients("\'+i+\'","\'+type+\'");\\\'>b</div>\';\n'
            '\tpie_obj.Pie(pieData, pieOptions);\n'
            '}\n'
            'function draw_flow(date, traffic){\n'
            '\tlabels.unshift(hour_temp + " h");\n'
            '\tlabels.unshift(month_temp + "/" + date_temp);\n'
            '\tflowData = {\n\t\tlabels: labels,\n\t\tdatasets:[{fillColor:"#729EAF"}]\n\t};\n'
            '\tif(flow_flag != undefined)\n\t\tflow_flag.destroy();\n'
            '\tflow_obj.Line(flowData)\n'
            '\tdocument.getElementById(\'current_traffic_percent_title\').innerHTML = "<#Traffic_Analyzer_usedpercent#>";\n'
            '}\n'
            'function setHover_css(){\n\tvar x = 1;\n}\n'
            '</script></head><body>\n'
            '<div id="demo_background" style="display:none"><div id="demo_image" style="width:10px"></div></div>\n'
            '<td bgcolor="#4D595D" colspan="3" valign="top">\n'
            '<div id="router">Clients</div><select style="background-color#1C2B32;" id="client_option"></select>\n'
            '<div id="detail_info_block" class="analysis_bg"></div>\n'
            '</td>\n'
            '</body></html>\n'
        )
        ch_fixture = (
            'a={textColor:"#FFF",fontSize:this.options.scaleFontSize,lineColor:"#212C30",gridLineWidth:1,'
            'gridLineColor:"#212C30",padding:0,fillColor:"#0B5877",textColor:this.options.tooltipFontColor,'
            'fillColor:"#2E3537",textColor:this.options.tooltipFontColor};'
            'var unit_scale="Bytes";unit_scale="KB";unit_scale="MB";unit_scale="GB";'
        )
        ru_fixture = (
            "Web_Title2=X\nWeb_Title=Y\ndualwan_failover_trigger=Условие Failover Trigge\n"
            "List_limit=Максимум :\ntraffic_analysis_noclients=Не клиента\n"
            "Apps=Apps\noption_both_direction=Both\noption_download=Download\noption_upload=Upload\n"
            "Traffic_Analyzer_monthly=Monthly Traffic\nTraffic_Analyzer_weekly=Weekly Traffic\n"
            "Traffic_Analyzer_note=Включите Статистика\n"
            "traffic_analysis_top5client_weekly=5 ежедневных клиентов\n"
            "traffic_analysis_noapps=Нет приложения\n"
        )
        orig_src, orig_ov, orig_as = ap.SRC, ap.OVERLAY, ap.ASSETS
        with tempfile.TemporaryDirectory() as td:
            try:
                ap.SRC = td
                ap.OVERLAY = os.path.join(PROJECT_ROOT, "overlay")
                ap.ASSETS = os.path.join(PROJECT_ROOT, "assets")
                w = os.path.join(td, "release/src/router/www")
                os.makedirs(w, exist_ok=True)
                def wr(name, content):
                    fp = os.path.join(w, name)
                    with open(fp, "w", encoding="utf-8", newline="\n") as f:
                        f.write(content)
                    return fp
                wr("index_style.css", "body{color:#fff;}\n")
                wr("state.js", "x=1;\n")
                wr("Main_Login.asp", '<html><head></head><body><div class="prod_madelName"><#Web_Title2#></div></body></html>')
                p_ru = wr("RU.dict", ru_fixture)
                p_ch = wr("chart.js", ch_fixture)
                p_ta = wr("TrafficAnalyzer_Statistic.asp", ta_fixture)
                ap.patch_www_sources()
                ta1 = read_utf8(p_ta)
                self.assertIn("STORM_TA_PATCH_V4", ta1)
                self.assertNotIn("STORM_TA_PATCH_V3", ta1)
                self.assertNotIn("STORM_TA_PATCH_V2", ta1)
                self.assertIn("animation:false,animateRotate:false,animateScale:false", ta1)
                self.assertNotIn("animationEasing:'easeOutQuart'", ta1)
                self.assertNotIn("69DAFE", ta1)
                self.assertIn("storm-ta-toolbar", ta1)
                self.assertIn("storm-ta-bottom-grid", ta1)
                self.assertIn("storm-ta-intro-btn", ta1)
                self.assertIn("storm-ta-clean-btn", ta1)
                self.assertIn("__STORM_REDRAW_TA_CHARTS", ta1)
                self.assertNotIn("background-color#1C2B32", ta1)
                self.assertNotIn(">Clients<", ta1)
                self.assertNotIn('value="Cancel"', ta1)
                self.assertNotIn('$("#introduce_demo").hover', ta1)
                self.assertNotIn("getClientCurrentName(mac); +", ta1)
                self.assertTrue(all(ord(c) < 128 for c in ta1))
                ch1 = read_utf8(p_ch)
                self.assertNotIn("#212C30", ch1)
                self.assertNotIn('textColor:"#FFF",fontSize:this.options.scaleFontSize', ch1)
                self.assertNotIn('unit_scale="Bytes"', ch1)
                self.assertNotIn('unit_scale="MB"', ch1)
                self.assertIn('var unit_scale="\\u0411";', ch1)
                self.assertIn('unit_scale="\\u041a\\u0411";', ch1)
                self.assertIn('unit_scale="\\u041c\\u0411";', ch1)
                self.assertIn('unit_scale="\\u0413\\u0411";', ch1)
                self.assertTrue(all(ord(c) < 128 for c in ch1))
                ru1 = read_utf8(p_ru)
                for expected in (
                    "Apps=Приложения",
                    "option_both_direction=Оба",
                    "Traffic_Analyzer_monthly=Ежемесячный трафик",
                    "Traffic_Analyzer_weekly=Еженедельный трафик",
                    "traffic_analysis_top5client_weekly=5 еженедельных клиентов",
                    "traffic_analysis_noapps=Нет приложений",
                ):
                    self.assertIn(expected, ru1)
                # Idempotency check
                ap.patch_www_sources()
                self.assertEqual(read_utf8(p_ta), ta1)
                self.assertEqual(read_utf8(p_ch), ch1)
                # V2 -> V3 -> V4 in-place upgrade check
                ta_v2 = ta1.replace("/* STORM_TA_PATCH_V4 */", "/* STORM_TA_PATCH_V2 */").replace(
                    "animation:false,animateRotate:false,animateScale:false",
                    "animationEasing:'easeOutQuart',animationSteps:40,animateScale:false",
                )
                wr("TrafficAnalyzer_Statistic.asp", ta_v2)
                ap.patch_www_sources()
                ta_up = read_utf8(p_ta)
                self.assertEqual(ta_up, ta1)
            finally:
                ap.SRC, ap.OVERLAY, ap.ASSETS = orig_src, orig_ov, orig_as

    def test_v30_no_merlin_dates_and_ui_polish(self):
        import importlib.util, tempfile
        ap_path = os.path.join(PROJECT_ROOT, "scripts/apply_storm_patches.py")
        spec = importlib.util.spec_from_file_location("apply_storm_patches_v30", ap_path)
        ap = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(ap)

        # 1. Zero user-visible Merlin/asuswrt-merlin in overlay files
        sc = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/STORM_Center.asp"))
        self.assertIn(EXPECTED_VER, sc)
        self.assertNotIn("merlin", sc.lower())

        ui_js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))
        self.assertIn(f'var STORM_VERSION = "{EXPECTED_VER}";', ui_js)
        for line in ui_js.splitlines():
            if any(k in line for k in ("Ядро ", "fw_note3", "Актуальные сборки STORM ASUS RT-87U основаны", "core-ver")):
                self.assertNotIn("asuswrt-merlin", line.lower(), f"Merlin branding in storm-ui.js: {line}")
                self.assertNotIn("merlin", line.lower(), f"Merlin branding in storm-ui.js: {line}")

        oc_boot = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-oc-boot"))
        self.assertIn(EXPECTED_VER, oc_boot)
        self.assertNotIn("merlin", oc_boot.lower())

        adblock = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-adblock"))
        for line in adblock.splitlines():
            if "log_msg" in line:
                self.assertNotIn("merlin", line.lower(), f"Merlin in storm-adblock log: {line}")
        game_boost = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-game-boost"))
        for line in game_boost.splitlines():
            if "log_msg" in line or "QDISC_ACTIVE=" in line:
                self.assertNotIn("merlin", line.lower(), f"Merlin in storm-game-boost: {line}")

        # 2. Daemon date formats unified to dd.MM.yyyy HH:mm
        st = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-speedtest"))
        nt = read_utf8(os.path.join(PROJECT_ROOT, "overlay/usr/sbin/storm-net-tools"))
        self.assertIn("'+%d.%m.%Y %H:%M'", st)
        self.assertIn("'+%d.%m.%Y %H:%M'", nt)

        # 3. storm-aurora.css polish rules & balanced braces
        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        self.assertEqual(css.count("{"), css.count("}"))
        for tok in ("#2f3e44", "#bwm-daily-grid", "#textarea"):
            self.assertIn(tok, css, f"Missing CSS polish rule {tok}")

        # 4. Patch www sources: state.js, FirmwareUpgrade, TA V3->V4 & fresh, tmhist, TrafficMonitor, showclock, WebHistory, AiProtection
        orig_src, orig_ov, orig_as = ap.SRC, ap.OVERLAY, ap.ASSETS
        with tempfile.TemporaryDirectory() as td:
            try:
                ap.SRC = td
                ap.OVERLAY = os.path.join(PROJECT_ROOT, "overlay")
                ap.ASSETS = os.path.join(PROJECT_ROOT, "assets")
                w = os.path.join(td, "release/src/router/www")
                os.makedirs(w, exist_ok=True)
                def wr(name, content):
                    fp = os.path.join(w, name)
                    with open(fp, "w", encoding="utf-8", newline="\n") as f:
                        f.write(content)
                    return fp

                wr("index_style.css", "body{color:#fff;}\n")
                wr("Main_Login.asp", '<html><head></head><body><div class="prod_madelName"><#Web_Title2#></div></body></html>')
                p_ru = wr("RU.dict", "Web_Title2=X\nWeb_Title=Y\ndualwan_failover_trigger=Условие Failover Trigge\nList_limit=Максимум :\ntraffic_analysis_noclients=Не клиента\nFW_updated=Updated\n")
                p_stj = wr(
                    "state.js",
                    'banner_code += \'<a href="https://www.asuswrt-merlin.net/" target="_blank"><img src="images/merlin-logo.png"></a>\';\n'
                    'function get_helplink(){\n\treturn "https://www.asuswrt-merlin.net/";\n}\n',
                )
                p_fw = wr(
                    "Advanced_FirmwareUpgrade_Content.asp",
                    'download_url = "https://www.asuswrt-merlin.net/download";\n'
                    '<li id="fw_note3">Get the latest firmware version from the download site at '
                    '<a style="color:#FFFFFF;" href="https://www.asuswrt-merlin.net/download/" target="_blank">'
                    'https://www.asuswrt-merlin.net/download/</a></li>\n'
                    'function transferTimeFormat(time){\n'
                    '\tvar date_format = "<#FW_updated#> : " + year + "/" + month + "/" + date + " " + hour + ":" + minute;\n'
                    '\treturn date_format;\n}\n',
                )
                ta_v3_fix = (
                    '/* STORM_TA_PATCH_V3 */\n'
                    'function load_time(){\n\t$(\'#datepicker\').val(month + "/" + date + "/" + year);\n}\n'
                    'function reg_dp(){\n\t$( "#datepicker" ).datepicker({\n\t\tonSelect: function(){}\n\t});\n}\n'
                    'function convertTime(t){\n\tJS_timeObj.setTime(t*1000);\n\treturn JS_timeObj.toString();\n}\n'
                    'function draw_flow(){\n\tlabels.unshift(month_temp + "/" + date_temp);\n\tlabels.unshift(month_temp + "/" + date_temp);\n}\n'
                )
                p_ta = wr("TrafficAnalyzer_Statistic.asp", ta_v3_fix)
                p_tmh = wr(
                    "tmhist.js",
                    "case 3:\n\t\treturn da.pad(2) + '.' + (mo + 1).pad(2) + '.' + yr;\n"
                    "function initDate(c){\n\tdateFormat = fixInt(cookie.get(c), 0, 3, 0)\n}\n",
                )
                dafm_html = (
                    "<select class='input_option' id='dafm'>\n"
                    "\t<option value=0 selected>yyyy-mm-dd</option>\n"
                    "\t<option value=1>mm-dd-yyyy</option>\n"
                    "\t<option value=2>mm, dd, yyyy</option>\n"
                    "\t<option value=3>dd.mm.yyyy</option>\n"
                    "</select>\n"
                )
                tm_files = {}
                tm_daily_chart = (
                    'Chart.defaults.global.defaultFontColor = "#CCC";\n'
                    'var barOptions = { scales: { xAxes: [{ gridLines: { display: false } }], yAxes: [{ gridLines: { color: "#282828" }, ticks: {} }] } };\n'
                    'function redraw(){\n\tbarLabels.unshift(months[ymd[1]] + \' \' + ymd[2]);\n\tdraw_chart();\n}\n'
                    'function draw_chart(){\n\tvar ctx = document.getElementById("chart").getContext("2d");\n\tmyBarChart = new Chart(ctx, { type: "bar", options: barOptions, data: {} });\n}\n'
                )
                tm_monthly_chart = (
                    'Chart.defaults.global.defaultFontColor = "#CCC";\n'
                    'function redraw(){\n\tbarLabels.unshift(months[mo] + \' \' + yr);\n\tdraw_chart();\n}\n'
                    'function draw_chart(){\n\tvar ctx = document.getElementById("chart").getContext("2d");\n'
                    '\tvar barOptions = { scales: { xAxes: [{ gridLines: { display: false } }], yAxes: [{ gridLines: { color: "#282828" }, scaleLabel: { display: true }, ticks: {} }] } };\n'
                    '\tmyBarChart = new Chart(ctx, { type: "bar", options: barOptions, data: {} });\n}\n'
                )
                for fn in (
                    "Main_TrafficMonitor_daily.asp",
                    "Main_TrafficMonitor_monthly.asp",
                    "Main_TrafficMonitor_devdaily.asp",
                    "Main_TrafficMonitor_devmonthly.asp",
                ):
                    if fn == "Main_TrafficMonitor_devdaily.asp":
                        prefix = "var dateFormat = 1;\n"
                    elif fn == "Main_TrafficMonitor_daily.asp":
                        prefix = tm_daily_chart
                    elif fn == "Main_TrafficMonitor_monthly.asp":
                        prefix = tm_monthly_chart
                    else:
                        prefix = ""
                    tm_files[fn] = wr(fn, prefix + dafm_html)
                sc_fix = (
                    "function showclock(){\n"
                    "\tJS_timeObj.setTime(systime_millsec);\n"
                    "\tJS_timeObj2 = JS_timeObj.toString();\n"
                    '\tJS_timeObj2 = JS_timeObj2.substring(0,3) + ", " +\n'
                    '\t\tJS_timeObj2.substring(4,10) + "  " +\n'
                    '\t\tcheckTime(JS_timeObj.getHours()) + ":" +\n'
                    '\t\tcheckTime(JS_timeObj.getMinutes()) + ":" +\n'
                    '\t\tcheckTime(JS_timeObj.getSeconds()) + "  " +\n'
                    "\t\tJS_timeObj.getFullYear();\n"
                    '\tdocument.getElementById("system_time").value = JS_timeObj2;\n}\n'
                )
                p_log = wr("Main_LogStatus_Content.asp", sc_fix)
                p_wa = wr("Advanced_WAdvanced_Content.asp", sc_fix)
                p_pc = wr("ParentalControl.asp", sc_fix)
                p_wh = wr(
                    "AdaptiveQoS_WebHistory.asp",
                    "function convertTime(t){\n"
                    "\tvar time = new Date();\n\tvar time_string = \"\";\n\ttime.setTime(t*1000);\n"
                    '\ttime_string = time.getFullYear() + "-" + (time.getMonth() + 1) + "-";\n'
                    '\ttime_string += "&nbsp&nbsp" + transform_time_format(time.getSeconds());\n'
                    "\treturn time_string;\n}\n",
                )
                p_ai = wr(
                    "AiProtection_HomeProtection.asp",
                    "function transferTimeFormat(time){\n"
                    '\tvar date_format = "Since " + year + "/" + month + "/" + date + " " + hour + ":" + minute;\n'
                    "\treturn date_format;\n}\n",
                )

                ap.patch_www_sources()
                stj1 = read_utf8(p_stj)
                self.assertNotIn("asuswrt-merlin", stj1.lower())
                self.assertIn('href="STORM_Center.asp"', stj1)
                self.assertIn('return "STORM_Center.asp";', stj1)

                fw1 = read_utf8(p_fw)
                self.assertNotIn("asuswrt-merlin", fw1.lower())
                self.assertIn('download_url = "STORM_Center.asp";', fw1)
                self.assertIn('<li id="fw_note3">&#', fw1)
                self.assertIn('var date_format = "<#FW_updated#>: " + date + "." + month + "." + year + " " + hour + ":" + minute;', fw1)
                self.assertTrue(all(ord(c) < 128 for c in fw1))

                ta1 = read_utf8(p_ta)
                self.assertIn("STORM_TA_PATCH_V4", ta1)
                self.assertNotIn("STORM_TA_PATCH_V3", ta1)
                self.assertIn('dateFormat: "dd.mm.yy"', ta1)
                self.assertIn('date + "." + month + "." + year', ta1)
                self.assertIn('_d + "." + _m + "." + JS_timeObj.getFullYear() + " " + _H + ":" + _M', ta1)
                self.assertIn('date_temp + "." + month_temp', ta1)
                self.assertNotIn('month_temp + "/" + date_temp', ta1)
                self.assertTrue(all(ord(c) < 128 for c in ta1))

                tmh1 = read_utf8(p_tmh)
                self.assertIn("dateFormat = fixInt(cookie.get(c), 0, 3, 3)", tmh1)
                self.assertIn("FW_updated=Обновлено", read_utf8(p_ru))
                tm_daily1 = read_utf8(tm_files["Main_TrafficMonitor_daily.asp"])
                tm_monthly1 = read_utf8(tm_files["Main_TrafficMonitor_monthly.asp"])
                for fn, fp in tm_files.items():
                    t_out = read_utf8(fp)
                    self.assertIn("<option value=3 selected>dd.MM.yyyy</option>", t_out, fn)
                    self.assertNotIn("value=0 selected", t_out, fn)
                    if fn == "Main_TrafficMonitor_devdaily.asp":
                        self.assertIn("var dateFormat = 3;", t_out)
                    if fn in ("Main_TrafficMonitor_daily.asp", "Main_TrafficMonitor_monthly.asp"):
                        self.assertIn("function stormTmChartTheme()", t_out, fn)
                        self.assertIn("window.__STORM_REDRAW_TM_CHARTS", t_out, fn)
                        self.assertIn('fontColor: isDay ? "#334155" : "#cbd5e1"', t_out, fn)
                        self.assertNotIn('defaultFontColor = "#CCC"', t_out, fn)
                        self.assertNotIn('color: "#282828"', t_out, fn)
                        self.assertTrue(all(ord(c) < 128 for c in t_out), fn)
                self.assertIn("ymd[2].pad(2) + '.' + (ymd[1] + 1).pad(2)", tm_daily1)
                self.assertNotIn("months[ymd[1]]", tm_daily1)
                self.assertIn("(mo + 1).pad(2) + '.' + yr", tm_monthly1)
                self.assertNotIn("months[mo]", tm_monthly1)

                log1 = read_utf8(p_log)
                for fp in (p_log, p_wa, p_pc):
                    s_out = read_utf8(fp)
                    self.assertIn('_stD + "." + _stM + "." + JS_timeObj.getFullYear() + " " + _stH + ":" + _stMin', s_out)
                    self.assertNotIn("substring(0,3)", s_out)
                    self.assertTrue(all(ord(c) < 128 for c in s_out))

                wh1 = read_utf8(p_wh)
                self.assertIn('transform_time_format(time.getDate()) + "." + transform_time_format(time.getMonth() + 1) + "." + time.getFullYear() + " " + transform_time_format(time.getHours()) + ":" + transform_time_format(time.getMinutes())', wh1)
                self.assertNotIn("getSeconds", wh1)
                self.assertNotIn("&nbsp&nbsp", wh1)

                ai1 = read_utf8(p_ai)
                self.assertIn('var date_format = "\\u0421 " + date + "." + month + "." + year + " " + hour + ":" + minute;', ai1)
                self.assertNotIn('"Since "', ai1)
                self.assertTrue(all(ord(c) < 128 for c in ai1))

                # Idempotency check across all newly patched files
                ap.patch_www_sources()
                self.assertEqual(read_utf8(p_stj), stj1)
                self.assertEqual(read_utf8(p_fw), fw1)
                self.assertEqual(read_utf8(p_ta), ta1)
                self.assertEqual(read_utf8(p_tmh), tmh1)
                self.assertEqual(read_utf8(tm_files["Main_TrafficMonitor_daily.asp"]), tm_daily1)
                self.assertEqual(read_utf8(tm_files["Main_TrafficMonitor_monthly.asp"]), tm_monthly1)
                self.assertEqual(read_utf8(p_log), log1)
                self.assertEqual(read_utf8(p_wh), wh1)
                self.assertEqual(read_utf8(p_ai), ai1)
            finally:
                ap.SRC, ap.OVERLAY, ap.ASSETS = orig_src, orig_ov, orig_as

    def test_v31_six_features_pack(self):
        import importlib.util, tempfile

        ap_path = os.path.join(PROJECT_ROOT, "scripts/apply_storm_patches.py")
        spec = importlib.util.spec_from_file_location("apply_storm_patches_v31", ap_path)
        ap = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(ap)
        self.assertEqual(ap.STORM_VER, EXPECTED_VER)

        new_19_keys = (
            "storm_adblock_bl",
            "storm_adblock_stats",
            "storm_vpn_wd_en",
            "storm_vpn_wd_host",
            "storm_vpn_wd_max",
            "storm_tg_en",
            "storm_tg_token",
            "storm_tg_chat",
            "storm_tg_ev_boot",
            "storm_tg_ev_wan",
            "storm_tg_ev_mac",
            "storm_tg_ev_temp",
            "storm_tg_ev_vpn",
            "storm_wol_hosts",
            "storm_reboot_en",
            "storm_reboot_days",
            "storm_reboot_hour",
            "storm_reboot_min",
            "storm_reboot_idle",
        )

        # 1. C patch upgrades & idempotency (defaults V5->V6, services V7->V8 + STORM_DNSMASQ_ADBLOCK_V2, web V3->V4)
        orig_src, orig_ov, orig_as = ap.SRC, ap.OVERLAY, ap.ASSETS
        with tempfile.TemporaryDirectory() as td:
            try:
                ap.SRC = td
                ap.OVERLAY = os.path.join(PROJECT_ROOT, "overlay")
                ap.ASSETS = os.path.join(PROJECT_ROOT, "assets")
                rdir = os.path.join(td, "release/src/router")
                for sub in ("shared", "rc", "httpd"):
                    os.makedirs(os.path.join(rdir, sub), exist_ok=True)

                def wr(rel, txt):
                    fp = os.path.join(rdir, rel)
                    with open(fp, "w", encoding="utf-8", newline="\n") as f:
                        f.write(txt)
                    return fp

                # defaults.c V5 -> V6
                p_df = wr(
                    "shared/defaults.c",
                    "#define CKN_STR2048 2048\n#define CKN_STR128 128\n#define CKN_STR64 64\n"
                    "#define CKN_STR16 16\n#define CKN_STR8 8\n#define CKN_STR4 4\n"
                    '\t/* STORM_DEFAULTS_PATCH_V3 */\n'
                    '\t{ "storm_wifi_region", "all", CKN_STR16, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 },\n'
                    '\t{ "storm_wifi_force40", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 },\n'
                    '\t/* STORM_DEFAULTS_PATCH_V4 */\n'
                    '\t{ "storm_dot_managed", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 },\n'
                    '\t/* STORM_DEFAULTS_PATCH_V5 */\n'
                    '\t{ "storm_iot_managed", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 },\n'
                    '\t{ "storm_iot_isolate", "1", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 },\n'
                    '\t{ "storm_cfe_0_ccode", "", CKN_STR16, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 },\n'
                    '\t{ "storm_cfe_0_regrev", "", CKN_STR16, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 },\n',
                )
                ap.patch_defaults_c()
                df1 = read_utf8(p_df)
                self.assertIn("/* STORM_DEFAULTS_PATCH_V6 */", df1)
                for k in new_19_keys:
                    self.assertIn(f'"{k}"', df1, f"Missing NVRAM default {k}")
                ap.patch_defaults_c()
                self.assertEqual(read_utf8(p_df), df1)

                # services.c V7 + STORM_DNSMASQ_ADBLOCK -> V8 + STORM_DNSMASQ_ADBLOCK_V2
                p_sv = wr(
                    "rc/services.c",
                    '\t/* STORM_DNSMASQ_ADBLOCK */\n'
                    '\tif (nvram_match("storm_adblock_en", "1") && f_exists("/tmp/storm_adblock.hosts"))\n'
                    '\t\tfprintf(fp, "addn-hosts=/tmp/storm_adblock.hosts\\n");\n'
                    '\tappend_custom_config("dnsmasq.conf",fp);\n'
                    '/* STORM_SERVICES_HELPER_V6 */\n'
                    'int\nstart_services(void)\n{\n'
                    '\t/* STORM_SERVICES_PATCH_V7 */\n'
                    '\tif (f_exists("/tmp/.storm_dns_need_rc")) { unlink("/tmp/.storm_dns_need_rc"); }\n'
                    '\trun_custom_script("services-start", 0, NULL, NULL);\n}\n'
                    '\telse if (!strcmp(script, "storm_oc_reboot"))\n{\n}\n'
                    '\telse if (!strcmp(script, "storm_all"))\n{\n'
                    '\t\tif (f_exists("/tmp/.storm_dns_need_rc")) { unlink("/tmp/.storm_dns_need_rc"); }\n}\n'
                    '\telse\n\t{\n\t\tfprintf(stderr, "x");\n\t}\n',
                )
                ap.patch_services_c()
                sv1 = read_utf8(p_sv)
                for tok in (
                    "/* STORM_DNSMASQ_ADBLOCK_V3 */",
                    'nvram_match("storm_adblock_stats", "1")',
                    'fprintf(fp, "log-queries\\n");',
                    'fprintf(fp, "log-facility=/tmp/storm_adblock_dns.log\\n");',
                    'fprintf(fp, "log-async=25\\n");',
                    "/* STORM_SERVICES_PATCH_V8 */",
                    'eval("/usr/sbin/storm-vpn-director", "watchdog-schedule");',
                    'eval("/usr/sbin/storm-ops", "schedule");',
                    'system("/usr/sbin/storm-alerts boot </dev/null >/dev/null 2>&1 &");',
                    'eval("/usr/sbin/storm-alerts", "status");',
                ):
                    self.assertIn(tok, sv1, f"Missing services.c v8 token: {tok}")
                ap.patch_services_c()
                self.assertEqual(read_utf8(p_sv), sv1)

                # web.c V3 -> V4
                p_wc = wr(
                    "httpd/web.c",
                    '/* STORM_WEB_CMD_POST_V1 */\n'
                    '/* STORM_WEB_PATCH_V3 */\n'
                    '/* STORM_WEB_TELEMETRY_V3 */\n'
                    'static int ej_storm_telemetry(void) { return 0; }\n'
                    'struct ej_handler ej_handlers[] = {\n'
                    '\t{ "storm_cmd.asp", "application/json", no_cache_IE7, do_storm_cmd_post, do_ej, do_auth },\n'
                    '\t{ "**.webp", "image/webp", cache_object, NULL, do_file, NULL },\n'
                    '};\n',
                )
                ap.patch_web_c()
                wc1 = read_utf8(p_wc)
                for tok in (
                    "/* STORM_WEB_PATCH_V4 */",
                    "/* STORM_WEB_TELEMETRY_V4 */",
                    "storm_is_pause_arg",
                    "/tmp/storm_alerts.json",
                    "/tmp/storm_ops.json",
                    "/tmp/storm_vpn_wd.json",
                    '"alert_test"',
                    '"adblock_stats"',
                    '"vpn_wd_check"',
                    '"client_pause"',
                    '"client_unpause"',
                ):
                    self.assertIn(tok, wc1, f"Missing web.c v4 token: {tok}")
                ap.patch_web_c()
                self.assertEqual(read_utf8(p_wc), wc1)
            finally:
                ap.SRC, ap.OVERLAY, ap.ASSETS = orig_src, orig_ov, orig_as

        # 2. All 13 daemons + storm-lib.sh invariants & security checks
        sbin = os.path.join(PROJECT_ROOT, "overlay/usr/sbin")
        all_13 = (
            "storm-oc-boot", "storm-oc-apply", "storm-thermal-guard",
            "storm-dualwan-guard", "storm-net-tune", "storm-vpn-director",
            "storm-adblock", "storm-speedtest", "storm-game-boost",
            "storm-iot-led", "storm-net-tools", "storm-alerts", "storm-ops",
        )
        bin_re = re.compile(r"(^|[;&|`(\s])(timeout|mktemp)\s")
        curl_k_re = re.compile(r"\bcurl\b[^\n#]*(?:\s--insecure\b|\s-[A-Za-z]*k(?:\s|$))")
        for fn in (*all_13, "storm-lib.sh"):
            p = os.path.join(sbin, fn)
            self.assertTrue(os.path.exists(p), f"Missing {fn}")
            with open(p, "rb") as fh:
                raw = fh.read()
            self.assertNotIn(b"\r\n", raw, f"CRLF in {fn}")
            txt = raw.decode("utf-8", errors="replace")
            if fn != "storm-lib.sh":
                self.assertTrue(txt.startswith("#!/bin/sh\n"), f"{fn} missing #!/bin/sh")
            for bad in FORBIDDEN_DASHES:
                self.assertNotIn(bad, txt, f"Forbidden dash {hex(ord(bad))} in {fn}")
            for ln in txt.splitlines():
                s = ln.lstrip()
                if not s or s.startswith("#"):
                    continue
                self.assertIsNone(re.search(r"\bconntrack\s+-F\b", s), f"conntrack -F in {fn}: {s}")
                self.assertIsNone(bin_re.search(s), f"timeout/mktemp in {fn}: {s}")
                self.assertIsNone(curl_k_re.search(s), f"insecure curl flag in {fn}: {s}")

        # storm-alerts uses -K config file (never leaks token on curl argv)
        alerts_txt = read_utf8(os.path.join(sbin, "storm-alerts"))
        self.assertIn('-K "$CFG_TMP"', alerts_txt)
        self.assertNotIn("api.telegram.org/bot", alerts_txt.split("curl", 1)[-1].split("\n", 1)[0])
        self.assertNotIn("merlin", alerts_txt.lower())
        ops_txt = read_utf8(os.path.join(sbin, "storm-ops"))
        self.assertNotIn("merlin", ops_txt.lower())

        # No `service` call in restore_blocks() of storm-net-tools
        nt_txt = read_utf8(os.path.join(sbin, "storm-net-tools"))
        m_rb = re.search(r"restore_blocks\(\)\s*\{[\s\S]*?\n\}", nt_txt)
        self.assertIsNotNone(m_rb, "restore_blocks() not found in storm-net-tools")
        for ln in m_rb.group(0).splitlines():
            s = ln.lstrip()
            if s.startswith("#"):
                continue
            self.assertIsNone(re.search(r"\bservice\s+", s), f"service call in restore_blocks(): {s}")
            self.assertNotIn("nvram commit", s)

        # No `service` call in storm-vpn-director normal firewall/routing path (outside watchdog)
        vd_txt = read_utf8(os.path.join(sbin, "storm-vpn-director"))
        wd_idx = vd_txt.find('"watchdog")')
        if wd_idx == -1:
            wd_idx = vd_txt.find("watchdog)")
        self.assertGreater(wd_idx, 0, "watchdog branch not found in storm-vpn-director")
        # Extract body after watchdog branch finishes (look for next major firewall section)
        vd_non_wd = re.sub(r"\bwatchdog\)\s*[\s\S]*?exit 0\s*\n\s*;;", "", vd_txt, count=1)
        self.assertNotEqual(vd_non_wd, vd_txt, "Failed to isolate watchdog branch in storm-vpn-director")
        for ln in vd_non_wd.splitlines():
            s = ln.lstrip()
            if s.startswith("#"):
                continue
            self.assertIsNone(re.search(r"\bservice\s+", s), f"service call outside watchdog in storm-vpn-director: {s}")
            self.assertNotIn("nvram commit", s)

        # 3. STORM_Center.asp UI sections, 19 NVRAM keys wired in BOTH saveStormSettings & saveIotWifiOnly, profile export allowlist
        asp = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/STORM_Center.asp"))
        self.assertNotIn("merlin", asp.lower())
        for bad in FORBIDDEN_DASHES:
            self.assertNotIn(bad, asp, f"Forbidden dash {hex(ord(bad))} in STORM_Center.asp")
        for ui_tok in (
            "vpn_wd_badge",
            "ab_wl_chips",
            "ab_bl_chips",
            "adblock_top_tbody",
            "storm-pause-sel",
            "wol_tbody",
            "tg_badge",
            "reboot_badge",
            "f_profile_import",
            "STORM_PROFILE_KEYS",
            "STORM_PROFILE_IO",
        ):
            self.assertIn(ui_tok, asp, f"Missing v31 UI token {ui_tok} in STORM_Center.asp")

        m_save = re.search(r"function saveStormSettings\b[\s\S]*?\n\}", asp)
        m_iot = re.search(r"function saveIotWifiOnly\b[\s\S]*?\n\}", asp)
        self.assertIsNotNone(m_save, "saveStormSettings not found")
        self.assertIsNotNone(m_iot, "saveIotWifiOnly not found")
        for k in new_19_keys:
            self.assertRegex(asp, rf'<input[^>]*type="hidden"[^>]*name="{re.escape(k)}"', f"Missing hidden input {k}")
            self.assertIn(k, m_save.group(0), f"{k} missing in saveStormSettings")
            self.assertIn(k, m_iot.group(0), f"{k} missing in saveIotWifiOnly")

        m_pk = re.search(r"var\s+STORM_PROFILE_KEYS\s*=\s*\[([\s\S]*?)\];", asp)
        self.assertIsNotNone(m_pk, "STORM_PROFILE_KEYS not found")
        pk_keys = re.findall(r'"(storm_[a-z0-9_]+)"', m_pk.group(1))
        self.assertNotIn("storm_tg_token", pk_keys, "Secret storm_tg_token must NOT be in STORM_PROFILE_KEYS")
        self.assertNotIn("storm_iot_key", pk_keys, "Secret storm_iot_key must NOT be in STORM_PROFILE_KEYS")
        self.assertGreaterEqual(len(pk_keys), 40, f"Unexpected STORM_PROFILE_KEYS count: {len(pk_keys)}")

    def test_v32_hardening_and_hygiene(self):
        import importlib.util, tempfile

        # 1. All 14 scripts in overlay/usr/sbin/ have (EXPECTED_VER) in header line 2
        sbin = os.path.join(PROJECT_ROOT, "overlay/usr/sbin")
        scripts = sorted(os.listdir(sbin))
        self.assertEqual(len(scripts), 14, f"Expected 14 scripts in overlay/usr/sbin, found {scripts}")
        for fn in scripts:
            lines = read_utf8(os.path.join(sbin, fn)).splitlines()
            self.assertGreaterEqual(len(lines), 2, fn)
            self.assertIn(f"({EXPECTED_VER})", lines[1], f"Stale header version in {fn}: {lines[1]}")
            self.assertNotIn("(1.0.28)", lines[1], f"Stale 1.0.28 header in {fn}")
            self.assertNotIn("(1.0.31)", lines[1], f"Stale 1.0.31 header in {fn}")

        # 2. Legacy fonts removed & helper scripts are safe/portable
        fonts_dir = os.path.join(PROJECT_ROOT, "assets/fonts")
        font_files = sorted(os.listdir(fonts_dir))
        for fn in font_files:
            self.assertIsNone(re.match(r"^(inter|jetbrains-mono)-.*\.woff2$", fn, re.I), f"Legacy font remains: {fn}")
        self.assertIn("century-gothic-regular.woff2", font_files)
        self.assertIn("century-gothic-bold.woff2", font_files)

        ff = read_utf8(os.path.join(PROJECT_ROOT, "scripts/fetch_fonts.py"))
        self.assertNotIn("fonts.googleapis.com", ff)
        self.assertIn("--prune-legacy", ff)
        self.assertIn("century-gothic-regular.woff2", ff)
        self.assertIn("century-gothic-bold.woff2", ff)
        self.assertNotIn("for f in os.listdir(FONTS_DIR):\n        os.remove(", ff)

        bba = read_utf8(os.path.join(PROJECT_ROOT, "scripts/build_brand_assets.py"))
        self.assertNotIn(r"C:\Users", bba)
        self.assertIn("storm_rt87u_icon_master.jpg", bba)
        self.assertIn("Century Gothic", bba)
        self.assertIn('newline="\\n"', bba)

        # 3. README.md synced (icon, badges, Century Gothic, 13 daemons + storm-lib.sh, storm-alerts, storm-ops, zero version numbers)
        readme = read_utf8(os.path.join(PROJECT_ROOT, "README.md"))
        for tok in ('<img src="assets/icon.png"', '<h1 align="center">STORM ASUS RT-87U</h1>', "Century Gothic", "storm-alerts", "storm-ops", "storm-lib.sh", "/tmp/storm_adblock_dns.log", "sync-ks6"):
            self.assertIn(tok, readme, f"Missing in README.md: {tok}")
        self.assertNotIn("**Inter**", readme)
        self.assertNotIn("**JetBrains Mono**", readme)
        self.assertNotIn("11 системных демонов", readme)

        # 4. build_in_docker.sh supports --clean-upstream and CLEAN_UPSTREAM with LF
        with open(os.path.join(PROJECT_ROOT, "scripts/build_in_docker.sh"), "rb") as fh:
            bsh_raw = fh.read()
        self.assertNotIn(b"\r\n", bsh_raw)
        bsh = bsh_raw.decode("utf-8")
        self.assertIn("--clean-upstream", bsh)
        self.assertIn("--clean-upstream=full", bsh)
        self.assertIn("CLEAN_UPSTREAM", bsh)

        # 5. apply_storm_patches.py upgrades STORM_DNSMASQ_ADBLOCK_V2 -> V3 idempotently
        ap_path = os.path.join(PROJECT_ROOT, "scripts/apply_storm_patches.py")
        spec = importlib.util.spec_from_file_location("apply_storm_patches_v32", ap_path)
        ap = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(ap)
        self.assertEqual(ap.STORM_VER, EXPECTED_VER)

        orig_src, orig_ov, orig_as = ap.SRC, ap.OVERLAY, ap.ASSETS
        with tempfile.TemporaryDirectory() as td:
            try:
                ap.SRC = td
                ap.OVERLAY = os.path.join(PROJECT_ROOT, "overlay")
                ap.ASSETS = os.path.join(PROJECT_ROOT, "assets")
                rc_dir = os.path.join(td, "release/src/router/rc")
                os.makedirs(rc_dir, exist_ok=True)
                p_sv = os.path.join(rc_dir, "services.c")
                v2_src = (
                    '\t/* STORM_DNSMASQ_ADBLOCK_V2 */\n'
                    '\tif (nvram_match("storm_adblock_en", "1")) {\n'
                    '\t\tif (f_exists("/tmp/storm_adblock.hosts"))\n'
                    '\t\t\tfprintf(fp, "addn-hosts=/tmp/storm_adblock.hosts\\n");\n'
                    '\t\tif (nvram_match("storm_adblock_stats", "1"))\n'
                    '\t\t\tfprintf(fp, "log-queries\\n");\n'
                    '\t}\n'
                    '\tappend_custom_config("dnsmasq.conf",fp);\n'
                    '/* STORM_SERVICES_HELPER_V6 */\n'
                    'int\nstart_services(void)\n{\n'
                    '\t/* STORM_SERVICES_PATCH_V8 */\n'
                    '\teval("/usr/sbin/storm-vpn-director", "watchdog-schedule");\n'
                    '\teval("/usr/sbin/storm-ops", "schedule");\n'
                    '\teval("/usr/sbin/storm-alerts", "status");\n'
                    '\tif (f_exists("/tmp/.storm_dns_need_rc")) { unlink("/tmp/.storm_dns_need_rc"); }\n'
                    '\trun_custom_script("services-start", 0, NULL, NULL);\n}\n'
                    '\telse if (!strcmp(script, "storm_oc_reboot"))\n{\n}\n'
                    '\telse if (!strcmp(script, "storm_all"))\n{\n'
                    '\tif (f_exists("/tmp/.storm_dns_need_rc")) { unlink("/tmp/.storm_dns_need_rc"); }\n}\n'
                    '\telse\n\t{\n\t\tfprintf(stderr, "unrecognized");\n\t}\n'
                )
                with open(p_sv, "w", encoding="utf-8", newline="\n") as f:
                    f.write(v2_src)
                ap.patch_services_c()
                sv_out = read_utf8(p_sv)
                self.assertIn("/* STORM_DNSMASQ_ADBLOCK_V3 */", sv_out)
                self.assertIn('fprintf(fp, "log-facility=/tmp/storm_adblock_dns.log\\n");', sv_out)
                self.assertIn('fprintf(fp, "log-async=25\\n");', sv_out)
                ap.patch_services_c()
                self.assertEqual(read_utf8(p_sv), sv_out)
            finally:
                ap.SRC, ap.OVERLAY, ap.ASSETS = orig_src, orig_ov, orig_as

        # 6. storm-adblock bounded dedicated DNS log & rotation invariants
        ab = read_utf8(os.path.join(sbin, "storm-adblock"))
        for tok in (
            "/tmp/storm_adblock_dns.log",
            "rotate_dns_log",
            "log-rotate)",
            "secure_dns_log_perms",
            "chmod 640",
            "kill -USR2",
            "storm_adblock_log",
        ):
            self.assertIn(tok, ab, f"Missing in storm-adblock: {tok}")
        self.assertGreaterEqual(ab.count("cru a storm_adblock_log"), 2)
        self.assertGreaterEqual(ab.count("cru d storm_adblock_log"), 4)

        # 7. storm-vpn-director multi-source IPv6 Kill Switch & sync-ks6 invariants
        vd = read_utf8(os.path.join(sbin, "storm-vpn-director"))
        for tok in (
            "dnsmasq.leases",
            "dhcp_staticlist",
            "IPMAC_CACHE",
            "cache_ip_mac",
            'if [ "${1:-}" = "sync-ks6" ] || [ "${1:-}" = "dhcp-event" ]; then',
            "storm_vpn_ks6",
            '_KMAC="$(resolve_mac_for_ip "$KSRC")"',
        ):
            self.assertIn(tok, vd, f"Missing in storm-vpn-director: {tok}")
        self.assertNotIn('_KMAC="$(resolve_mac_for_ip "$_KSRC")"', vd)
        self.assertNotIn('printf \'%s\\n\' "$(strip_spaces "$KS_SRCS")"', vd)
        vd_non_wd = re.sub(r"\bwatchdog\)\s*[\s\S]*?exit 0\s*\n\s*;;", "", vd, count=1)
        for ln in vd_non_wd.splitlines():
            s = ln.lstrip()
            if s.startswith("#"):
                continue
            self.assertIsNone(re.search(r"\bservice\s+", s), f"service call outside watchdog: {s}")
            self.assertNotIn("nvram commit", s)


    def test_v34_council_36_hardening(self):
        import contextlib, importlib.util, io, tempfile

        sbin = os.path.join(PROJECT_ROOT, "overlay/usr/sbin")

        # 1. Phase 1: storm-lib.sh atomic lock (never steals live PID), spawn_detached, nvram_safe_commit, storm_ca_file
        lib = read_utf8(os.path.join(sbin, "storm-lib.sh"))
        for tok in ("spawn_detached()", "atomic_write()", "storm_ca_file()", "nvram_usage_stats()", "nvram_safe_commit()", "skipping steal", "pid.tmp"):
            self.assertIn(tok, lib, f"Missing in storm-lib.sh: {tok}")

        # OC boot clears storm_oc_boot_pending even if T_NOW <= 0 after 90s uptime + verify PID lock
        ocb = read_utf8(os.path.join(sbin, "storm-oc-boot"))
        self.assertIn("VERIFY_PID_FILE", ocb)
        self.assertIn("storm_schema_ver", ocb)
        self.assertIn("prevent false rollback", ocb)
        self.assertNotIn("keeping storm_oc_boot_pending=1", ocb)
        oca = read_utf8(os.path.join(sbin, "storm-oc-apply"))
        self.assertIn("VERIFY_PID_FILE", oca)
        self.assertIn("acquire_lock oc_mgr", oca)

        # Thermal Guard: txpwr1 -1 reset, QTN region=all set_tx_power, TTL<=60s, backoff, spawn_detached, actual_mhz
        tg = read_utf8(os.path.join(sbin, "storm-thermal-guard"))
        for tok in ("QTN_TEMP_TTL=60", "QTN_BACKOFF", "QTN_RPC_LOG", "spawn_detached", '"actual_mhz":', '"oc_pending_reboot":', '"nvram_free_bytes":', 'WIFI_REG="$(nvram get storm_wifi_region'):
            self.assertIn(tok, tg, f"Missing in storm-thermal-guard: {tok}")

        # 2. Phase 2: VPN BLOCK chain before tun1+ RETURN, norm_cidr_token, V6_GUARD_SRCS, DualWAN 3-ping + USB reset, AdBlock pre-create + NTP/CA, GameBoost decoupled OpenNAT, Speedtest policy routing
        vd = read_utf8(os.path.join(sbin, "storm-vpn-director"))
        self.assertIn("STORM_VPN_BLOCK", vd)
        self.assertIn("norm_cidr_token()", vd)
        self.assertIn("V6_GUARD_SRCS", vd)
        self.assertIn("--dport 853 -j DROP", vd)
        self.assertLess(vd.find("iptables -A STORM_VPN_BLOCK"), vd.find("iptables -A STORM_VPN_KS -s"))

        dw = read_utf8(os.path.join(sbin, "storm-dualwan-guard"))
        for tok in ("acquire_lock dualwan_start", "ping -I \"$IFACE\" -c 3 -W 2", "reset_usb_device_driver()", "pidof pppd", "spawn_detached"):
            self.assertIn(tok, dw, f"Missing in storm-dualwan-guard: {tok}")

        ab = read_utf8(os.path.join(sbin, "storm-adblock"))
        for tok in ("storm_ca_file", "--proto =https --proto-redir =https --tlsv1.2", "ntp_ready", '[ -e "$DNS_LOG_DEFAULT" ] || : > "$DNS_LOG_DEFAULT"'):
            self.assertIn(tok, ab, f"Missing in storm-adblock: {tok}")

        gb = read_utf8(os.path.join(sbin, "storm-game-boost"))
        self.assertIn('if [ -n "$NAT_RULES" ]; then', gb)
        self.assertIn('if [ "$EN" = "1" ] && [ "$QOS_EN" != "1" ]; then', gb)
        self.assertIn("modprobe sch_fq_codel", gb)

        st = read_utf8(os.path.join(sbin, "storm-speedtest"))
        for tok in ("ST_RULE_PRIO=", "WAN_TBL=", "storm_ca_file", "--proto =https --proto-redir =https --tlsv1.2"):
            self.assertIn(tok, st, f"Missing in storm-speedtest: {tok}")

        # 3. Phase 3: IoT L2/L3 FORWARD isolation + iot_key_set + QTN LED sync, net-tools lock + pause_tick restore, alerts queue + TLS, ops LAA + RMA bundle
        iot = read_utf8(os.path.join(sbin, "storm-iot-led"))
        for tok in ("STORM_IOT_FWD", "STORM_IOT_FWD4", "STORM_IOT_FWD6", "sync_qtn_led", '"iot_key_set":', "WAN0_IP"):
            self.assertIn(tok, iot, f"Missing in storm-iot-led: {tok}")

        nt = read_utf8(os.path.join(sbin, "storm-net-tools"))
        self.assertIn("acquire_lock net_tools_block 50", nt)
        self.assertIn('cru a storm_pause_tick', nt)

        al = read_utf8(os.path.join(sbin, "storm-alerts"))
        for tok in ("QUEUE_FILE=", "flush-queue)", "storm_ca_file", "--proto =https --proto-redir =https --tlsv1.2", '"queued":'):
            self.assertIn(tok, al, f"Missing in storm-alerts: {tok}")

        ops = read_utf8(os.path.join(sbin, "storm-ops"))
        for tok in ("CAP_TMP=", "storm_oc_boot_pending", "/^.[2367ABEF]:/", "write_arch_health()", "build_rma_bundle()", "diag-bundle)", "[REDACTED]"):
            self.assertIn(tok, ops, f"Missing in storm-ops: {tok}")

        # 4. Phase 5: WebUI zero plaintext secret exposure, early theme, SVG meet, EN mode guard, CSS --storm-btn-bg
        asp = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/STORM_Center.asp"))
        self.assertNotIn('nvram_char_to_ascii("", "storm_tg_token")', asp)
        self.assertNotIn('nvram_char_to_ascii("", "storm_iot_key")', asp)
        self.assertIn('id="storm-early-theme"', asp)
        self.assertIn('preserveAspectRatio="xMidYMid meet"', asp)
        self.assertNotIn('preserveAspectRatio="none"', asp)
        self.assertIn("kv_nvram", asp)
        self.assertIn("rma_bundle_dl", asp)
        self.assertIn("diag_bundle", asp)
        self.assertIn("t.w24_warn || 90", asp)

        ui_js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))
        self.assertNotIn("Кабinet", ui_js)
        self.assertIn("isEnglishUi()", ui_js)
        self.assertIn("broadcastTelemetryToIframes", ui_js)
        self.assertIn("STORM_TELEM", ui_js)
        self.assertNotIn('preserveAspectRatio="none"', ui_js)

        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        self.assertEqual(css.count("{"), css.count("}"))
        self.assertIn(".storm-theme-chip.active {\n  background: var(--storm-btn-bg);", css)

        # 5. Phase 6: Supply-chain pins, <tspan> SVG wordmark, docs, legal & bump_version.py
        esb = read_utf8(os.path.join(PROJECT_ROOT, "scripts/extract_stock_blobs.py"))
        self.assertIn("EXPECTED_ZIP_SHA256", esb)
        self.assertIn("EXPECTED_TRX_SHA256", esb)
        self.assertIn("EXPECTED_TRX_CRC32", esb)

        ib = read_utf8(os.path.join(PROJECT_ROOT, "scripts/integrate_382_blobs.py"))
        self.assertIn("manifest_sha256", ib)
        self.assertIn("if not ref_vermagic:", ib)

        svg = read_utf8(os.path.join(PROJECT_ROOT, "assets/storm_logo.svg"))
        self.assertIn("<tspan", svg)
        self.assertEqual(svg.count("<text "), 1)

        readme = read_utf8(os.path.join(PROJECT_ROOT, "README.md"))
        self.assertIn("GitHub Releases", readme)
        self.assertIn("Get-FileHash -Algorithm SHA256", readme)
        self.assertIn("clkfreq=1000,800", readme)
        self.assertTrue(os.path.isfile(os.path.join(PROJECT_ROOT, "LICENSE")))
        self.assertTrue(os.path.isfile(os.path.join(PROJECT_ROOT, "THIRD-PARTY-NOTICES.md")))
        self.assertTrue(os.path.isfile(os.path.join(PROJECT_ROOT, "scripts/bump_version.py")))

        # 6. Silent idempotency check of upgraded C patchers in apply_storm_patches.py (defaults, web, init-broadcom, init, qtn, qtn_monitor, Makefile)
        ap_path = os.path.join(PROJECT_ROOT, "scripts/apply_storm_patches.py")
        spec = importlib.util.spec_from_file_location("apply_storm_patches_v34", ap_path)
        ap = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(ap)
        orig_src, orig_ov, orig_as = ap.SRC, ap.OVERLAY, ap.ASSETS
        with tempfile.TemporaryDirectory() as td:
            try:
                ap.SRC = td
                ap.OVERLAY = os.path.join(PROJECT_ROOT, "overlay")
                ap.ASSETS = os.path.join(PROJECT_ROOT, "assets")
                rdir = os.path.join(td, "release/src/router")
                for sub in ("shared", "rc/sysdeps/qtn", "httpd", "www"):
                    os.makedirs(os.path.join(rdir, sub), exist_ok=True)
                p_def = os.path.join(rdir, "shared/defaults.c")
                with open(p_def, "w", encoding="utf-8", newline="\n") as f:
                    f.write('{ "jffs2_scripts", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 },\n'
                            '{ "jffs2_format", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 },\n#endif\n')
                p_web = os.path.join(rdir, "httpd/web.c")
                with open(p_web, "w", encoding="utf-8", newline="\n") as f:
                    f.write('static void do_html_get(char *url, int len, char *boundary){}\n'
                            'struct ej_handler ej_handlers[] = {\n};\n'
                            'struct mime_handler mime_handlers[] = {\n};\n'
                            '{ "images/New_ui/icon_titleName.png", MIME_EXCEPTION_MAINPAGE},\n')
                p_mk = os.path.join(rdir, "Makefile")
                with open(p_mk, "w", encoding="utf-8", newline="\n") as f:
                    f.write('\t@$(SRCBASE)/ctools/mksquashfs $(TARGETDIR) $(PLATFORMDIR)/target.image -all-root -noappend -Xbcj arm,armthumb\n')

                buf = io.StringIO()
                with contextlib.redirect_stdout(buf):
                    ap.patch_defaults_c()
                    d1 = read_utf8(p_def)
                    ap.patch_defaults_c()
                    self.assertEqual(read_utf8(p_def), d1)
                    self.assertIn("/* STORM_DEFAULTS_PATCH_V7 */", d1)
                    self.assertIn('"storm_schema_ver"', d1)

                    ap.patch_web_c()
                    w1 = read_utf8(p_web)
                    ap.patch_web_c()
                    self.assertEqual(read_utf8(p_web), w1)
                    self.assertIn("char chunk[1025];", w1)
                    self.assertIn("errno == EINTR", w1)
                    self.assertIn('"diag_bundle"', w1)
                    self.assertIn('"storm_rma_bundle.tar.gz"', w1)
                    self.assertIn("fread(post_buf + got", w1)

                    ap.patch_router_makefile()
                    m1 = read_utf8(p_mk)
                    ap.patch_router_makefile()
                    self.assertEqual(read_utf8(p_mk), m1)
                    self.assertIn("storm_rma_bundle.tar.gz", m1)
                    self.assertIn("rm -rf $(TARGETDIR)/usr/sbin/storm-*", m1)
            finally:
                ap.SRC, ap.OVERLAY, ap.ASSETS = orig_src, orig_ov, orig_as

    def test_v35_storm_team_hyper_velvet_and_hardening(self):
        import importlib.util, json, pathlib

        # 1. STORM TEAM v7.0 workspace plugin & design parity manifest exist and are consistent
        p_json = pathlib.Path(PROJECT_ROOT) / ".agents" / "plugins" / "storm-team-asus-rt87u" / "plugin.json"
        self.assertTrue(p_json.is_file(), "Missing workspace plugin storm-team-asus-rt87u/plugin.json")
        agents_dir = p_json.parent / "agents"
        self.assertGreaterEqual(len(list(agents_dir.glob("asus-rt87u-*.md"))), 53)
        parity = json.loads((pathlib.Path(PROJECT_ROOT) / ".agents" / "storm_design_parity.json").read_text(encoding="utf-8"))
        self.assertEqual(parity["design_system_version"], "5.0.0")

        # 2. STORM HYPER VELVET 2.0.0 CSS/JS/ASP invariants (zero inline linearGradient, 11 --ico-*, uniform icon grid, 11 fonts, collapsible sidebar)
        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        ui_js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))
        uig_js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-uniform-icon-grid.js"))
        asp = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/STORM_Center.asp"))
        lcss = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-login.css"))

        for tok in ("--f-width: 1px", ".hv-field-label", ".hv-icon-grid", "#btnToggleSidebar", "#appearancePreview", ".guide-shell", "--ico-violet:", "--ico-rose:"):
            self.assertIn(tok, css, f"Missing HYPER VELVET CSS token: {tok}")
        self.assertIn("prefers-reduced-motion", lcss)
        self.assertIn("forced-colors", lcss)
        self.assertIn("StormUniformIconGrid", uig_js)
        self.assertIn("WARHAMMER 40K", ui_js)
        self.assertIn("btnToggleSidebar", ui_js)
        self.assertNotIn("<linearGradient", ui_js, "Inline <linearGradient> forbidden in storm-ui.js")
        self.assertNotIn("<linearGradient", asp, "Inline <linearGradient> forbidden in STORM_Center.asp")
        self.assertIn("storm-uniform-icon-grid.js", asp)
        self.assertIn("appearancePreview", asp)
        self.assertIn("guide-shell", asp)
        self.assertNotIn("(нужен ребут)", asp)
        self.assertNotIn("(своб. ", asp)
        self.assertNotIn("merlin", asp.lower())

        # 3. Wave B Daemon security & stability fixes
        sbin = os.path.join(PROJECT_ROOT, "overlay/usr/sbin")
        lib = read_utf8(os.path.join(sbin, "storm-lib.sh"))
        self.assertIn('echo "-1 0"', lib)
        self.assertIn('if [ "$_LMODE" = "nowait" ]; then', lib)

        ops = read_utf8(os.path.join(sbin, "storm-ops"))
        self.assertIn("[REDACTED-PEM]", ops)
        self.assertNotIn("IGNORECASE=1", ops)
        self.assertIn("acquire_lock diag_bundle", ops)
        self.assertIn("chmod 600", ops)
        self.assertIn("checksums.sha256", ops)

        tg = read_utf8(os.path.join(sbin, "storm-thermal-guard"))
        self.assertIn('wl -i "$IF24" pwr_percent "$WL0_TXP"', tg)
        self.assertIn("THROTTLE/EMERGENCY stepped down to COOLING", tg)
        self.assertIn("RADIO_EMERG=105", tg)
        self.assertIn("PREV_QTN_READY", tg)

        ob = read_utf8(os.path.join(sbin, "storm-oc-boot"))
        self.assertIn("VERIFY_PID=$!", ob)
        self.assertNotIn('echo $$ > "$VERIFY_PID_FILE"', ob)
        self.assertIn("trap 'release_lock oc_mgr' INT TERM EXIT", ob)

        oa = read_utf8(os.path.join(sbin, "storm-oc-apply"))
        self.assertIn("trap 'release_lock oc_mgr' INT TERM EXIT", oa)

        al = read_utf8(os.path.join(sbin, "storm-alerts"))
        self.assertIn("_BYPASS_COOLDOWN", al)
        self.assertIn('wan0_state_t', al)

        vd = read_utf8(os.path.join(sbin, "storm-vpn-director"))
        self.assertIn('-p udp --dport 853 -j DROP', vd)

        dw = read_utf8(os.path.join(sbin, "storm-dualwan-guard"))
        self.assertIn('run_timeout 8 ping -I "$IFACE" -c 3 -W 2', dw)
        self.assertIn('le 34', dw)
        self.assertIn('spawn_detached /usr/sbin/storm-vpn-director', dw)

        st = read_utf8(os.path.join(sbin, "storm-speedtest"))
        self.assertIn('CURL_IF="-4 --interface $WAN_IP"', st)

        ab = read_utf8(os.path.join(sbin, "storm-adblock"))
        self.assertNotIn("nvram commit >/dev/null 2>&1", ab)
        self.assertIn("nvram_safe_commit 0", ab)

        iot = read_utf8(os.path.join(sbin, "storm-iot-led"))
        self.assertIn("--ip-proto tcp --ip-dport 53 -j RETURN", iot)
        self.assertIn('STORM_IOT_FWD6 -i "$IOT_IF" -o "$IOT_IF" -j DROP', iot)
        self.assertNotIn("nvram commit >/dev/null 2>&1", iot)

        nt = read_utf8(os.path.join(sbin, "storm-net-tools"))
        self.assertIn("STORM_BLOCK_IN", nt)
        self.assertNotIn("nvram commit >/dev/null 2>&1", nt)

        ntune = read_utf8(os.path.join(sbin, "storm-net-tune"))
        self.assertIn("set_sysctl net.core.rps_sock_flow_entries 0", ntune)

        gb = read_utf8(os.path.join(sbin, "storm-game-boost"))
        self.assertIn('-s "$DIP" -j RETURN', gb)

        # 4. Wave C C/Python/Build/Verify/Legal/Docs fixes
        ap = read_utf8(os.path.join(PROJECT_ROOT, "scripts/apply_storm_patches.py"))
        self.assertIn("var _safeLabel =", ap)
        self.assertIn("var _pieSafeName =", ap)

        ib = read_utf8(os.path.join(PROJECT_ROOT, "scripts/integrate_382_blobs.py"))
        self.assertIn("bwdpi_atomic_group", ib)

        bsh = read_utf8(os.path.join(PROJECT_ROOT, "scripts/build_in_docker.sh"))
        self.assertIn("KBUILD_BUILD_USER", bsh)
        self.assertIn("SOURCE_DATE_EPOCH", bsh)
        self.assertIn("verify_report_sha256", bsh)

        bv = read_utf8(os.path.join(PROJECT_ROOT, "scripts/bump_version.py"))
        self.assertIn("--require-version-bump", bv)
        self.assertIn("sub_required", bv)

        vf = read_utf8(os.path.join(PROJECT_ROOT, "scripts/verify_firmware.py"))
        self.assertIn("/www/storm/storm-uniform-icon-grid.js", vf)
        self.assertIn("TRX Partition Offset Bounds", vf)
        self.assertIn("STORM TEAM Council & Hardware Hardening", vf)

        gi = read_utf8(os.path.join(PROJECT_ROOT, ".gitignore"))
        for pat in ("*.pem", "*.key", "*.ovpn", "storm_rma_bundle*.tar.gz"):
            self.assertIn(pat, gi)
        lic = read_utf8(os.path.join(PROJECT_ROOT, "LICENSE"))
        self.assertIn("Section 3(b)", lic)
        tpn = read_utf8(os.path.join(PROJECT_ROOT, "THIRD-PARTY-NOTICES.md"))
        for item in ("AdAway", "StevenBlack", "Dropbear", "Stubby", "CC BY 3.0"):
            self.assertIn(item, tpn)


    def test_v36_hyperion_2026_dedup_and_hardening(self):
        import json, pathlib

        # 1. Design Parity 4.0.0 & STORM MONOLITH CSS/JS/ASP invariants
        parity = json.loads((pathlib.Path(PROJECT_ROOT) / ".agents" / "storm_design_parity.json").read_text(encoding="utf-8"))
        self.assertEqual(parity["design_system_version"], "5.0.0")
        self.assertEqual(parity["approved_preset"], "STORM PRISM")
        self.assertEqual(parity["themes_count"], 13)
        self.assertTrue(parity["hotkeys_law77"])
        self.assertTrue(parity["proportional_modals_law80"])
        self.assertTrue(parity["table_parity_law81"])
        self.assertTrue(parity["context_menus_law82"])

        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        lcss = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-login.css"))
        ui_js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))
        asp = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/STORM_Center.asp"))
        svg = read_utf8(os.path.join(PROJECT_ROOT, "assets/storm_logo.svg"))

        # 13 themes, Law 72 V+H+corner scrollbars, Law 75 resizer, Law 76/DEF-012 switch cards & option grids
        for tok in (
            "theme-day", "theme-night", "theme-midnight", "theme-dream", "theme-elements",
            "theme-gothic", "theme-energy", "theme-blade", "theme-electro", "theme-fantasy",
            "theme-cyberpunk-2077", "theme-warhammer-40k", "theme-city",
            "::-webkit-scrollbar-corner", ".sidebar-resizer", ".hyp-switch-card",
            ".hyp-option-grid", "data-storm-struct", "data-storm-iconpack", "data-storm-view",
            "color-scheme: only light", "color-scheme: only dark",
        ):
            self.assertIn(tok, css, f"Missing HYPERION 2026 CSS token: {tok}")
        self.assertNotIn('font-family: "Century Gothic", "CenturyGothic", "Inter", sans-serif !important;', css)
        self.assertNotIn("<linearGradient", css)
        self.assertNotIn("<linearGradient", svg)
        self.assertNotIn('<rect x="0" y="0" width="36" height="36"', svg)
        self.assertIn("var(--ico-violet", svg)

        # Law 77 full hotkeys + F11 + DEF-022 roundtrip + Deduplication + zero middots
        for tok in (
            "toggleStormFullscreen", "toggleSidebarRoundtrip", "attachSidebarResizer",
            "storm-cmd-palette", "storm-hotkeys-modal", "syncMetaThemeTags",
            "STORM CYBERPUNK 2077", "STORM WARHAMMER 40K", "isTypingTarget",
        ):
            self.assertIn(tok, ui_js, f"Missing HYPERION 2026 JS token: {tok}")
        self.assertNotIn("·", ui_js)
        self.assertNotIn("&middot;", ui_js)
        self.assertNotIn("·", asp)
        self.assertNotIn("&middot;", asp)
        self.assertNotIn('id="vpn_wd_tunnels"', asp, "Duplicate OpenVPN tunnel strip must be merged")
        self.assertNotIn('id="f_font"', asp, "Duplicate font select must live only in unified appearance drawer")
        self.assertNotIn('id="f_anim"', asp, "Duplicate anim select must live only in unified appearance drawer")
        self.assertNotIn("ОЗУ 800 ФИКС", asp)
        self.assertNotIn("min-width:340px", asp)
        self.assertIn("storm-page-h1", asp)
        self.assertIn("hyp-switch-card", asp)
        self.assertIn("applyStormCenterI18n", asp)
        self.assertNotIn("border-radius: 22px", lcss)

        # 2. Wave 2 Daemon & C/Python Security/Stability Fixes
        sbin = os.path.join(PROJECT_ROOT, "overlay/usr/sbin")
        lib = read_utf8(os.path.join(sbin, "storm-lib.sh"))
        self.assertIn("resolve_current_pid()", lib)
        self.assertIn("/proc/self/stat", lib)
        self.assertNotIn("$(current_pid)", lib)
        self.assertIn('_NV_USED="${_NV_RES%% *}"', lib)
        self.assertNotIn("set -- $_NV_RES", lib)

        ocb = read_utf8(os.path.join(sbin, "storm-oc-boot"))
        self.assertIn("SLEEP_PID=$!", ocb)
        self.assertIn('wait "$SLEEP_PID"', ocb)

        tg = read_utf8(os.path.join(sbin, "storm-thermal-guard"))
        self.assertIn("acquire_lock oc_mgr", tg)

        vd = read_utf8(os.path.join(sbin, "storm-vpn-director"))
        self.assertIn("STORM_VPN_DNS_NAT", vd)
        self.assertIn('iptables -A STORM_VPN_BLOCK -s "$R_SRC" -j RETURN', vd)
        self.assertIn("* * * * * /usr/sbin/storm-vpn-director sync-ks6", vd)
        self.assertIn("*/tun*/rp_filter)", vd)
        self.assertIn('{ echo 2 > "$RF"; }', vd)
        lic_txt = read_utf8(os.path.join(PROJECT_ROOT, "LICENSE"))
        self.assertIn("Version 2, June 1991", lic_txt)
        self.assertGreater(len(lic_txt), 18000)

        ab = read_utf8(os.path.join(sbin, "storm-adblock"))
        self.assertIn("secure_dns_log_perms", ab)
        self.assertIn("acquire_lock adblock_log", ab)
        self.assertIn('if (v6 == "1") print ":: " dom;', ab)
        self.assertNotIn("chmod 666", ab)

        iot = read_utf8(os.path.join(sbin, "storm-iot-led"))
        self.assertIn("acquire_lock iot_led 50 || return 1", iot)

        ops = read_utf8(os.path.join(sbin, "storm-ops"))
        self.assertNotIn("sed -E", ops)
        self.assertIn("[SECRET_REDACTED]", ops)
        self.assertIn("XX:XX:XX:XX:XX:XX", ops)
        self.assertIn("fb_email", ops)
        self.assertIn("pppoe_username", ops)
        self.assertIn("ddns_hostname", ops)
        self.assertNotIn("[:space:]", ops)
        vd = read_utf8(os.path.join(sbin, "storm-vpn-director"))
        self.assertIn("fail-closed LAN IPv6 until pending client MACs resolve", vd)
        self.assertIn('dhcp-event', vd)
        self.assertTrue(os.path.isfile(os.path.join(PROJECT_ROOT, "scripts/mock_router_ui_server.py")))

        dw = read_utf8(os.path.join(sbin, "storm-dualwan-guard"))
        self.assertIn('flush_stale_connections "$PREV_IP0" "$IP0" "$IP1"', dw)

        ap = read_utf8(os.path.join(PROJECT_ROOT, "scripts/apply_storm_patches.py"))
        self.assertIn('(!strcmp(oc, "EU") || !strcmp(oc, "RU")) ? "1" : "0"', ap)
        self.assertIn("_safeClientIdx", ap)
        self.assertIn("if(i != 5){", ap)
        self.assertNotIn('bgcolor="#4D595D" colspan="3" valign="top" class="storm-ta-root"', ap)

        ib = read_utf8(os.path.join(PROJECT_ROOT, "scripts/integrate_382_blobs.py"))
        self.assertIn("EXPECTED_TRX_SHA256", ib)
        self.assertIn("source_trx_sha256", ib)

        vf = read_utf8(os.path.join(PROJECT_ROOT, "scripts/verify_firmware.py"))
        self.assertIn("EXPECTED_TRX_SHA256", vf)
        self.assertIn("ctf.ko ELF32-ARM & vermagic ABI", vf)
        self.assertIn("STORM PRISM (5.0.0), Deduplication & Daemon Hardening", vf)

        gi = read_utf8(os.path.join(PROJECT_ROOT, ".gitignore"))
        for pat in ("*.pfx", "*.jks", "id_rsa*", "storm-rt87u-profile*.json"):
            self.assertIn(pat, gi)
        tpn = read_utf8(os.path.join(PROJECT_ROOT, "THIRD-PARTY-NOTICES.md"))
        self.assertIn("uClibc", tpn)
        self.assertIn("Century Gothic", tpn)
        rm = read_utf8(os.path.join(PROJECT_ROOT, "README.md"))
        self.assertIn("STORM PRISM", rm)
        self.assertNotIn("HYPERION 2026", rm)
        self.assertIn("13 динамических тем", rm)

    def test_v37_storm_monolith_and_torrent_parity(self):
        import re as _re
        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        lcss = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-login.css"))
        ui_js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))
        asp = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/STORM_Center.asp"))
        sec = read_utf8(os.path.join(PROJECT_ROOT, "SECURITY.md"))
        priv = read_utf8(os.path.join(PROJECT_ROOT, "PRIVACY.md"))
        bsh = read_utf8(os.path.join(PROJECT_ROOT, "scripts/build_in_docker.sh"))
        blobs = read_utf8(os.path.join(PROJECT_ROOT, "scripts/integrate_382_blobs.py"))

        # Law 79 / DEF-029 + STORM TORRENT 1-to-1 controls
        for tok in (
            "--st-glass-blur: 18px", "22px 22px", "--st-shadow-cta",
            "input[type=\"range\"]::-webkit-slider-runnable-track",
            "input[type=\"range\"]::-webkit-slider-thumb",
            "border-radius: 5px !important",
            "transform: translate3d(20px, -50%, 0) !important",
            ".st-meter-seg", ".storm-ctx-menu", ".storm-ctx-item",
            "backdrop-filter: blur(22px)", "width: 90% !important", "height: 90% !important",
            "text-transform: none !important",
            "#fcee0a", "#d4af37",
        ):
            self.assertIn(tok, css, f"Missing STORM MONOLITH CSS token: {tok}")
        self.assertIn("22px 22px", lcss)

        # Law 82 StormContextMenu + Law 80 90%x90% modal + zero empty catches (DEF-028)
        for tok in ("StormContextMenu", "window.StormPrism", "storm-theme-backdrop", "storm-scale-range", "updateLevelMeter"):
            self.assertIn(tok, ui_js, f"Missing STORM MONOLITH JS symbol: {tok}")
        self.assertIsNone(_re.search(r"\bcatch\s*(?:\([^)]*\))?\s*\{\s*\}", ui_js), "Empty catch left in storm-ui.js")
        self.assertIsNone(_re.search(r"\bcatch\s*(?:\([^)]*\))?\s*\{\s*\}", asp), "Empty catch left in STORM_Center.asp")
        self.assertNotIn("except ValueError:\n                    pass", blobs)

        # Law 81 tables in STORM_Center.asp (no inline text-align:right on th/td)
        self.assertNotIn('<th style="text-align:right;">', asp)
        self.assertNotIn('<td style="text-align:right;">', asp)
        self.assertIn('id="kv_cpu_load_meter"', asp)
        self.assertNotIn("HYPERION 2026", asp)
        self.assertNotIn("HYPERION 2026", ui_js)
        self.assertIn('"design_system": "STORM PRISM"', bsh)
        self.assertIn('"design_system_version": "5.0.0"', bsh)

        # Router-accurate SECURITY.md / PRIVACY.md & no duplicate THIRD_PARTY_NOTICES.md
        self.assertFalse(os.path.exists(os.path.join(PROJECT_ROOT, "THIRD_PARTY_NOTICES.md")))
        self.assertIn(".trx", sec)
        self.assertNotIn("*_Setup.exe", sec)
        self.assertNotIn("*.apk", sec)
        self.assertIn("NVRAM", priv)
        self.assertNotIn("%AppData%", priv)
        self.assertNotIn("/storage/emulated/0/", priv)

    def test_v38_storm_prism_and_deep_perf_stability(self):
        import json, pathlib, re as _re
        sbin = os.path.join(PROJECT_ROOT, "overlay/usr/sbin")
        lib = read_utf8(os.path.join(sbin, "storm-lib.sh"))
        tg = read_utf8(os.path.join(sbin, "storm-thermal-guard"))
        gb = read_utf8(os.path.join(sbin, "storm-game-boost"))
        iot = read_utf8(os.path.join(sbin, "storm-iot-led"))
        al = read_utf8(os.path.join(sbin, "storm-alerts"))
        vd = read_utf8(os.path.join(sbin, "storm-vpn-director"))
        nt = read_utf8(os.path.join(sbin, "storm-net-tools"))
        st = read_utf8(os.path.join(sbin, "storm-speedtest"))
        dw = read_utf8(os.path.join(sbin, "storm-dualwan-guard"))
        ops = read_utf8(os.path.join(sbin, "storm-ops"))
        ob = read_utf8(os.path.join(sbin, "storm-oc-boot"))
        ap = read_utf8(os.path.join(PROJECT_ROOT, "scripts/apply_storm_patches.py"))
        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        lcss = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-login.css"))
        ui_js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))
        asp = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/STORM_Center.asp"))
        ig = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-uniform-icon-grid.js"))
        bsh = read_utf8(os.path.join(PROJECT_ROOT, "scripts/build_in_docker.sh"))
        rm = read_utf8(os.path.join(PROJECT_ROOT, "README.md"))
        parity = json.loads((pathlib.Path(PROJECT_ROOT) / ".agents" / "storm_design_parity.json").read_text(encoding="utf-8"))

        # P0-301..303, P1-301..303, P2-301: Backend stability, locks, DNS/IPv6, timeout, rollover, zero-fork
        self.assertIn("/proc/${_PA_PID}/stat", lib)
        self.assertIn("_kill_child_tree", lib)
        self.assertIn("Q5_T=", tg)
        self.assertIn("QTN_FAIL_STREAK", tg)
        self.assertIn("modprobe sch_htb", gb)
        self.assertIn("modprobe xt_DSCP", gb)
        self.assertIn("acquire_lock game 50 || exit 1", gb)
        self.assertIn("acquire_lock iot_led", iot)
        self.assertIn("acquire_lock storm_alerts_q", al)
        self.assertIn("VPN_UP_PAIRS", vd)
        self.assertIn("KS_V6_PENDING", vd)
        self.assertIn("4294967296.0", ops)
        self.assertIn("/proc/uptime", dw)
        self.assertIn("VERIFY_PID_FILE", ob)
        self.assertIn("131072", ap)
        self.assertIn('"midnight"', ap)
        self.assertIn('"sculpted_toy_hd"', ap)
        self.assertIn("run_timeout", st)
        self.assertIn("snapshot_clients", nt)

        # P0-304..307, P1-304..307, P2-302..304: STORM PRISM 5.0.0, MIDNIGHT default, 5 STORM MONOLITH icon packs, Laws 83-89, DEF-036
        self.assertEqual(parity["design_system_version"], "5.0.0")
        self.assertEqual(parity["approved_preset"], "STORM PRISM")
        self.assertEqual(parity["default_theme"], "STORM MIDNIGHT")
        self.assertEqual(parity["icon_packs_count"], 10)
        self.assertEqual(parity["default_icon_pack"], "sculpted_toy_hd")
        self.assertEqual(parity["app_icon_style"], "sculpted_toy_hd")
        self.assertIn("--bg: #0a091c;", css)
        self.assertIn("color-scheme: only dark;", css)
        self.assertIn("border-radius: 6px !important;", css)
        self.assertNotIn("<linearGradient", css)
        self.assertNotIn("<linearGradient", ui_js)
        self.assertNotIn("<linearGradient", asp)
        self.assertNotIn("STORM MONOLITH", lcss)
        self.assertIn("STORM PRISM", rm)
        self.assertIn('"design_system": "STORM PRISM"', bsh)
        self.assertIn('"design_system_version": "5.0.0"', bsh)
        for pack in (
            "sculpted_toy_hd", "ultra_gloss_3d", "jewel_enamel_chrome", "hyper_vector_25d",
            "studio_cel_vivid", "anodized_neon_precision", "crisp_optical_glass",
            "vivid_porcelain_3d", "premium_ink_vivid", "luxe_electro_3d",
        ):
            self.assertIn(pack, ui_js, f"Missing crisp STORM PRISM pack: {pack}")
        for sym in (
            "StormPrismIcons", "StormMonolithIcons", "StormPlatformIcons", "StormLanguageFlags",
            "StormSafeHtml", "StormDialog", "StormEcoPerf", "StormVirtualList",
            "StormCrashShield", "StormConsentLog", "StormLegalFooter", "StormVersionBadge",
            "data-storm-ico-slot",
        ):
            self.assertIn(sym, ui_js, f"Missing STORM PRISM module: {sym}")
        self.assertNotIn("StormDialog.stormUiAlert", asp)
        self.assertIn("function stormUiConfirm", asp)
        self.assertIsNone(_re.search(r"(?<!window\.)(?<!StormDialog\.)\bconfirm\(", asp))
        self.assertIn("labelMetrics", ig)
        self.assertNotIn("transition: all 0.18s ease", css)

        # Independent verifier remediation guards (P0-301-R1, P0-303-R1, P0-303-R2, P2-301-R1, P1-V1, P1-V2)
        self.assertIn('Q5_T="$CACHED"', tg)
        self.assertNotIn('echo "$CACHED"\n                return', tg)
        self.assertIn("apply_iot_wizard || exit 1", iot)
        for dname in sorted(os.listdir(sbin)):
            if dname.startswith("storm-"):
                dtxt = read_utf8(os.path.join(sbin, dname))
                self.assertIsNone(_re.search(r"acquire_lock\b[^\n]*\|\|\s*true", dtxt), f"Swallowed acquire_lock in {dname}")
        je_fast = lib.split("json_esc()")[1].split("strip_spaces()")[0]
        self.assertNotIn("*) \n            printf '%s' \"$1\" | tr", je_fast)
        self.assertIn("STORM_CTRL_SET=", lib)
        self.assertIn('html[data-storm-iconpack="sculpted_toy_hd"]', css)
        self.assertNotIn('html[data-storm-iconpack="neon_prism"]', css)
        self.assertIn("13種類のテーマ", rm)
        self.assertIn("STORM PRISM", rm)

    def test_v39_pbr_icon_prism_inapp_icons_and_def047(self):
        import numpy as np
        from PIL import Image
        sbin = os.path.join(PROJECT_ROOT, "overlay/usr/sbin")
        lib = read_utf8(os.path.join(sbin, "storm-lib.sh"))
        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        ui_js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))
        asp = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/STORM_Center.asp"))
        with open(os.path.join(PROJECT_ROOT, "assets/storm_logo.svg"), "rb") as _sf:
            svg_raw = _sf.read()
        svg = svg_raw.decode("utf-8")

        # P0-401 & P2-401: pbr_miniature_3d (Var. 3) brand assets K59 hygiene & exact 2D centering
        for fn in ("icon.png", "storm_rt87u_icon_512.png", "storm_rt87u_icon_180.png",
                   "storm_rt87u_icon_128.png", "storm_rt87u_icon_64.png", "favicon.png", "favicon_32.png"):
            im = Image.open(os.path.join(PROJECT_ROOT, "assets", fn)).convert("RGBA")
            arr = np.asarray(im)
            h, w, _ = arr.shape
            a0 = arr[:, :, 3] == 0
            bad_rgb = int(np.sum(((arr[:, :, 0] > 20) | (arr[:, :, 1] > 20) | (arr[:, :, 2] > 20)) & a0))
            self.assertEqual(bad_rgb, 0, f"K59 alpha RGB leak in {fn}: {bad_rgb}")
            ys, xs = np.where(arr[:, :, 3] > 0)
            L, R = int(xs.min()), w - 1 - int(xs.max())
            T, B = int(ys.min()), h - 1 - int(ys.max())
            self.assertLessEqual(abs(L - R), 1, f"{fn} off-center X: L={L} R={R}")
            self.assertLessEqual(abs(T - B), 1, f"{fn} off-center Y: T={T} B={B}")
        self.assertNotIn(b"\r", svg_raw)
        self.assertNotIn("<linearGradient", svg)
        self.assertNotIn('<rect x="0" y="0" width="36" height="36"', svg)
        self.assertIn("var(--ico-violet, #8b5cf6)", svg)

        # P0-402: Volumetric animated StormPrismIcons across >=38 icons, all sidebar nav items & 5 tabs
        for k in ("wifi", "router", "speed", "usb", "globe", "sliders"):
            self.assertIn(f'key: "{k}"', ui_js, f"Missing router glyph in PRISM_ICON_CATALOG: {k}")
            self.assertIn(f'case "{k}":', ui_js, f"Missing SVG glyph renderer for: {k}")
        self.assertIn("MENU_PRISM_KEYS", ui_js)
        self.assertIn("hydratePrismIconSlots", ui_js)
        self.assertEqual(asp.count('class="storm-tab-ico"'), 5)

        # P1-401 & P1-402: DEF-047 (epoch=48) StormModalStack LIFO Escape & StormLivePreview
        for sym in (
            "var StormModalStack", "window.StormModalStack = StormModalStack",
            "ModalStack: StormModalStack", "StormModalStack.popTop()",
            "var StormLivePreview", "window.StormLivePreview = StormLivePreview",
            "LivePreview: StormLivePreview", "storm-drawer-live-preview",
            "renderFocusedPreview", "bindPreviewTrigger",
        ):
            self.assertIn(sym, ui_js, f"Missing DEF-047 symbol: {sym}")
        # Ensure bindPreviewTrigger was NOT duplicated into other functions
        self.assertEqual(ui_js.count("function bindPreviewTrigger"), 1)
        self.assertIn("storm-drawer-live-preview", ui_js)
        self.assertIn(".storm-live-preview-stage", css)

        # P1-403 & P2-401: BusyBox ash recursion frame safety + #btnToggleSidebar radius 6px
        self.assertIn("local _KP_ROOT _KP_STAT _KP_LINE _KP_P _KP_TAIL _KP_PP", lib)
        self.assertRegex(css, r"#btnToggleSidebar\s*\{[^}]*border-radius:\s*6px;")

    def test_v40_crisp_prism_icons_zero_clipping_all_38_glyphs(self):
        import re as _re
        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        ui_js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))
        asp = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/STORM_Center.asp"))

        # All 43/43 catalog entries must have explicit renderers in the unified 32x32 StormPrismIcons engine
        m_cat = _re.search(r"var PRISM_ICON_CATALOG = \[(.*?)\];", ui_js, _re.S)
        self.assertIsNotNone(m_cat)
        cat_keys = _re.findall(r'key:\s*"([^"]+)"', m_cat.group(1))
        self.assertEqual(len(cat_keys), 43)
        m_body = _re.search(r"function buildBody\(k, s\) \{(.*?)\n    \}\n\n    function render\(", ui_js, _re.S)
        self.assertIsNotNone(m_body)
        body_cases = set(_re.findall(r'case\s+"([^"]+)":', m_body.group(1)))
        self.assertEqual([k for k in cat_keys if k not in body_cases], [])
        self.assertIn('viewBox="0 0 32 32"', ui_js)
        self.assertIn('shape-rendering="geometricPrecision"', ui_js)
        self.assertIn('_lum > 0.179', ui_js)
        for txt in (css, ui_js, asp):
            self.assertNotIn("<linearGradient", txt)
            self.assertNotIn("<feGaussianBlur", txt)

        # Zero double-box on .storm-nav-ico, zero clipped border-radius on .storm-brand-icon, 6 quick tiles live
        self.assertRegex(css, r"\.storm-brand-icon\s*\{\s*border-radius:\s*0\s*!important;")
        self.assertIn("background: transparent !important;", css)
        self.assertEqual(asp.count('class="hv-icon-well" data-storm-ico-slot='), 6)
        self.assertEqual(asp.count('data-storm-ico-sz="18"'), 5)
        self.assertIn('data-storm-ico-sz="22"', ui_js)

    def test_v41_icon_centering_table_sidebar_and_symmetric_shells(self):
        import re as _re
        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        ui_js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))

        # Block SVG rendering (0 baseline shift) & 1-to-1 Asuswrt menu_Icon cell
        self.assertIn('style="display:block;flex-shrink:0;', ui_js)
        self.assertIn('<td class="menu_Icon">', ui_js)
        self.assertNotIn('<td style="width:28px;padding:0;">\' + renderIconSvg("menu_StormCenter")', ui_js)
        self.assertIn("td.menu_Icon {", css)
        self.assertIn("display: table-cell !important;", css)
        self.assertIn("html.storm-sidebar-collapsed #mainMenu .menuClicked table,", css)
        self.assertIn("html.storm-sidebar-collapsed #mainMenu .menu_clicked table,", css)
        self.assertIn(".storm-ico { display: block; flex-shrink: 0;", css)
        self.assertIn(".storm-ctx-ico svg { width: 16px; height: 16px; display: block; }", css)
        self.assertIn(".storm-nav-ico, .storm-tab-ico, [data-storm-ico-slot] {", css)
        self.assertNotIn("<linearGradient", ui_js)
        self.assertNotIn("<linearGradient", css)
        asp = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/STORM_Center.asp"))
        m_meta = _re.search(r'<div class="storm-page-meta">(.*?)</div>', asp, _re.S)
        self.assertIsNotNone(m_meta)
        self.assertNotIn("STORM PRISM", m_meta.group(1))

    def test_v42_studio_sculpture_icon_monolith_5packs_and_prism_audit(self):
        import struct
        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        ui_js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))
        asp = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/STORM_Center.asp"))

        # 1. Canonical sculpted_toy_hd 9-layer Windows ICO
        with open(os.path.join(PROJECT_ROOT, "assets/storm_rt87u_icon.ico"), "rb") as _icof:
            ico_raw = _icof.read()
        _, _, id_count = struct.unpack_from("<HHH", ico_raw, 0)
        self.assertEqual(id_count, 9)
        layers = sorted((ico_raw[6 + i * 16] or 256) for i in range(id_count))
        self.assertEqual(layers, [16, 20, 24, 32, 40, 48, 64, 128, 256])

        # 2. All 10 crisp unboxed STORM PRISM packs, zero retired packs
        for retired in (
            "prism_crystal_3d", "isometric_diorama_3d", "candy_lacquer_studio",
            "stained_glass_facets", "cyber_hologram_tube", "tactile_clay_soft3d",
            "horology_microgear", "obsidian_plasma_core",
        ):
            self.assertNotIn(retired, ui_js, f"Retired pack leaked into storm-ui.js: {retired}")
            self.assertNotIn(retired, css, f"Retired pack leaked into storm-aurora.css: {retired}")
            self.assertNotIn(retired, asp, f"Retired pack leaked into STORM_Center.asp: {retired}")
        self.assertIn('DEFAULT_ICON_PACK: "sculpted_toy_hd"', ui_js)
        self.assertIn("10 наборов иконок STORM PRISM", ui_js)

        # 3. STORM PRISM polish: st-no-dots light+dark specificity, WCAG accent pill, DEF-045 Overview card
        self.assertIn('html[data-storm-theme="day"].st-no-dots body', css)
        self.assertIn('html[data-storm-theme="dream"].st-no-dots body', css)
        self.assertIn('html[data-storm-theme="elements"].st-no-dots body', css)
        self.assertIn('html[data-storm-theme="city"].st-no-dots body', css)
        self.assertIn("var accentFg =", ui_js)
        self.assertIn('<div class="storm-card-title">Оформление интерфейса</div>', asp)
        self.assertNotIn('<div class="storm-card-title">Оформление STORM PRISM</div>', asp)
        self.assertIn("13 тем | 5 структур | 10 наборов", asp)

    def test_v43_unified_monolith_icons_every_surface(self):
        import re as _re
        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        ui_js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))
        asp = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/STORM_Center.asp"))
        patch_py = read_utf8(os.path.join(PROJECT_ROOT, "scripts/apply_storm_patches.py"))
        logo_svg = read_utf8(os.path.join(PROJECT_ROOT, "assets/storm_logo.svg"))

        # 1. Zero dead legacy MENU_ICONS table & zero inline <linearGradient>
        self.assertNotIn("var MENU_ICONS =", ui_js)
        self.assertNotIn("8 approved volumetric animated icon packs", ui_js)
        for txt in (css, ui_js, asp, patch_py, logo_svg):
            self.assertNotIn("<linearGradient", txt)
            self.assertNotIn("<feGaussianBlur", txt)

        # 2. All 43 keys present across catalogs & buildBody
        m_cat = _re.search(r"var PRISM_ICON_CATALOG = \[(.*?)\];", ui_js, _re.S)
        self.assertIsNotNone(m_cat)
        cat_keys = _re.findall(r'key:\s*"([^"]+)"', m_cat.group(1))
        self.assertEqual(len(cat_keys), 43)
        for new_k in ("copy", "selectAll", "sidebar", "fullscreen", "save"):
            self.assertIn(new_k, cat_keys)

        m_body = _re.search(r"function buildBody\(k, s\) \{(.*?)\n    \}\n\n    function render\(", ui_js, _re.S)
        self.assertIsNotNone(m_body)
        body_cases = set(_re.findall(r'case\s+"([^"]+)":', m_body.group(1)))
        for bk in (
            "router", "wifi", "speed", "usb", "globe", "sliders", "vpn",
            "terminal", "database", "sync", "sparkles", "trash", "remote",
            "emulator", "copy", "selectAll", "sidebar", "fullscreen", "save",
        ):
            self.assertIn(bk, body_cases, f"Missing buildBody case: {bk}")

        # 3. Every UI surface migrated to StormPrismIcons / data-storm-ico-slot
        self.assertIn("var CTX_ICO_MAP =", ui_js)
        self.assertIn("Object.defineProperty(ICONS, name,", ui_js)
        self.assertIn('data-storm-ico-slot="sidebar" data-storm-ico-sz="18"', ui_js)
        self.assertIn('data-storm-ico-slot="remote" data-storm-ico-sz="38"', ui_js)
        self.assertIn("function buildNmSvgs()", ui_js)
        self.assertIn('renderNmSlot("globe", 38)', ui_js)
        self.assertIn('renderNmSlot("wifi", 38)', ui_js)
        self.assertIn('renderNmSlot("remote", 38)', ui_js)
        self.assertIn('renderNmSlot("shield", 18,', ui_js)
        self.assertIn("storm-qos-monolith-ready", ui_js)
        self.assertIn(".quick_setup.storm-qos-monolith-ready", css)
        for ta_slot in ('data-storm-ico-slot="play" data-storm-ico-sz="16"',
                        'data-storm-ico-slot="trash" data-storm-ico-sz="15"',
                        'data-storm-ico-slot="chart" data-storm-ico-sz="32"'):
            self.assertIn(ta_slot, patch_py)

    def test_v44_all_modals_enforce_90pct_and_8px_radius(self):
        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        ui_js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))

        # Unified Law 80 (DEF-030) block covers all modals + StormDialog
        for tok in (
            ".storm-modal-backdrop,\n.storm-dialog-backdrop",
            ".storm-modal-card,\n.storm-modal-window,\n.storm-dialog-box,\n#storm-theme-drawer.storm-modal-card",
            "width: 90% !important;",
            "height: 90% !important;",
            "border-radius: 8px !important;",
            "backdrop-filter: blur(22px) saturate(165%) brightness(0.88) !important;",
        ):
            self.assertIn(tok, css)

        # No stale smaller widths/radii on modals/drawers
        for bad in (
            "width: min(500px, 92vw);",
            "width: min(720px, calc(100vw - 32px))",
            "width: min(760px, calc(100vw - 32px))",
            "width: 390px !important;",
            "width: 340px;",
            "width: 520px;",
        ):
            self.assertNotIn(bad, css, f"Stale modal/drawer size found: {bad}")

        # Stock modals also enforce 90% x 90% and <=8px radius
        for sel in (".createNewRule {", "#client_all_info_block {", ".storm-ta-demo-overlay {"):
            idx = css.index(sel)
            blk = css[idx:idx + 520]
            self.assertIn("width: 90% !important;", blk, f"{sel} missing width: 90%")
            self.assertIn("height: 90% !important;", blk, f"{sel} missing height: 90%")
            self.assertIn("border-radius: 8px !important;", blk, f"{sel} missing border-radius: 8px")

        # StormDialog uses standard 3-band modal header/body/actions
        self.assertIn('<div class="storm-modal-hdr">', ui_js)
        self.assertIn('<div class="storm-dialog-msg">', ui_js)
        self.assertIn("STORM_VERSION = \"1.0.45\"", ui_js)

    def test_v45_storm_prism_10packs_law84_footer_shield_and_sculpted_toy_hd(self):
        ui_js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))
        css = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-aurora.css"))
        asp = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/STORM_Center.asp"))
        rm = read_utf8(os.path.join(PROJECT_ROOT, "README.md"))
        # 1. All 10 crisp unboxed icon packs & sculpted_toy_hd default
        for pk in (
            "sculpted_toy_hd", "ultra_gloss_3d", "jewel_enamel_chrome", "hyper_vector_25d",
            "studio_cel_vivid", "anodized_neon_precision", "crisp_optical_glass",
            "vivid_porcelain_3d", "premium_ink_vivid", "luxe_electro_3d",
        ):
            self.assertIn(pk, ui_js)
            self.assertIn(pk, css)
            self.assertIn(pk, asp)
        # 2. Law 84 footer + plain copyright sign + data-no-emoji-replace + dual CookieConsent + active SiteShield
        for tok in (
            "Разработано STORM TEAM",
            "storm-copyright-sign",
            "data-no-emoji-replace",
            'data-legal-action',
            '"cookies"', '"privacy"', '"terms"',
            'StormSiteShield.enable({ allowAppSave: true })',
            'data-storm-shield',
            'SameSite=Lax',
            'Max-Age=31536000',
        ):
            self.assertIn(tok, ui_js, f"Missing Law 84 token in storm-ui.js: {tok}")
        self.assertIn(".storm-iconpack-grid", css)
        self.assertIn(".storm-cookie-banner", css)
        self.assertIn(".storm-shield-active", css)
        # 3. Clean STORM TEAM brand (no "STORM TEAM 13"/"14") in UI/README
        self.assertNotRegex(ui_js, r"STORM\s+TEAM\s+1[34]\b")
        self.assertNotRegex(rm, r"STORM\s+TEAM\s+1[34]\b")

    def test_v44_default_theme_is_midnight_everywhere(self):
        asp = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/STORM_Center.asp"))
        ui_js = read_utf8(os.path.join(PROJECT_ROOT, "overlay/www/storm/storm-ui.js"))
        patch_py = read_utf8(os.path.join(PROJECT_ROOT, "scripts/apply_storm_patches.py"))

        self.assertIn('data-storm-theme="midnight" data-theme="midnight"', asp)
        for name, txt in (("STORM_Center.asp", asp), ("storm-ui.js", ui_js), ("apply_storm_patches.py", patch_py)):
            self.assertNotIn('getAttribute("data-storm-theme") || "day"', txt, f"{name} still falls back to day")
            self.assertNotIn("getAttribute('data-storm-theme') || 'day'", txt, f"{name} still falls back to day")
        self.assertIn('localStorage.getItem("storm_ui_theme")||"midnight"', patch_py)
        self.assertIn('getSaved("storm_ui_theme", "midnight")', ui_js)

if __name__ == "__main__":
    unittest.main(verbosity=2)
