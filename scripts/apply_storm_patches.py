"""Idempotently apply STORM ASUS RT-87U 1.0.45 source patches and UI/daemon overlays to Asuswrt-Merlin 384.13_10."""
import os
import re

SRC = "/work/asuswrt-merlin.ng"
OVERLAY = "/overlay"
ASSETS = "/assets"
STORM_VER = "1.0.45"

# Tiny synchronous zero-FOUC theme-init snippet executed before any CSS loads
STORM_THEME_INIT_JS = (
    'try{var d=document.documentElement,'
    'tm={dark:"night",elemental:"elements",cyberpunk:"cyberpunk_2077",warhammer:"warhammer_40k",storm:"electro"},'
    'lm={yellow:"amber",gold:"amber",magenta:"pink",silver:"platinum"},'
    't=(localStorage.getItem("storm_ui_theme")||"midnight").toLowerCase().replace(/-/g,"_"),'
    'a=(localStorage.getItem("storm_ui_accent")||"violet").toLowerCase(),'
    'm=localStorage.getItem("storm_ui_anim")||"full",'
    'f=localStorage.getItem("storm_ui_font")||"Century Gothic",'
    'st=localStorage.getItem("storm_ui_struct")||"s1",'
    'ip=localStorage.getItem("storm_ui_iconpack")||"sculpted_toy_hd",'
    'vw=localStorage.getItem("storm_ui_view")||"flagship",'
    'sc=localStorage.getItem("storm_ui_scale")||"1";'
    'if(tm[t])t=tm[t];if(lm[a])a=lm[a];if(["sculpted_toy_hd","ultra_gloss_3d","jewel_enamel_chrome","hyper_vector_25d","studio_cel_vivid","anodized_neon_precision","crisp_optical_glass","vivid_porcelain_3d","premium_ink_vivid","luxe_electro_3d"].indexOf(ip)<0)ip="sculpted_toy_hd";if(localStorage.getItem("storm_dots")==="0")d.classList.add("st-no-dots");'
    'd.setAttribute("data-storm-theme",t);'
    'd.setAttribute("data-theme",t);'
    'd.setAttribute("data-storm-accent",a);'
    'd.setAttribute("data-storm-anim",m);'
    'd.setAttribute("data-storm-font",f);'
    'd.setAttribute("data-storm-struct",st);'
    'd.setAttribute("data-storm-iconpack",ip);'
    'd.setAttribute("data-storm-view",vw);'
    'd.style.setProperty("--storm-ui-scale",sc);}catch(e){}'
)
STORM_EARLY_THEME_TAG = f'<script id="storm-early-theme" type="text/javascript">{STORM_THEME_INIT_JS}</script>\n'


def to_html_entities(text):
    """Encode non-ASCII characters as 7-bit ASCII HTML numeric entities so www/Makefile never strips UTF-8."""
    return "".join(f"&#{ord(ch)};" if ord(ch) > 127 else ch for ch in text)


def to_js_unicode(text):
    """Encode non-ASCII characters as 7-bit ASCII \\uXXXX JS escapes so www/Makefile never strips UTF-8."""
    return "".join(f"\\u{ord(ch):04x}" if ord(ch) > 127 else ch for ch in text)


def inject_early_theme_in_head(html_text):
    """Idempotently place synchronous theme init inside <head> strictly before the first CSS/link/style."""
    if 'id="storm-early-theme"' in html_text:
        return re.sub(
            r'<script id="storm-early-theme"[^>]*>[\s\S]*?</script>\n?',
            lambda _m: STORM_EARLY_THEME_TAG,
            html_text,
            count=1,
        )
    m_head = re.search(r"<head\b[^>]*>", html_text, flags=re.IGNORECASE)
    m_end = re.search(r"</head>", html_text, flags=re.IGNORECASE)
    if not m_head or not m_end or m_end.start() <= m_head.end():
        return html_text
    head_body = html_text[m_head.end():m_end.start()]
    m_css = re.search(r"<(?:link|style)\b", head_body, flags=re.IGNORECASE)
    ins_pos = m_head.end() + (m_css.start() if m_css else len(head_body))
    return html_text[:ins_pos] + STORM_EARLY_THEME_TAG + html_text[ins_pos:]


def read_text(path):
    with open(path, "r", encoding="utf-8", errors="replace") as f:
        return f.read()


def write_text(path, content):
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def _assert_defaults_post(txt):
    for tok in (
        "/* STORM_DEFAULTS_PATCH_V6 */",
        '"storm_wifi_region"',
        '"storm_wifi_force40"',
        '"storm_dot_managed"',
        '"storm_iot_managed"',
        '"storm_iot_isolate"',
        '"storm_cfe_0_ccode"',
        '"storm_cfe_0_regrev"',
        '"storm_adblock_bl"',
        '"storm_adblock_stats"',
        '"storm_vpn_wd_en"',
        '"storm_vpn_wd_host"',
        '"storm_vpn_wd_max"',
        '"storm_tg_en"',
        '"storm_tg_token"',
        '"storm_tg_chat"',
        '"storm_tg_ev_boot"',
        '"storm_tg_ev_wan"',
        '"storm_tg_ev_mac"',
        '"storm_tg_ev_temp"',
        '"storm_tg_ev_vpn"',
        '"storm_wol_hosts"',
        '"storm_reboot_en"',
        '"storm_reboot_days"',
        '"storm_reboot_hour"',
        '"storm_reboot_min"',
        '"storm_reboot_idle"',
        "/* STORM_DEFAULTS_PATCH_V7 */",
        '"storm_schema_ver"',
        '"storm_ops_ignore_laa"',
    ):
        assert tok in txt, f"defaults.c post-condition failed: missing {tok}"


def patch_defaults_c():
    path = os.path.join(SRC, "release/src/router/shared/defaults.c")
    txt = read_text(path)
    c64 = "CKN_STR64" if "CKN_STR64" in txt else "CKN_STR32"
    c128 = "CKN_STR128" if "CKN_STR128" in txt else c64
    c512 = "CKN_STR512" if "CKN_STR512" in txt else c128
    c2048 = "CKN_STR2048" if "CKN_STR2048" in txt else c512
    c16 = "CKN_STR16" if "CKN_STR16" in txt else "CKN_STR15"
    c8 = "CKN_STR8" if "CKN_STR8" in txt else c16
    c4 = "CKN_STR4" if "CKN_STR4" in txt else c8

    v3_wifi = f"""\t/* STORM_DEFAULTS_PATCH_V3 */
\t{{ "storm_wifi_region", "all", {c16}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_wifi_force40", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
"""

    c4096 = "CKN_STR4096" if "CKN_STR4096" in txt else c2048
    v4_extra = '\t/* STORM_DEFAULTS_PATCH_V4 */\n\t{ "storm_dot_managed", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 },\n'
    v5_extra = f'\t/* STORM_DEFAULTS_PATCH_V5 */\n\t{{ "storm_iot_managed", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},\n\t{{ "storm_iot_isolate", "1", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},\n\t{{ "storm_cfe_0_ccode", "", {c16}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},\n\t{{ "storm_cfe_0_regrev", "", {c16}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},\n'
    v6_extra = f"""\t/* STORM_DEFAULTS_PATCH_V6 */
\t{{ "storm_adblock_bl", "", {c2048}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_adblock_stats", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_vpn_wd_en", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_vpn_wd_host", "1.1.1.1", {c64}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_vpn_wd_max", "3", {c4}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_tg_en", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_tg_token", "", {c128}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_tg_chat", "", {c64}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_tg_ev_boot", "1", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_tg_ev_wan", "1", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_tg_ev_mac", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_tg_ev_temp", "1", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_tg_ev_vpn", "1", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_wol_hosts", "", {c2048}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_reboot_en", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_reboot_days", "0", {c16}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_reboot_hour", "4", {c4}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_reboot_min", "30", {c4}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_reboot_idle", "150", {c8}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t/* STORM_DEFAULTS_PATCH_V7 */
\t{{ "storm_schema_ver", "2", {c4}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_ops_ignore_laa", "1", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
"""
    v7_only = f"""\t/* STORM_DEFAULTS_PATCH_V7 */
\t{{ "storm_schema_ver", "2", {c4}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_ops_ignore_laa", "1", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
"""
    if "/* STORM_DEFAULTS_PATCH_V7 */" in txt:
        _assert_defaults_post(txt)
        print("SKIP defaults.c (already patched v7)")
        return
    if "/* STORM_DEFAULTS_PATCH_V6 */" in txt:
        a_v6 = f'\t{{ "storm_reboot_idle", "150", {c8}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},\n'
        assert a_v6 in txt, "storm_reboot_idle anchor not found in defaults.c"
        txt2 = txt.replace(a_v6, a_v6 + v7_only, 1)
        _assert_defaults_post(txt2)
        write_text(path, txt2)
        print("OK upgraded defaults.c to v7 (+ storm_schema_ver, storm_ops_ignore_laa)")
        return
    if "/* STORM_DEFAULTS_PATCH_V5 */" in txt:
        a_v5 = f'\t{{ "storm_cfe_0_regrev", "", {c16}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},\n'
        assert a_v5 in txt, "storm_cfe_0_regrev anchor not found in defaults.c"
        txt2 = txt.replace(a_v5, a_v5 + v6_extra, 1)
        _assert_defaults_post(txt2)
        write_text(path, txt2)
        print("OK upgraded defaults.c to v6 (+ 19 NVRAM defaults for 1.0.31)")
        return
    if "/* STORM_DEFAULTS_PATCH_V4 */" in txt:
        a_v4 = '\t{ "storm_dot_managed", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 },\n'
        assert a_v4 in txt, "storm_dot_managed anchor not found in defaults.c"
        txt2 = txt.replace(a_v4, a_v4 + v5_extra + v6_extra, 1)
        _assert_defaults_post(txt2)
        write_text(path, txt2)
        print("OK upgraded defaults.c to v6 (+ v5/v6 NVRAM defaults)")
        return
    if "/* STORM_DEFAULTS_PATCH_V3 */" in txt:
        txt2 = txt
        txt2 = txt2.replace('{ "storm_vpndir_rules", "", CKN_STR2048,', f'{{ "storm_vpndir_rules", "", {c4096},')
        txt2 = txt2.replace('{ "storm_adblock_wl", "", CKN_STR512,', f'{{ "storm_adblock_wl", "", {c2048},')
        txt2 = txt2.replace('{ "storm_game_devices", "", CKN_STR512,', f'{{ "storm_game_devices", "", {c2048},')
        txt2 = txt2.replace('{ "storm_opennat_rules", "", CKN_STR512,', f'{{ "storm_opennat_rules", "", {c2048},')
        a_v3 = '\t{ "storm_wifi_force40", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 },\n'
        assert a_v3 in txt2, "storm_wifi_force40 anchor not found in defaults.c"
        txt2 = txt2.replace(a_v3, a_v3 + v4_extra + v5_extra + v6_extra, 1)
        _assert_defaults_post(txt2)
        write_text(path, txt2)
        print("OK upgraded defaults.c to v6 (CKN_STR4096/2048 rule buffers + v4/v5/v6 defaults)")
        return

    if "/* STORM_DEFAULTS_PATCH_V2 */" in txt:
        txt2 = txt.replace('"1.1.1.1 8.8.8.8 77.88.8.8"', '"1.1.1.1, 8.8.8.8, 77.88.8.8"')
        txt2 = txt2.replace('{ "storm_vpndir_rules", "", CKN_STR2048,', f'{{ "storm_vpndir_rules", "", {c4096},')
        txt2 = txt2.replace('{ "storm_adblock_wl", "", CKN_STR512,', f'{{ "storm_adblock_wl", "", {c2048},')
        txt2 = txt2.replace('{ "storm_game_devices", "", CKN_STR512,', f'{{ "storm_game_devices", "", {c2048},')
        txt2 = txt2.replace('{ "storm_opennat_rules", "", CKN_STR128,', f'{{ "storm_opennat_rules", "", {c2048},')
        txt2 = txt2.replace('{ "storm_opennat_rules", "", CKN_STR512,', f'{{ "storm_opennat_rules", "", {c2048},')
        anchor_v2 = f'\t{{ "storm_blocked_macs", "", {c512}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},\n'
        assert anchor_v2 in txt2, "storm_blocked_macs anchor not found in defaults.c"
        txt2 = txt2.replace(anchor_v2, anchor_v2 + v3_wifi + v4_extra + v5_extra + v6_extra, 1)
        _assert_defaults_post(txt2)
        write_text(path, txt2)
        print("OK upgraded defaults.c to v6 (Wi-Fi Unlocker + v4/v5/v6 defaults)")
        return

    v2_extra = f"""\t/* STORM_DEFAULTS_PATCH_V2 */
\t{{ "storm_vpndir_en", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_vpndir_ks", "1", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_vpndir_rules", "", {c4096}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_adblock_en", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_adblock_profile", "balanced", {c16}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_adblock_wl", "", {c2048}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_dot_preset", "off", {c16}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_game_en", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_game_fqcodel", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_game_up_mbps", "0", {c8}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_game_devices", "", {c2048}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_opennat_rules", "", {c2048}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_led_sched", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_led_off_hr", "23", {c4}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_led_on_hr", "7", {c4}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_led_manual", "auto", {c8}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_iot_en", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_iot_ssid", "STORM_IoT_2.4G", {c64}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_iot_key", "", {c64}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_iot_bw", "20", {c8}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_blocked_macs", "", {c512}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
""" + v3_wifi + v4_extra + v5_extra + v6_extra

    if "/* STORM_DEFAULTS_PATCH */" in txt:
        anchor_v1 = f'\t{{ "storm_ui_anim", "full", {c16}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},\n'
        assert anchor_v1 in txt, "storm_ui_anim anchor not found in defaults.c"
        txt = txt.replace(anchor_v1, anchor_v1 + v2_extra, 1)
        _assert_defaults_post(txt)
        write_text(path, txt)
        print("OK upgraded defaults.c to v6 (v2-v6 NVRAM defaults)")
        return

    old_jffs = '{ "jffs2_scripts", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 },'
    new_jffs = '{ "jffs2_scripts", "1", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 },'
    assert old_jffs in txt, "jffs2_scripts default line not found in defaults.c"
    txt = txt.replace(old_jffs, new_jffs, 1)

    storm_block = f"""
/* STORM_DEFAULTS_PATCH */
\t{{ "storm_oc_profile", "1200", {c8}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_oc_initialized", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_oc_boot_pending", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_oc_boot_fails", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_oc_rollback_reason", "", {c128}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_thermal_guard", "1", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_thermal_warn", "82", {c4}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_thermal_crit", "88", {c4}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_thermal_emerg", "93", {c4}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_net_tune", "1", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_dw_guard", "1", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_dw_flush", "1", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_dw_probes", "1.1.1.1, 8.8.8.8, 77.88.8.8", {c128}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_ui_theme", "midnight", {c16}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_ui_accent", "violet", {c16}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
\t{{ "storm_ui_anim", "full", {c16}, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 }},
""" + v2_extra
    anchor = '{ "jffs2_format", "0", CKN_STR1, CKN_TYPE_DEFAULT, CKN_ACC_LEVEL_DEFAULT, CKN_ENC_DEFAULT, 0 },\n#endif'
    assert anchor in txt, "jffs2_format anchor not found in defaults.c"
    txt = txt.replace(anchor, anchor + storm_block, 1)
    _assert_defaults_post(txt)
    write_text(path, txt)
    print("OK patched defaults.c (v6)")


def patch_services_c():
    path = os.path.join(SRC, "release/src/router/rc/services.c")
    txt = read_text(path)
    changed = False

    # 1. Inject STORM AdBlock addn-hosts + optional bounded DNS query log directly into start_dnsmasq()
    dns_v3_block = """\t/* STORM_DNSMASQ_ADBLOCK_V3 */
\tif (nvram_match("storm_adblock_en", "1")) {
\t\tif (f_exists("/tmp/storm_adblock.hosts"))
\t\t\tfprintf(fp, "addn-hosts=/tmp/storm_adblock.hosts\\n");
\t\tif (nvram_match("storm_adblock_stats", "1")) {
\t\t\tfprintf(fp, "log-queries\\n");
\t\t\tfprintf(fp, "log-facility=/tmp/storm_adblock_dns.log\\n");
\t\t\tfprintf(fp, "log-async=25\\n");
\t\t}
\t}
"""
    if "/* STORM_DNSMASQ_ADBLOCK_V3 */" not in txt:
        if "/* STORM_DNSMASQ_ADBLOCK_V2 */" in txt:
            old_dns_v2 = (
                '\t/* STORM_DNSMASQ_ADBLOCK_V2 */\n'
                '\tif (nvram_match("storm_adblock_en", "1")) {\n'
                '\t\tif (f_exists("/tmp/storm_adblock.hosts"))\n'
                '\t\t\tfprintf(fp, "addn-hosts=/tmp/storm_adblock.hosts\\n");\n'
                '\t\tif (nvram_match("storm_adblock_stats", "1"))\n'
                '\t\t\tfprintf(fp, "log-queries\\n");\n'
                '\t}\n'
            )
            assert old_dns_v2 in txt, "STORM_DNSMASQ_ADBLOCK_V2 block not found in services.c"
            txt = txt.replace(old_dns_v2, dns_v3_block, 1)
            changed = True
            print("OK upgraded services.c (STORM AdBlock dnsmasq hook v2 -> v3 + bounded log-facility)")
        elif "/* STORM_DNSMASQ_ADBLOCK */" in txt:
            old_dns = (
                '\t/* STORM_DNSMASQ_ADBLOCK */\n'
                '\tif (nvram_match("storm_adblock_en", "1") && f_exists("/tmp/storm_adblock.hosts"))\n'
                '\t\tfprintf(fp, "addn-hosts=/tmp/storm_adblock.hosts\\n");\n'
            )
            assert old_dns in txt, "STORM_DNSMASQ_ADBLOCK v1 block not found in services.c"
            txt = txt.replace(old_dns, dns_v3_block, 1)
            changed = True
            print("OK upgraded services.c (STORM AdBlock dnsmasq hook v1 -> v3 + bounded log-facility)")
        else:
            dns_anchor = '\tappend_custom_config("dnsmasq.conf",fp);'
            assert dns_anchor in txt, "append_custom_config(dnsmasq.conf) anchor not found in services.c"
            txt = txt.replace(dns_anchor, dns_v3_block + dns_anchor, 1)
            changed = True
            print("OK patched services.c (STORM AdBlock dnsmasq hook v3)")
    assert "/* STORM_DNSMASQ_ADBLOCK_V3 */" in txt and "log-facility=/tmp/storm_adblock_dns.log" in txt, (
        "services.c post-condition failed: STORM_DNSMASQ_ADBLOCK_V3 missing"
    )

    iot_helper = """/* STORM_SERVICES_HELPER_V6 */
static void storm_run_iot_led(char *mode, int allow_wl)
{
\tif (!f_exists("/usr/sbin/storm-iot-led"))
\t\treturn;
\teval("/usr/sbin/storm-iot-led", mode);
\tif (f_exists("/tmp/.storm_led_need_rc")) {
\t\tunlink("/tmp/.storm_led_need_rc");
\t\tsetup_leds();
\t}
\tif (f_exists("/tmp/.storm_iot_need_wl")) {
\t\tunlink("/tmp/.storm_iot_need_wl");
\t\tif (allow_wl && !strstr(nvram_safe_get("rc_service"), "wireless")) {
\t\t\trestart_wireless();
\t\t\tif (!strstr(nvram_safe_get("rc_service"), "firewall"))
\t\t\t\tstart_firewall(wan_primary_ifunit(), 0);
\t\t}
\t}
}

"""
    if "/* STORM_SERVICES_HELPER_V6 */" not in txt:
        svc_anchor = "int\nstart_services(void)"
        assert svc_anchor in txt, "start_services anchor not found in services.c"
        txt = txt.replace(svc_anchor, iot_helper + svc_anchor, 1)
        changed = True

    boot_v8 = """\t/* STORM_SERVICES_PATCH_V8 */
\tif (f_exists("/usr/sbin/storm-oc-boot"))
\t\teval("/usr/sbin/storm-oc-boot");
\tif (f_exists("/usr/sbin/storm-net-tune"))
\t\teval("/usr/sbin/storm-net-tune");
\tif (f_exists("/usr/sbin/storm-thermal-guard"))
\t\tsystem("/usr/sbin/storm-thermal-guard </dev/null >/dev/null 2>&1 &");
\tif (f_exists("/usr/sbin/storm-dualwan-guard"))
\t\tsystem("/usr/sbin/storm-dualwan-guard </dev/null >/dev/null 2>&1 &");
\tif (f_exists("/usr/sbin/storm-adblock")) {
\t\teval("/usr/sbin/storm-adblock", "init_norc");
\t\tif (f_exists("/tmp/.storm_dns_need_rc")) {
\t\t\tunlink("/tmp/.storm_dns_need_rc");
\t\t\tstop_dnsmasq();
#ifdef RTCONFIG_DNSPRIVACY
\t\t\tstop_stubby();
#endif
\t\t\tupdate_resolvconf();
\t\t\tstart_dnsmasq();
\t\t}
\t}
\tif (f_exists("/usr/sbin/storm-vpn-director")) {
\t\teval("/usr/sbin/storm-vpn-director");
\t\teval("/usr/sbin/storm-vpn-director", "watchdog-schedule");
\t}
\tif (f_exists("/usr/sbin/storm-game-boost"))
\t\teval("/usr/sbin/storm-game-boost");
\tstorm_run_iot_led("apply_norc", 0);
\tif (f_exists("/usr/sbin/storm-speedtest"))
\t\teval("/usr/sbin/storm-speedtest", "init");
\tif (f_exists("/usr/sbin/storm-net-tools")) {
\t\teval("/usr/sbin/storm-net-tools", "restore-blocks");
\t\tsystem("/usr/sbin/storm-net-tools clients </dev/null >/dev/null 2>&1 &");
\t}
\tif (f_exists("/usr/sbin/storm-ops"))
\t\teval("/usr/sbin/storm-ops", "schedule");
\tif (f_exists("/usr/sbin/storm-alerts"))
\t\tsystem("/usr/sbin/storm-alerts boot </dev/null >/dev/null 2>&1 &");
"""

    notif_v8 = """\telse if (!strcmp(script, "storm_oc_reboot"))
\t{
\t\tchar *prof = nvram_safe_get("storm_oc_profile");
\t\tif (f_exists("/usr/sbin/storm-oc-apply") && prof[0])
\t\t\teval("/usr/sbin/storm-oc-apply", prof, "noreboot");
\t}
\telse if (!strcmp(script, "storm_all"))
\t{
\t\tif (f_exists("/usr/sbin/storm-net-tune"))
\t\t\teval("/usr/sbin/storm-net-tune");
\t\tsystem("P=$(cat /var/run/storm-thermal-guard.pid 2>/dev/null); [ -n \\"$P\\" ] && kill \\"$P\\" 2>/dev/null; killall storm-thermal-guard >/dev/null 2>&1; i=0; while [ $i -lt 30 ] && pidof storm-thermal-guard >/dev/null 2>&1; do usleep 100000 2>/dev/null || sleep 1; i=$((i+1)); done; if pidof storm-thermal-guard >/dev/null 2>&1; then [ -n \\"$P\\" ] && kill -9 \\"$P\\" 2>/dev/null; killall -9 storm-thermal-guard >/dev/null 2>&1; rm -f /var/run/storm-thermal-guard.pid; fi; /usr/sbin/storm-thermal-guard </dev/null >/dev/null 2>&1 &");
\t\tsystem("P=$(cat /var/run/storm-dualwan-guard.pid 2>/dev/null); [ -n \\"$P\\" ] && kill \\"$P\\" 2>/dev/null; killall storm-dualwan-guard >/dev/null 2>&1; i=0; while [ $i -lt 30 ] && pidof storm-dualwan-guard >/dev/null 2>&1; do usleep 100000 2>/dev/null || sleep 1; i=$((i+1)); done; if pidof storm-dualwan-guard >/dev/null 2>&1; then [ -n \\"$P\\" ] && kill -9 \\"$P\\" 2>/dev/null; killall -9 storm-dualwan-guard >/dev/null 2>&1; rm -f /var/run/storm-dualwan-guard.pid; fi; /usr/sbin/storm-dualwan-guard </dev/null >/dev/null 2>&1 &");
\t\tif (f_exists("/usr/sbin/storm-adblock")) {
\t\t\teval("/usr/sbin/storm-adblock", "apply_norc");
\t\t\tif (f_exists("/tmp/.storm_dns_need_rc")) {
\t\t\t\tunlink("/tmp/.storm_dns_need_rc");
\t\t\t\tstop_dnsmasq();
#ifdef RTCONFIG_DNSPRIVACY
\t\t\t\tstop_stubby();
#endif
\t\t\t\tupdate_resolvconf();
\t\t\t\tstart_dnsmasq();
\t\t\t}
\t\t}
\t\tif (f_exists("/usr/sbin/storm-vpn-director")) {
\t\t\teval("/usr/sbin/storm-vpn-director");
\t\t\teval("/usr/sbin/storm-vpn-director", "watchdog-schedule");
\t\t}
\t\tif (f_exists("/usr/sbin/storm-game-boost"))
\t\t\teval("/usr/sbin/storm-game-boost");
\t\tstorm_run_iot_led("apply_norc", 1);
\t\tif (f_exists("/usr/sbin/storm-net-tools"))
\t\t\teval("/usr/sbin/storm-net-tools", "restore-blocks");
\t\tif (f_exists("/usr/sbin/storm-ops"))
\t\t\teval("/usr/sbin/storm-ops", "schedule");
\t\tif (f_exists("/usr/sbin/storm-alerts"))
\t\t\teval("/usr/sbin/storm-alerts", "status");
\t}
\telse if (!strcmp(script, "storm_iot_led"))
\t{
\t\tstorm_run_iot_led("iot_apply_norc", 1);
\t}
"""

    if "/* STORM_SERVICES_PATCH_V8 */" not in txt or "killall -9 storm-thermal-guard" not in txt:
        anchor_boot = '\trun_custom_script("services-start", 0, NULL, NULL);'
        assert anchor_boot in txt, "services-start anchor not found in services.c"
        if "/* STORM_SERVICES_PATCH" in txt:
            txt_new = re.sub(
                r"\t/\* STORM_SERVICES_PATCH[^*]*\*/[\s\S]*?(?=\trun_custom_script\(\"services-start\", 0, NULL, NULL\);)",
                lambda _m: boot_v8 + "\n",
                txt,
                count=1,
            )
            assert txt_new != txt, "failed to upgrade STORM_SERVICES_PATCH boot block in services.c"
            txt = txt_new
            txt_new2 = re.sub(
                r'\telse if \(!strcmp\(script, "storm_oc_reboot"\)\)[\s\S]*?(?=\telse\n\t\{\n\t\tfprintf\(stderr,)',
                lambda _m: notif_v8,
                txt,
                count=1,
            )
            assert txt_new2 != txt, "failed to upgrade storm_all/storm_oc_reboot block in services.c"
            txt = txt_new2
            changed = True
            print("OK upgraded services.c to v8 (+ vpn watchdog-schedule, storm-ops, storm-alerts)")
        else:
            anchor_notif = '\telse\n\t{\n\t\tfprintf(stderr,\n\t\t\t"WARNING: rc notified of unrecognized event `%s\'.\\n",\n\t\t\t\t\tscript);\n\t}'
            assert anchor_notif in txt, "unrecognized event anchor not found in services.c"
            txt = txt.replace(anchor_boot, boot_v8 + "\n" + anchor_boot, 1)
            txt = txt.replace(anchor_notif, notif_v8 + anchor_notif, 1)
            changed = True
            print("OK patched services.c (v8)")

    for tok in (
        "/* STORM_DNSMASQ_ADBLOCK_V3 */",
        'nvram_match("storm_adblock_stats", "1")',
        'fprintf(fp, "log-queries\\n");',
        'fprintf(fp, "log-facility=/tmp/storm_adblock_dns.log\\n");',
        'fprintf(fp, "log-async=25\\n");',
        "/* STORM_SERVICES_HELPER_V6 */",
        "/* STORM_SERVICES_PATCH_V8 */",
        '"/usr/sbin/storm-alerts"',
        '"/usr/sbin/storm-ops"',
        '"watchdog-schedule"',
    ):
        assert tok in txt, f"services.c post-condition failed: missing {tok}"
    assert txt.count('if (f_exists("/tmp/.storm_dns_need_rc"))') >= 2, "services.c post-condition failed: expected >=2 /tmp/.storm_dns_need_rc guards"

    if changed:
        write_text(path, txt)
    else:
        print("SKIP services.c (already patched v8)")


def patch_firewall_c():
    path = os.path.join(SRC, "release/src/router/rc/firewall.c")
    txt = read_text(path)
    if "/* STORM_FIREWALL_PATCH_V4 */" in txt:
        assert "/* STORM_FIREWALL_PATCH_V4_VPNDIR */" in txt, "firewall.c post-condition failed: missing V4_VPNDIR"
        print("SKIP firewall.c (already patched v4)")
        return

    early_vpndir = """\tenable_ip_forward();

\t/* STORM_FIREWALL_PATCH_V4_VPNDIR */
\tif (f_exists("/usr/sbin/storm-vpn-director"))
\t\teval("/usr/sbin/storm-vpn-director");"""

    if "/* STORM_FIREWALL_PATCH_V3 */" in txt:
        old_v3_vpndir = """\t/* STORM_FIREWALL_PATCH_V3 */
\tif (f_exists("/usr/sbin/storm-vpn-director"))
\t\teval("/usr/sbin/storm-vpn-director");
"""
        assert old_v3_vpndir in txt, "v3 firewall storm-vpn-director block not found"
        assert "\tenable_ip_forward();" in txt, "enable_ip_forward anchor not found in firewall.c"
        txt = txt.replace(old_v3_vpndir, "\t/* STORM_FIREWALL_PATCH_V4 */\n", 1)
        if "/* STORM_FIREWALL_PATCH_V4_VPNDIR */" not in txt:
            txt = txt.replace("\tenable_ip_forward();", early_vpndir, 1)
        write_text(path, txt)
        print("OK upgraded firewall.c to v4 (storm-vpn-director early right after iptables-restore/enable_ip_forward)")
        return

    if "/* STORM_FIREWALL_PATCH_V2 */" in txt:
        old_v2 = """leave:\n\tfile_unlock(lock);\n\n\t/* STORM_FIREWALL_PATCH_V2 */\n\tif (f_exists("/usr/sbin/storm-vpn-director"))\n\t\teval("/usr/sbin/storm-vpn-director");\n\tif (f_exists("/usr/sbin/storm-game-boost"))\n\t\teval("/usr/sbin/storm-game-boost");\n\tif (f_exists("/usr/sbin/storm-net-tools"))\n\t\teval("/usr/sbin/storm-net-tools", "restore-blocks");\n\tif (f_exists("/usr/sbin/storm-iot-led"))\n\t\teval("/usr/sbin/storm-iot-led", "iot_tc");"""
        new_v4 = """\t/* STORM_FIREWALL_PATCH_V4 */\n\tif (f_exists("/usr/sbin/storm-game-boost"))\n\t\teval("/usr/sbin/storm-game-boost");\n\tif (f_exists("/usr/sbin/storm-net-tools"))\n\t\teval("/usr/sbin/storm-net-tools", "restore-blocks");\n\tif (f_exists("/usr/sbin/storm-iot-led"))\n\t\teval("/usr/sbin/storm-iot-led", "iot_tc");\n\nleave:\n\tfile_unlock(lock);"""
        assert old_v2 in txt, "v2 firewall unlock anchor not found"
        assert "\tenable_ip_forward();" in txt, "enable_ip_forward anchor not found in firewall.c"
        txt = txt.replace(old_v2, new_v4, 1)
        txt = txt.replace("\tenable_ip_forward();", early_vpndir, 1)
        write_text(path, txt)
        print("OK upgraded firewall.c to v4 (early storm-vpn-director + file_lock serialized)")
        return

    if "/* STORM_FIREWALL_PATCH */" in txt:
        txt = re.sub(
            r"\t/\* STORM_FIREWALL_PATCH \*/[\s\S]*?(?=\trun_custom_script\(\"firewall-start\")",
            "",
            txt,
            count=1,
        )

    assert "\tenable_ip_forward();" in txt, "enable_ip_forward anchor not found in firewall.c"
    anchor = "leave:\n\tfile_unlock(lock);"
    assert anchor in txt, "leave/file_unlock anchor not found in firewall.c"
    hook = """\t/* STORM_FIREWALL_PATCH_V4 */
\tif (f_exists("/usr/sbin/storm-game-boost"))
\t\teval("/usr/sbin/storm-game-boost");
\tif (f_exists("/usr/sbin/storm-net-tools"))
\t\teval("/usr/sbin/storm-net-tools", "restore-blocks");
\tif (f_exists("/usr/sbin/storm-iot-led"))
\t\teval("/usr/sbin/storm-iot-led", "iot_tc");

""" + anchor
    txt = txt.replace("\tenable_ip_forward();", early_vpndir, 1)
    txt = txt.replace(anchor, hook, 1)
    assert "/* STORM_FIREWALL_PATCH_V4 */" in txt and "/* STORM_FIREWALL_PATCH_V4_VPNDIR */" in txt, "firewall.c post-condition failed"
    write_text(path, txt)
    print("OK patched firewall.c (v4)")


def patch_vpnrouting_sh():
    path = os.path.join(SRC, "release/src/router/others/vpnrouting.sh")
    txt = read_text(path)
    if "STORM_VPNROUTING_PATCH_V5" in txt:
        assert txt.count('storm-vpn-director "$script_type" "$dev"') >= 2, "vpnrouting.sh post-condition failed"
        print("SKIP others/vpnrouting.sh (already patched v5)")
        return
    # V4 hardening: safely quote/default $VPN_LOGGING/$VPN_REDIR/$VPN_FORCE/$script_type (both = and ==)
    txt = txt.replace('[ "$VPN_LOGGING" -gt "3" ]', '[ "${VPN_LOGGING:-0}" -gt "3" ]')
    txt = txt.replace('[ $script_type == "rmupdate" ]', '[ "${script_type:-}" = "rmupdate" ]')
    txt = txt.replace('[ $script_type = "rmupdate" ]', '[ "${script_type:-}" = "rmupdate" ]')
    txt = txt.replace('[ $VPN_FORCE == "1" -a $VPN_REDIR -ge "2" ]', '[ "${VPN_FORCE:-0}" = "1" -a "${VPN_REDIR:-0}" -ge "2" ]')
    txt = txt.replace('[ $script_type == "route-up" -a $VPN_REDIR -lt "2" ]', '[ "${script_type:-}" = "route-up" -a "${VPN_REDIR:-0}" -lt "2" ]')
    txt = txt.replace('[ $script_type == "route-up" ]', '[ "${script_type:-}" = "route-up" ]')
    txt = txt.replace('[ $script_type == "route-pre-down" ]', '[ "${script_type:-}" = "route-pre-down" ]')
    # V5 hardening: quote "$ENTRY", "${PRIO:-0}", and "${route_vpn_gateway:-}" safely
    txt = txt.replace('echo $ENTRY | cut', 'echo "$ENTRY" | cut')
    txt = txt.replace(
        '[ $PRIO -ge $START_PRIO -a $PRIO -le $END_PRIO ]',
        '[ "${PRIO:-0}" -ge "${START_PRIO:-0}" -a "${PRIO:-0}" -le "${END_PRIO:-0}" ]',
    )
    txt = txt.replace('ip rule del prio $PRIO', 'ip rule del prio "$PRIO"')
    txt = txt.replace('if [ "$VPN_FORCE" == "1" ]', 'if [ "${VPN_FORCE:-0}" = "1" ]')
    txt = txt.replace(
        'if [ "$route_net_gateway" != "" ]\n\t\tthen\n\t\t\tip route del default table $VPN_TBL\n\t\t\tip route add default via $route_vpn_gateway table $VPN_TBL',
        'if [ -n "${route_vpn_gateway:-}" ]\n\t\tthen\n\t\t\tip route del default table $VPN_TBL\n\t\t\tip route add default via "${route_vpn_gateway:-}" table $VPN_TBL',
    )
    txt = txt.replace(
        'ip route add default via $route_vpn_gateway table $VPN_TBL',
        'ip route add default via "${route_vpn_gateway:-}" table $VPN_TBL',
    )
    txt = txt.replace(
        'if [ "$route_net_gateway" != "" ]\n\tthen\n\t\tip route del default\n\t\tip route add default via $route_net_gateway',
        'if [ -n "${route_net_gateway:-}" ]\n\tthen\n\t\tip route del default\n\t\tip route add default via "${route_net_gateway:-}"',
    )
    if any(m in txt for m in ("STORM_VPNROUTING_PATCH_V4", "STORM_VPNROUTING_PATCH_V3", "STORM_VPNROUTING_PATCH_V2")):
        for old_m in ("# STORM_VPNROUTING_PATCH_V4", "# STORM_VPNROUTING_PATCH_V3", "# STORM_VPNROUTING_PATCH_V2"):
            txt = txt.replace(old_m, "# STORM_VPNROUTING_PATCH_V5", 1)
        write_text(path, txt)
        print("OK upgraded others/vpnrouting.sh to v5 (safe quoting for $ENTRY, $PRIO, $route_vpn_gateway)")
        return
    # Remove v1 line if present
    txt = txt.replace("# STORM_VPNROUTING_PATCH\n[ -x /usr/sbin/storm-vpn-director ] && /usr/sbin/storm-vpn-director >/dev/null 2>&1\n", "")
    hook_cmd = '[ -x /usr/sbin/storm-vpn-director ] && /usr/sbin/storm-vpn-director "$script_type" "$dev" >/dev/null 2>&1'
    # 1. Hook inside early exit when VPN_REDIR < 2 (rgw=0 or 1) so STORM VPN Director still activates on tunnel UP!
    early_anchor = '\tmy_logger "Skipping, client $VPN_UNIT not in routing policy mode"\n\trun_custom_script\n\texit 0'
    assert early_anchor in txt, "early VPN_REDIR < 2 exit anchor not found in vpnrouting.sh"
    txt = txt.replace(
        early_anchor,
        '\tmy_logger "Skipping, client $VPN_UNIT not in routing policy mode"\n\t' + hook_cmd + '\n\trun_custom_script\n\texit 0',
        1,
    )
    # 2. Hook at end of script (covers route-up in policy mode AND route-pre-down with $script_type + $dev)
    end_anchor = "run_custom_script\n\nexit 0"
    if end_anchor in txt:
        txt = txt.replace(end_anchor, "# STORM_VPNROUTING_PATCH_V5\n" + hook_cmd + "\n" + end_anchor, 1)
    else:
        txt = txt.rstrip() + "\n# STORM_VPNROUTING_PATCH_V5\n" + hook_cmd + "\n"
    write_text(path, txt)
    assert "STORM_VPNROUTING_PATCH_V5" in txt and txt.count('storm-vpn-director "$script_type" "$dev"') >= 2, "vpnrouting.sh post-condition failed"
    print("OK patched others/vpnrouting.sh (v5: rgw=0/1 UP + route-pre-down + safe quoting)")


def patch_httpd_c():
    path = os.path.join(SRC, "release/src/router/httpd/httpd.c")
    txt = read_text(path)
    changed = False

    csrf_v2_guard = """\t}
\t/* STORM_HTTPD_CSRF_V2 */
\tif (!strncmp(url, "storm_cmd.asp", 13)) {
\t\tdo_referer = CHECK_REFERER;
\t\tif (fromapp) {
\t\t\tsend_error(403, "Forbidden", NULL, "App UA not allowed.");
\t\t\treturn;
\t\t}
\t}
\tx_Setting = nvram_get_int("x_Setting");"""

    old_v1_ref = """\t\t/* STORM_HTTPD_CSRF_V1 */
\t\tif (!strncmp(url, "storm_cmd.asp", 13))
\t\t\tdo_referer = CHECK_REFERER;
\t}
\tx_Setting = nvram_get_int("x_Setting");"""

    if "/* STORM_HTTPD_CSRF_V2 */" not in txt:
        if "/* STORM_HTTPD_CSRF_V1 */" in txt:
            assert old_v1_ref in txt, "STORM_HTTPD_CSRF_V1 referer block not found in httpd.c"
            txt = txt.replace(old_v1_ref, csrf_v2_guard, 1)
            txt = txt.replace(
                """\t\t\t/* STORM_HTTPD_CSRF_V1 */
\t\t\tif (!strncmp(url, "storm_cmd.asp", 13) && strcasecmp(method, "post") != 0) {""",
                """\t\t\t/* STORM_HTTPD_CSRF_V2 */
\t\t\tif (!strncmp(url, "storm_cmd.asp", 13) && strcasecmp(method, "post") != 0) {""",
                1,
            )
            changed = True
            print("OK upgraded httpd/httpd.c to STORM_HTTPD_CSRF_V2 (Referer + fromapp 403 + 405 POST-only)")
        else:
            ref_anchor = """\t\t// check doreferer first
\t\tfor (doreferer = &mime_referers[0]; doreferer->pattern; doreferer++) {
\t\t\tif(match(doreferer->pattern, url))
\t\t\t{
\t\t\t\tdo_referer = doreferer->flag;
\t\t\t\tbreak;
\t\t\t}
\t\t}
\t}
\tx_Setting = nvram_get_int("x_Setting");"""
            assert ref_anchor in txt, "mime_referers / x_Setting anchor not found in httpd.c"
            ref_new = ref_anchor.replace('\t}\n\tx_Setting = nvram_get_int("x_Setting");', csrf_v2_guard, 1)

            input_anchor = "\t\t\tif (handler->input) {"
            assert input_anchor in txt, "handler->input anchor not found in httpd.c"
            input_new = """\t\t\t/* STORM_HTTPD_CSRF_V2 */
\t\t\tif (!strncmp(url, "storm_cmd.asp", 13) && strcasecmp(method, "post") != 0) {
\t\t\t\tsend_error(405, "Method Not Allowed", NULL, "POST required.");
\t\t\t\treturn;
\t\t\t}
""" + input_anchor

            txt = txt.replace(ref_anchor, ref_new, 1)
            txt = txt.replace(input_anchor, input_new, 1)
            changed = True
            print("OK patched httpd/httpd.c (STORM_HTTPD_CSRF_V2: Referer + fromapp 403 + 405 POST-only)")

    if "/* STORM_HTTPD_FDCLOEXEC_V1 */" not in txt:
        accept_anchor = """\t\t\tif (item->fd < 0) {
\t\t\t\tperror("accept");
\t\t\t\tfree(item);
\t\t\t\tcontinue;
\t\t\t}"""
        assert accept_anchor in txt, "accept() error block anchor not found in httpd.c"
        accept_new = accept_anchor + """

\t\t\t/* STORM_HTTPD_FDCLOEXEC_V1 */
\t\t\tfcntl(item->fd, F_SETFD, FD_CLOEXEC);"""
        txt = txt.replace(accept_anchor, accept_new, 1)
        changed = True
        print("OK patched httpd/httpd.c (STORM_HTTPD_FDCLOEXEC_V1: FD_CLOEXEC after accept)")

    assert "/* STORM_HTTPD_CSRF_V2 */" in txt, "httpd.c post-condition failed: missing STORM_HTTPD_CSRF_V2"
    assert "/* STORM_HTTPD_FDCLOEXEC_V1 */" in txt, "httpd.c post-condition failed: missing STORM_HTTPD_FDCLOEXEC_V1"
    assert "fcntl(item->fd, F_SETFD, FD_CLOEXEC);" in txt, "httpd.c post-condition failed: missing FD_CLOEXEC call"

    if changed:
        write_text(path, txt)
    else:
        print("SKIP httpd.c (already patched CSRF_V2 + FDCLOEXEC_V1)")


def patch_web_c():
    path = os.path.join(SRC, "release/src/router/httpd/web.c")
    txt = read_text(path)

    v4_func = f"""/* STORM_WEB_PATCH_V4 */
#include <sys/wait.h>
#include <fcntl.h>
#include <ctype.h>
#include <errno.h>

static void storm_dump_json_file(webs_t wp, const char *path, const char *fallback)
{{
\tFILE *fp = fopen(path, "r");
\tchar *buf = NULL;
\tsize_t len = 0, s = 0, e = 0, i = 0;
\tint valid = 0;

\tif (fp) {{
\t\tif (fseek(fp, 0, SEEK_END) == 0) {{
\t\t\tlong fsz = ftell(fp);
\t\t\tif (fsz >= 2 && fsz <= 131072 && fseek(fp, 0, SEEK_SET) == 0) {{
\t\t\t\tbuf = (char *)malloc((size_t)fsz + 1);
\t\t\t\tif (buf) {{
\t\t\t\t\tlen = fread(buf, 1, (size_t)fsz, fp);
\t\t\t\t\tbuf[len] = '\\0';
\t\t\t\t\tif (len == (size_t)fsz) {{
\t\t\t\t\t\tfor (i = 0; i < len; i++) {{
\t\t\t\t\t\t\tunsigned char uc = (unsigned char)buf[i];
\t\t\t\t\t\t\tif (uc < 0x20 && uc != '\\t' && uc != '\\n' && uc != '\\r')
\t\t\t\t\t\t\t\tbuf[i] = ' ';
\t\t\t\t\t\t}}
\t\t\t\t\t\twhile (s < len && isspace((unsigned char)buf[s])) s++;
\t\t\t\t\t\te = len;
\t\t\t\t\t\twhile (e > s && isspace((unsigned char)buf[e - 1])) e--;
\t\t\t\t\t\tif (e > s + 1 && ((buf[s] == '{{' && buf[e - 1] == '}}') || (buf[s] == '[' && buf[e - 1] == ']'))) {{
\t\t\t\t\t\t\tsize_t pos = s;
\t\t\t\t\t\t\tchar chunk[1025];
\t\t\t\t\t\t\twhile (pos < e) {{
\t\t\t\t\t\t\t\tsize_t n = e - pos;
\t\t\t\t\t\t\t\tif (n > 1024) n = 1024;
\t\t\t\t\t\t\t\tmemcpy(chunk, buf + pos, n);
\t\t\t\t\t\t\t\tchunk[n] = '\\0';
\t\t\t\t\t\t\t\twebsWrite(wp, "%s", chunk);
\t\t\t\t\t\t\t\tpos += n;
\t\t\t\t\t\t\t}}
\t\t\t\t\t\t\tvalid = 1;
\t\t\t\t\t\t}}
\t\t\t\t\t}}
\t\t\t\t\tfree(buf);
\t\t\t\t}}
\t\t\t}}
\t\t}}
\t\tfclose(fp);
\t}}
\tif (!valid)
\t\twebsWrite(wp, "%s", fallback);
}}

static int storm_is_mac(const char *s)
{{
\tint i;
\tif (!s || strlen(s) != 17) return 0;
\tfor (i = 0; i < 17; i++) {{
\t\tif (i % 3 == 2) {{
\t\t\tif (s[i] != ':') return 0;
\t\t}} else if (!isxdigit((unsigned char)s[i])) {{
\t\t\treturn 0;
\t\t}}
\t}}
\treturn 1;
}}

static int storm_is_pause_arg(const char *s)
{{
\tchar mb[18];
\tconst char *dur;
\tif (!s || strlen(s) <= 18 || s[17] != '|') return 0;
\tmemcpy(mb, s, 17);
\tmb[17] = '\\0';
\tif (!storm_is_mac(mb)) return 0;
\tdur = s + 18;
\treturn (!strcmp(dur, "15m") || !strcmp(dur, "60m") || !strcmp(dur, "morning") || !strcmp(dur, "perm"));
}}

static int storm_is_host(const char *s)
{{
\tsize_t i, len;
\tif (!s) return 0;
\tlen = strlen(s);
\tif (len < 1 || len > 63 || !isalnum((unsigned char)s[0])) return 0;
\tfor (i = 0; i < len; i++) {{
\t\tunsigned char c = (unsigned char)s[i];
\t\tif (!(isalnum(c) || c == '.' || c == '-' || c == '_')) return 0;
\t}}
\treturn 1;
}}

/* STORM_SPAWN_BG_V2 */
static int storm_spawn_bg(char *const argv[])
{{
\tpid_t p = fork();
\tif (p < 0)
\t\treturn -1;
\tif (p == 0) {{
\t\tpid_t p2 = fork();
\t\tif (p2 == 0) {{
\t\t\tint fd, cfd;
\t\t\tsetsid();
\t\t\tfor (cfd = 3; cfd <= 255; cfd++)
\t\t\t\tclose(cfd);
\t\t\tfd = open("/dev/null", O_RDWR);
\t\t\tif (fd >= 0) {{
\t\t\t\tdup2(fd, 0);
\t\t\t\tdup2(fd, 1);
\t\t\t\tdup2(fd, 2);
\t\t\t\tif (fd > 2) close(fd);
\t\t\t}}
\t\t\texecv(argv[0], argv);
\t\t\t_exit(127);
\t\t}}
\t\t_exit(p2 < 0 ? 1 : 0);
\t}} else {{
\t\tint st = 0;
\t\twhile (waitpid(p, &st, 0) < 0) {{
\t\t\tif (errno == EINTR)
\t\t\t\tcontinue;
\t\t\treturn -1;
\t\t}}
\t\tif (!WIFEXITED(st) || WEXITSTATUS(st) != 0)
\t\t\treturn -1;
\t}}
\treturn 0;
}}

/* STORM_WEB_TELEMETRY_V4 */
static int ej_storm_telemetry(int eid, webs_t wp, int argc, char_t **argv)
{{
\tdouble qtn_t = 0.0;
\tstruct stat st;
\ttime_t now = time(NULL);
\tconst char *wreg_raw = nvram_safe_get("storm_wifi_region");
\tconst char *wreg = "all";
\tif (!strcmp(wreg_raw, "us") || !strcmp(wreg_raw, "eu") || !strcmp(wreg_raw, "ru") || !strcmp(wreg_raw, "stock"))
\t\twreg = wreg_raw;
\tif (stat("/tmp/storm_qtn_temp", &st) == 0 && st.st_size > 0 && st.st_size <= 64 &&
\t    now >= st.st_mtime && (now - st.st_mtime) <= 120) {{
\t\tFILE *qf = fopen("/tmp/storm_qtn_temp", "r");
\t\tif (qf) {{
\t\t\tchar tb[64];
\t\t\tif (fgets(tb, sizeof(tb), qf)) {{
\t\t\t\tdouble tv = strtod(tb, NULL);
\t\t\t\tif (tv > 5.0 && tv < 140.0)
\t\t\t\t\tqtn_t = tv;
\t\t\t}}
\t\t\tfclose(qf);
\t\t}}
\t}}
\twebsWrite(wp, "{{\\"version\\":\\"{STORM_VER}\\",\\"qtn_temp\\":%.1f,\\"wifi_region\\":\\"%s\\",\\"wifi_force40\\":%d,\\"telemetry\\":", qtn_t, wreg, nvram_get_int("storm_wifi_force40"));
\tstorm_dump_json_file(wp, "/tmp/storm_telemetry.json", "{{}}");
\twebsWrite(wp, ",\\"history\\":");
\tstorm_dump_json_file(wp, "/tmp/storm_history.json", "[]");
\twebsWrite(wp, ",\\"dualwan\\":");
\tstorm_dump_json_file(wp, "/tmp/storm_dualwan.json", "{{}}");
\twebsWrite(wp, ",\\"adblock\\":");
\tstorm_dump_json_file(wp, "/tmp/storm_adblock.json", "{{}}");
\twebsWrite(wp, ",\\"speedtest\\":");
\tstorm_dump_json_file(wp, "/tmp/storm_speedtest.json", "{{}}");
\twebsWrite(wp, ",\\"vpndir\\":");
\tstorm_dump_json_file(wp, "/tmp/storm_vpndir.json", "{{}}");
\twebsWrite(wp, ",\\"game\\":");
\tstorm_dump_json_file(wp, "/tmp/storm_game.json", "{{}}");
\twebsWrite(wp, ",\\"clients\\":");
\tstorm_dump_json_file(wp, "/tmp/storm_clients.json", "[]");
\twebsWrite(wp, ",\\"diag\\":");
\tstorm_dump_json_file(wp, "/tmp/storm_diag.json", "{{}}");
\twebsWrite(wp, ",\\"iot_led\\":");
\tstorm_dump_json_file(wp, "/tmp/storm_iot_led.json", "{{}}");
\twebsWrite(wp, ",\\"alerts\\":");
\tstorm_dump_json_file(wp, "/tmp/storm_alerts.json", "{{}}");
\twebsWrite(wp, ",\\"ops\\":");
\tstorm_dump_json_file(wp, "/tmp/storm_ops.json", "{{}}");
\twebsWrite(wp, ",\\"vpn_wd\\":");
\tstorm_dump_json_file(wp, "/tmp/storm_vpn_wd.json", "{{}}");
\twebsWrite(wp, ",\\"health\\":");
\tstorm_dump_json_file(wp, "/tmp/storm_arch_health.json", "{{}}");
\twebsWrite(wp, "}}");
\treturn 0;
}}

static int ej_storm_cmd(int eid, webs_t wp, int argc, char_t **argv)
{{
\tchar *cmd = websGetVar(wp, "cmd", "");
\tchar *arg = websGetVar(wp, "arg", "");
\tint ok = 0;

\tif (!strcmp(cmd, "speedtest")) {{
\t\tchar *tgt = (!strcmp(arg, "wan0") || !strcmp(arg, "wan1")) ? arg : "auto";
\t\tchar *av[] = {{ "/usr/sbin/storm-speedtest", "run", tgt, NULL }};
\t\tok = (storm_spawn_bg(av) == 0) ? 1 : 0;
\t}} else if (!strcmp(cmd, "adblock_update")) {{
\t\tchar *av[] = {{ "/usr/sbin/storm-adblock", "update", NULL }};
\t\tok = (storm_spawn_bg(av) == 0) ? 1 : 0;
\t}} else if (!strcmp(cmd, "adblock_stats")) {{
\t\tchar *av[] = {{ "/usr/sbin/storm-adblock", "stats", NULL }};
\t\tok = (storm_spawn_bg(av) == 0) ? 1 : 0;
\t}} else if (!strcmp(cmd, "vpn_wd_check")) {{
\t\tchar *av[] = {{ "/usr/sbin/storm-vpn-director", "watchdog", NULL }};
\t\tok = (storm_spawn_bg(av) == 0) ? 1 : 0;
\t}} else if (!strcmp(cmd, "alert_test")) {{
\t\tchar *av[] = {{ "/usr/sbin/storm-alerts", "test", NULL }};
\t\tok = (storm_spawn_bg(av) == 0) ? 1 : 0;
\t}} else if (!strcmp(cmd, "diag") && storm_is_host(arg)) {{
\t\tchar *av[] = {{ "/usr/sbin/storm-net-tools", "diag", arg, NULL }};
\t\tok = (storm_spawn_bg(av) == 0) ? 1 : 0;
\t}} else if (!strcmp(cmd, "wol") && storm_is_mac(arg)) {{
\t\tchar *av[] = {{ "/usr/sbin/storm-net-tools", "wol", arg, NULL }};
\t\tok = (storm_spawn_bg(av) == 0) ? 1 : 0;
\t}} else if (!strcmp(cmd, "client_block") && storm_is_mac(arg)) {{
\t\tchar *av[] = {{ "/usr/sbin/storm-net-tools", "block", arg, NULL }};
\t\tok = (storm_spawn_bg(av) == 0) ? 1 : 0;
\t}} else if (!strcmp(cmd, "client_unblock") && storm_is_mac(arg)) {{
\t\tchar *av[] = {{ "/usr/sbin/storm-net-tools", "unblock", arg, NULL }};
\t\tok = (storm_spawn_bg(av) == 0) ? 1 : 0;
\t}} else if (!strcmp(cmd, "client_pause") && storm_is_pause_arg(arg)) {{
\t\tchar mac_buf[18];
\t\tchar *av[5];
\t\tmemcpy(mac_buf, arg, 17);
\t\tmac_buf[17] = '\\0';
\t\tav[0] = "/usr/sbin/storm-net-tools";
\t\tav[1] = "pause";
\t\tav[2] = mac_buf;
\t\tav[3] = arg + 18;
\t\tav[4] = NULL;
\t\tok = (storm_spawn_bg(av) == 0) ? 1 : 0;
\t}} else if (!strcmp(cmd, "client_unpause") && storm_is_mac(arg)) {{
\t\tchar *av[] = {{ "/usr/sbin/storm-net-tools", "unpause", arg, NULL }};
\t\tok = (storm_spawn_bg(av) == 0) ? 1 : 0;
\t}} else if (!strcmp(cmd, "clients_refresh")) {{
\t\tchar *av[] = {{ "/usr/sbin/storm-net-tools", "clients", NULL }};
\t\tok = (storm_spawn_bg(av) == 0) ? 1 : 0;
\t}} else if (!strcmp(cmd, "led_toggle") && (!strcmp(arg, "on") || !strcmp(arg, "off") || !strcmp(arg, "auto"))) {{
\t\tchar *av[] = {{ "/usr/sbin/storm-iot-led", "led", arg, NULL }};
\t\tok = (storm_spawn_bg(av) == 0) ? 1 : 0;
\t}} else if (!strcmp(cmd, "diag_bundle")) {{
\t\tchar *av[] = {{ "/usr/sbin/storm-ops", "diag-bundle", NULL }};
\t\tok = (storm_spawn_bg(av) == 0) ? 1 : 0;
\t}} else if (!strcmp(cmd, "alerts_flush")) {{
\t\tchar *av[] = {{ "/usr/sbin/storm-alerts", "flush-queue", NULL }};
\t\tok = (storm_spawn_bg(av) == 0) ? 1 : 0;
\t}}

\twebsWrite(wp, "{{\\"ok\\":%s,\\"cmd\\":\\"%s\\"}}", ok ? "true" : "false", ok ? cmd : "invalid");
\treturn 0;
}}

"""

    ej_anchor = "struct ej_handler ej_handlers[] = {"
    assert ej_anchor in txt, "ej_handlers anchor not found in web.c"

    cmd_post_fn = """/* STORM_WEB_CMD_POST_V1 */
static void do_storm_cmd_post(char *url, FILE *stream, int len, char *boundary)
{
\tint cap = (int)sizeof(post_buf) - 1;
\tint to_read = 0, got = 0;
\t(void)url;
\t(void)boundary;
\tinit_cgi(NULL);
\tmemset(post_buf, 0, sizeof(post_buf));
\tmemset(post_buf_backup, 0, sizeof(post_buf_backup));
\tmemset(post_json_buf, 0, sizeof(post_json_buf));
\tif (len > 0 && stream) {
\t\tto_read = (len < cap) ? len : cap;
\t\twhile (got < to_read && !feof(stream) && !ferror(stream)) {
\t\t\tsize_t n = fread(post_buf + got, 1, (size_t)(to_read - got), stream);
\t\t\tif (n == 0)
\t\t\t\tbreak;
\t\t\tgot += (int)n;
\t\t}
\t\tpost_buf[got] = '\\0';
\t\tlen -= got;
\t\twhile (len > 0 && !feof(stream) && !ferror(stream)) {
\t\t\tif (fgetc(stream) == EOF)
\t\t\t\tbreak;
\t\t\tlen--;
\t\t}
\t}
\tif (got > 0)
\t\tsnprintf(post_buf_backup, sizeof(post_buf_backup), "?%s", post_buf);
\tinit_cgi(post_buf);
}

"""

    def _assert_web_post(content):
        for tok in (
            "/* STORM_WEB_PATCH_V4 */",
            "/* STORM_SPAWN_BG_V2 */",
            "/* STORM_WEB_TELEMETRY_V4 */",
            "/* STORM_WEB_CMD_POST_V1 */",
            "storm_is_pause_arg",
            "/tmp/storm_alerts.json",
            "/tmp/storm_ops.json",
            "/tmp/storm_vpn_wd.json",
            '"alert_test"',
            '"adblock_stats"',
            '"vpn_wd_check"',
            '"client_pause"',
            '"client_unpause"',
            "setsid();",
            "close(cfd);",
            "/tmp/storm_qtn_temp",
            "storm_spawn_bg(av) == 0",
            "do_storm_cmd_post",
            '"image/webp"',
            STORM_VER,
        ):
            assert tok in content, f"web.c post-condition failed: missing {tok}"
        m_t = re.search(r"static int ej_storm_telemetry\([\s\S]*?\n\}", content)
        assert m_t and "get_qtn_temperature" not in m_t.group(0), "web.c post-condition failed: get_qtn_temperature still in ej_storm_telemetry"

    if any(m in txt for m in ("/* STORM_WEB_PATCH_V4 */", "/* STORM_WEB_PATCH_V3 */", "/* STORM_WEB_PATCH_V2 */")):
        txt2 = re.sub(
            r'/\* STORM_WEB_PATCH_V[234] \*/[\s\S]*?(?=struct ej_handler ej_handlers\[\] = \{)',
            lambda _m: v4_func,
            txt,
            count=1,
        )
        assert "/* STORM_WEB_PATCH_V4 */" in txt2, "failed to replace STORM_WEB_PATCH_V2/V3/V4 block in web.c"
        get_anchor = "static void do_html_get(char *url, int len, char *boundary){"
        if "/* STORM_WEB_CMD_POST_V1 */" in txt2:
            if get_anchor in txt2:
                txt2 = re.sub(
                    r"/\* STORM_WEB_CMD_POST_V1 \*/[\s\S]*?(?=static void do_html_get\()",
                    lambda _m: cmd_post_fn,
                    txt2,
                    count=1,
                )
        else:
            assert get_anchor in txt2, "do_html_get anchor not found in web.c"
            txt2 = txt2.replace(get_anchor, cmd_post_fn + get_anchor, 1)
        if '"storm_rma_bundle.tar.gz"' not in txt2:
            txt2 = txt2.replace(
                '\t{ "storm_cmd.asp", "application/json", no_cache_IE7, do_storm_cmd_post, do_ej, do_auth },',
                '\t{ "storm_cmd.asp", "application/json", no_cache_IE7, do_storm_cmd_post, do_ej, do_auth },\n\t{ "storm_rma_bundle.tar.gz", "application/gzip", no_cache_IE7, NULL, do_file, do_auth },',
                1,
            )
        txt2 = txt2.replace(
            '\t{ "storm_cmd.asp", "application/json", no_cache_IE7, do_html_post_and_get, do_ej, do_auth },',
            '\t{ "storm_cmd.asp", "application/json", no_cache_IE7, do_storm_cmd_post, do_ej, do_auth },',
        )
        if '"image/webp"' not in txt2:
            txt2 = txt2.replace(
                '\t{ "storm/**.svg", "image/svg+xml", cache_object, NULL, do_file, NULL },',
                '\t{ "storm/**.svg", "image/svg+xml", cache_object, NULL, do_file, NULL },\n\t{ "storm/**.webp", "image/webp", cache_object, NULL, do_file, NULL },\n\t{ "**.webp", "image/webp", cache_object, NULL, do_file, NULL },',
                1,
            )
        txt2 = txt2.replace('\t{ "storm/*", MIME_EXCEPTION_MAINPAGE },\n', "")
        txt2 = txt2.replace('\t{ "storm/fonts/*", MIME_EXCEPTION_MAINPAGE },\n', "")
        _assert_web_post(txt2)
        if txt2 != txt:
            write_text(path, txt2)
            print(f"OK upgraded web.c to v4 ({STORM_VER} + alerts/ops/vpn_wd + client_pause/unpause)")
        else:
            print(f"SKIP web.c (already patched v4 {STORM_VER})")
        return

    if "/* STORM_WEB_PATCH */" in txt:
        txt = re.sub(r'/\* STORM_WEB_PATCH \*/[\s\S]*?(?=struct ej_handler ej_handlers\[\] = \{)', lambda _m: v4_func, txt, count=1)
        if "/* STORM_WEB_CMD_POST_V1 */" not in txt:
            get_anchor = "static void do_html_get(char *url, int len, char *boundary){"
            assert get_anchor in txt, "do_html_get anchor not found in web.c"
            txt = txt.replace(get_anchor, cmd_post_fn + get_anchor, 1)
        if '"storm_cmd"' not in txt:
            txt = txt.replace(
                '\t{ "storm_telemetry", ej_storm_telemetry },',
                '\t{ "storm_telemetry", ej_storm_telemetry },\n\t{ "storm_cmd", ej_storm_cmd },',
                1,
            )
        if '"storm_cmd.asp"' not in txt:
            txt = txt.replace(
                '\t{ "storm_api.asp", "application/json", no_cache_IE7, do_html_post_and_get, do_ej, do_auth },',
                '\t{ "storm_api.asp", "application/json", no_cache_IE7, do_html_post_and_get, do_ej, do_auth },\n\t{ "storm_cmd.asp", "application/json", no_cache_IE7, do_storm_cmd_post, do_ej, do_auth },',
                1,
            )
        else:
            txt = txt.replace(
                '\t{ "storm_cmd.asp", "application/json", no_cache_IE7, do_html_post_and_get, do_ej, do_auth },',
                '\t{ "storm_cmd.asp", "application/json", no_cache_IE7, do_storm_cmd_post, do_ej, do_auth },',
            )
        _assert_web_post(txt)
        write_text(path, txt)
        print(f"OK upgraded web.c to v4 ({STORM_VER} + storm_cmd.asp POST-only)")
        return

    # Fresh unpatched tree
    if "/* STORM_WEB_CMD_POST_V1 */" not in txt:
        get_anchor = "static void do_html_get(char *url, int len, char *boundary){"
        assert get_anchor in txt, "do_html_get anchor not found in web.c"
        txt = txt.replace(get_anchor, cmd_post_fn + get_anchor, 1)
    txt = txt.replace(
        ej_anchor,
        v4_func + ej_anchor + '\n\t{ "storm_telemetry", ej_storm_telemetry },\n\t{ "storm_cmd", ej_storm_cmd },',
        1,
    )

    mime_anchor = 'struct mime_handler mime_handlers[] = {'
    assert mime_anchor in txt, "mime_handlers anchor not found in web.c"
    mime_entries = """struct mime_handler mime_handlers[] = {
\t{ "storm_api.asp", "application/json", no_cache_IE7, do_html_post_and_get, do_ej, do_auth },
\t{ "storm_cmd.asp", "application/json", no_cache_IE7, do_storm_cmd_post, do_ej, do_auth },
\t{ "storm_rma_bundle.tar.gz", "application/gzip", no_cache_IE7, NULL, do_file, do_auth },
\t{ "**.woff2", "font/woff2", cache_object, NULL, do_file, NULL },
\t{ "**.ico", "image/x-icon", cache_object, NULL, do_file, NULL },
\t{ "storm/**.css", "text/css", cache_object, NULL, do_file, NULL },
\t{ "storm/**.js", "text/javascript", cache_object, NULL, do_file, NULL },
\t{ "storm/**.png", "image/png", cache_object, NULL, do_file, NULL },
\t{ "storm/**.svg", "image/svg+xml", cache_object, NULL, do_file, NULL },
\t{ "storm/**.webp", "image/webp", cache_object, NULL, do_file, NULL },
\t{ "**.webp", "image/webp", cache_object, NULL, do_file, NULL },"""
    txt = txt.replace(mime_anchor, mime_entries, 1)

    exc_anchor = '{ "images/New_ui/icon_titleName.png", MIME_EXCEPTION_MAINPAGE},'
    assert exc_anchor in txt, "except_mime_handlers anchor not found in web.c"
    exc_entries = exc_anchor + """
\t{ "storm/**", MIME_EXCEPTION_MAINPAGE },
\t{ "favicon.ico", MIME_EXCEPTION_MAINPAGE },
\t{ "images/favicon.png", MIME_EXCEPTION_MAINPAGE },"""
    txt = txt.replace(exc_anchor, exc_entries, 1)

    _assert_web_post(txt)
    write_text(path, txt)
    print(f"OK patched web.c (v4 {STORM_VER})")


def patch_www_sources():
    www_dir = os.path.join(SRC, "release/src/router/www")

    # 1. Inline storm-fonts.css + storm-aurora.css into index_style.css, form_style.css, and qis/qis_style.css
    #    so EVERY page (main UI, QIS wizard, QIS iframes, device-map, popups) gets STORM LIMITS 2.0 with winning cascade
    fonts_css = read_text(os.path.join(ASSETS, "fonts/storm-fonts.css"))
    aurora_css = read_text(os.path.join(OVERLAY, "www/storm/storm-aurora.css"))
    aurora_css = re.sub(r'@import\s+(?:url\([^)]+\)|["\'][^"\']+["\'])\s*;?\s*', "", aurora_css)
    inline_payload = "\n\n/* STORM AURORA FLUID INLINE */\n" + fonts_css + "\n" + aurora_css + "\n"
    assert "@import" not in inline_payload, "index_style.css post-condition failed: leftover @import"
    idx_css_path = os.path.join(www_dir, "index_style.css")
    ct = re.sub(r"\n?/\* STORM AURORA FLUID[\s\S]*$", "", read_text(idx_css_path))
    idx_out = ct.rstrip() + inline_payload
    assert "STORM AURORA FLUID INLINE" in idx_out and "@import" not in idx_out, "index_style.css post-condition failed"
    write_text(idx_css_path, idx_out)
    print("OK patched www/index_style.css (inlined fonts + aurora CSS once, zero @import)")
    # Keep form_style.css and qis/qis_style.css lean (no 3x CSS duplication!)
    for lean_css in ["form_style.css", "qis/qis_style.css"]:
        lp = os.path.join(www_dir, lean_css)
        if os.path.exists(lp):
            lt = read_text(lp)
            lt2 = re.sub(r"\n?/\* STORM AURORA FLUID[\s\S]*$", "", lt).rstrip() + "\n"
            if lt2 != lt:
                write_text(lp, lt2)
                print(f"OK kept www/{lean_css} lean (removed duplicate inline)")

    # 2. Register Центр STORM natively in menuTree files
    storm_menu_entry = """{
\t\t\tmenuName: "Центр STORM",
\t\t\tindex: "menu_StormCenter",
\t\t\ttab: [
\t\t\t\t{url: "STORM_Center.asp", tabName: "__HIDE__"},
\t\t\t\t{url: "NULL", tabName: "__INHERIT__"}
\t\t\t]
\t\t},
\t\t"""
    for mt_rel in [
        "require/menuTrees/menuTree_bwdpi_traffic_analyzer.js",
        "require/modules/menuTree.js",
    ]:
        mtp = os.path.join(www_dir, mt_rel)
        if os.path.exists(mtp):
            mtxt = read_text(mtp)
            if "menu_StormCenter" not in mtxt:
                m_idx = re.search(r"\{\s*menuName:\s*\"<#menu1#>\",\s*index:\s*\"menu_Index\"", mtxt)
                if not m_idx:
                    m_idx = re.search(r"\{\s*menuName:[^\n]+,\s*index:\s*\"menu_Index\"", mtxt)
                assert m_idx, f"menu_Index anchor not found in {mt_rel}"
                mtxt = mtxt[:m_idx.start()] + storm_menu_entry + mtxt[m_idx.start():]
                write_text(mtp, mtxt)
                print(f"OK patched www/{mt_rel}")
            elif 'menuName: "STORM CENTER"' in mtxt:
                mtxt = mtxt.replace('menuName: "STORM CENTER"', 'menuName: "Центр STORM"')
                write_text(mtp, mtxt)
            assert "menu_StormCenter" in read_text(mtp), f"{mt_rel} post-condition failed"

    # 3. state.js -> synchronous zero-FOUC early theme init at VERY TOP + strip Merlin URLs + auto-load /storm/storm-ui.js?v={STORM_VER}
    state_js_path = os.path.join(www_dir, "state.js")
    txt = read_text(state_js_path)
    orig_state = txt
    early_js_block = f"/* STORM_EARLY_THEME_V1 */\n(function(){{{STORM_THEME_INIT_JS}}})();\n"
    if "/* STORM_EARLY_THEME_V1 */" in txt:
        txt = re.sub(
            r"/\* STORM_EARLY_THEME_V1 \*/\n[\s\S]*?\}\)\(\);\n?",
            lambda _m: early_js_block,
            txt,
            count=1,
        )
    else:
        txt = early_js_block + txt
    txt = txt.replace(
        'href="https://www.asuswrt-merlin.net/" target="_blank"',
        'href="STORM_Center.asp"',
    )
    txt = txt.replace(
        'href="https://www.asuswrt-merlin.net/"',
        'href="STORM_Center.asp"',
    )
    txt = txt.replace(
        'return "https://www.asuswrt-merlin.net/";',
        'return "STORM_Center.asp";',
    )
    assert "asuswrt-merlin.net" not in txt, "state.js post-condition failed: asuswrt-merlin.net remains"
    if "storm-ui.js" not in txt:
        loader = f"""
/* STORM ASUS RT-87U Auto-Loader */
(function(){{
  if (!window.STORM_UI && !document.getElementById("storm-ui-script")) {{
    var s = document.createElement("script");
    s.id = "storm-ui-script";
    s.type = "text/javascript";
    s.src = "/storm/storm-ui.js?v={STORM_VER}";
    (document.head || document.documentElement).appendChild(s);
  }}
}})();
"""
        txt = txt + loader
    else:
        txt = re.sub(
            r's\.src\s*=\s*"/storm/storm-ui\.js(?:\?v=[^"]*)?";',
            f's.src = "/storm/storm-ui.js?v={STORM_VER}";',
            txt,
        )
    assert txt.startswith("/* STORM_EARLY_THEME_V1 */") and "data-storm-theme" in txt[:1200], "state.js early theme post-condition failed"
    assert f'/storm/storm-ui.js?v={STORM_VER}' in txt, "state.js storm-ui.js version post-condition failed"
    if txt != orig_state:
        write_text(state_js_path, txt)
        print(f"OK patched www/state.js (early theme init + Merlin URLs stripped + ?v={STORM_VER})")
    else:
        print(f"SKIP www/state.js (already patched {STORM_VER})")

    # 4. Main_Login.asp -> STORM AURORA FLUID Login Skin + Early Theme + Branding
    login_path = os.path.join(www_dir, "Main_Login.asp")
    orig_login = read_text(login_path)
    txt = orig_login
    if "storm-login.css" not in txt:
        txt = txt.replace("<title>ASUS Login</title>", "<title>STORM ASUS RT-87U</title>", 1)
        inject_head = (
            f'<link rel="stylesheet" type="text/css" href="/storm/storm-aurora.css?v={STORM_VER}">\n'
            '<link rel="stylesheet" type="text/css" href="/storm/storm-login.css">\n'
            f'<script type="text/javascript" src="/storm/storm-ui.js?v={STORM_VER}"></script>\n'
            "</head>"
        )
        assert "</head>" in txt, "</head> not found in Main_Login.asp"
        txt = txt.replace("</head>", inject_head, 1)
        txt = txt.replace(
            '<div class="prod_madelName"><#Web_Title2#></div>',
            f'<div class="prod_madelName">STORM ASUS RT-87U | {STORM_VER}</div>',
            1,
        )
    else:
        txt = re.sub(r"STORM ASUS RT-87U (?:&middot;|\|) 1\.0\.\d+", f"STORM ASUS RT-87U | {STORM_VER}", txt)
        txt = re.sub(r"/storm/storm-aurora\.css(?:\?v=[^\"]*)?", f"/storm/storm-aurora.css?v={STORM_VER}", txt)
        txt = re.sub(r"/storm/storm-ui\.js(?:\?v=[^\"]*)?", f"/storm/storm-ui.js?v={STORM_VER}", txt)
    txt = inject_early_theme_in_head(txt)
    assert "storm-login.css" in txt and f"storm-aurora.css?v={STORM_VER}" in txt and f"storm-ui.js?v={STORM_VER}" in txt, "Main_Login.asp post-condition failed"
    assert f"STORM ASUS RT-87U | {STORM_VER}" in txt and "&middot;" not in txt and 'id="storm-early-theme"' in txt, "Main_Login.asp early-theme/version post-condition failed"
    if txt != orig_login:
        write_text(login_path, txt)
        print(f"OK updated www/Main_Login.asp ({STORM_VER} + early theme)")

    # 5. Update RU.dict & EN.dict Web_Title2 cleanly + RU.dict typos + Device Discovery localization + normalize U+2012..U+2015 dashes
    for dname in ["RU.dict", "EN.dict"]:
        dp = os.path.join(www_dir, dname)
        if os.path.exists(dp):
            with open(dp, "rb") as _df:
                raw = _df.read()
            has_bom = raw.startswith(b"\xef\xbb\xbf")
            dtxt = raw.decode("utf-8-sig", errors="replace")
            dtxt2 = re.sub(r"[\u2012\u2013\u2014\u2015]", "-", dtxt)
            dtxt2 = re.sub(r"(?m)^Web_Title2=.*$", "Web_Title2=STORM ASUS RT-87U", dtxt2)
            dtxt2 = re.sub(
                r"(?m)^Web_Title=.*$",
                "Web_Title=STORM ASUS RT-87U - Беспроводной маршрутизатор" if dname == "RU.dict" else "Web_Title=STORM ASUS RT-87U - Wireless Router",
                dtxt2,
            )
            if dname == "RU.dict":
                dtxt2 = dtxt2.replace("=Зкспорт", "=Экспорт")
                dtxt2 = dtxt2.replace("Переключение портовпозволяет", "Переключение портов позволяет")
                dtxt2 = dtxt2.replace("Условие Failover Trigge", "Условие переключения Failover")
                dtxt2 = dtxt2.replace("Не клиента", "Нет клиентов")
                dtxt2 = dtxt2.replace("Максимум :", "Максимум:")
                dtxt2 = dtxt2.replace(
                    'Click <a style="text-decoration:underline" href="Advanced_SwitchCtrl_Content.asp?af=ctf_disable_force">HERE</a> to disable NAT Acceleration.',
                    'Нажмите <a style="text-decoration:underline" href="Advanced_SwitchCtrl_Content.asp?af=ctf_disable_force">здесь</a>, чтобы отключить аппаратное ускорение NAT.',
                )
                dtxt2 = dtxt2.replace(
                    "когда сетевым устройствам требуются неограниченный доступ",
                    "когда сетевым устройствам требуется неограниченный доступ",
                )
                dtxt2 = dtxt2.replace("  <a href=", " <a href=")
                dtxt2 = dtxt2.replace("</a>  ", "</a> ")
                dtxt2 = re.sub(
                    r"(?m)^deviceDiscorvy2=.*$",
                    r'deviceDiscorvy2=В режиме повторителя IP-адрес, назначаемый сервером DHCP, изменится. Установите и используйте <a href=\"http://dlcdnet.asus.com/pub/ASUS/LiveUpdate/Release/Wireless/Discovery.zip\" style=\"font-family:Lucida Console;text-decoration:underline;color:#FC0;\">утилиту Device Discovery</a> для определения нового IP-адреса беспроводного роутера.',
                    dtxt2,
                )
                dtxt2 = re.sub(
                    r"(?m)^deviceDiscorvy4=.*$",
                    r'deviceDiscorvy4=В режиме медиа-моста IP-адрес, назначаемый сервером DHCP, изменится. Установите и используйте <a href=\"http://dlcdnet.asus.com/pub/ASUS/LiveUpdate/Release/Wireless/Discovery.zip\" style=\"font-family:Lucida Console;text-decoration:underline;color:#FC0;\">утилиту Device Discovery</a> для определения нового IP-адреса беспроводного роутера.',
                    dtxt2,
                )
                ta_ru_updates = [
                    ("Apps", "Приложения"),
                    ("option_both_direction", "Оба"),
                    ("option_download", "Загрузка"),
                    ("option_upload", "Отдача"),
                    ("Traffic_Analyzer_monthly", "Ежемесячный трафик"),
                    ("Traffic_Analyzer_weekly", "Еженедельный трафик"),
                    ("Traffic_Analyzer_note", "Включите статистику для записи трафика."),
                    ("traffic_analysis_top5client_weekly", "5 еженедельных клиентов"),
                    ("traffic_analysis_noapps", "Нет приложений"),
                    ("FW_updated", "Обновлено"),
                ]
                for rk, rv in ta_ru_updates:
                    if re.search(rf"(?m)^{re.escape(rk)}=", dtxt2):
                        dtxt2 = re.sub(rf"(?m)^{re.escape(rk)}=.*$", f"{rk}={rv}", dtxt2)
                        assert f"{rk}={rv}" in dtxt2, f"RU.dict post-condition failed: {rk}"
                assert "Условие Failover Trigge" not in dtxt2, "RU.dict post-condition failed: Failover Trigge"
                assert "Условие переключения Failover" in dtxt2, "RU.dict post-condition failed: missing Failover fix"
                assert "Не клиента" not in dtxt2 and "Нет клиентов" in dtxt2, "RU.dict post-condition failed: clients typo"
                assert "Максимум :" not in dtxt2 and "Максимум:" in dtxt2, "RU.dict post-condition failed: Max spacing"
            assert not re.search(r"[\u2012\u2013\u2014\u2015]", dtxt2), f"{dname} post-condition failed: forbidden dash"
            out_bytes = (b"\xef\xbb\xbf" if has_bom else b"") + dtxt2.encode("utf-8")
            with open(dp, "wb") as f:
                f.write(out_bytes)
            print(f"OK patched www/{dname}")

    # 5b. Guest_network.asp -> localize Facebook Wi-Fi English string (HTML entities survive www/Makefile) + normalize dashes
    guest_path = os.path.join(www_dir, "Guest_network.asp")
    if os.path.exists(guest_path):
        gt_orig = read_text(guest_path)
        ru_fbwifi = to_html_entities(
            "Facebook Wi-Fi позволяет гостям отмечаться на вашей странице Facebook для получения "
            "бесплатного доступа к Wi-Fi. Когда посетители отмечают вашу страницу, вы можете "
            "делиться с ними предложениями и новостями."
        )
        gt_new = re.sub(r"[\u2012\u2013\u2014\u2015]", "-", gt_orig)
        gt_new = gt_new.replace(
            "Facebook Wi-Fi lets customers check in to participating businesses on Facebok for free Wi-Fi access. "
            "When people check int to your Page, you can share offers and other announcements with them.",
            ru_fbwifi,
        )
        assert "Facebok" not in gt_new and "check int" not in gt_new, "Guest_network.asp post-condition failed: Facebok/check int"
        assert not re.search(r"[\u2012\u2013\u2014\u2015]", gt_new), "Guest_network.asp post-condition failed: forbidden dash"
        if gt_new != gt_orig:
            write_text(guest_path, gt_new)
            print("OK localized Facebook Wi-Fi description & normalized dashes in www/Guest_network.asp")

    # 5c. chart.js -> honor theme-aware scale/grid/tooltip colors (used by TrafficAnalyzer_Statistic.asp)
    chart_path = os.path.join(www_dir, "chart.js")
    if os.path.exists(chart_path):
        ch_orig = read_text(chart_path)
        ch_new = ch_orig
        ch_new = ch_new.replace(
            'textColor:"#FFF",fontSize:this.options.scaleFontSize',
            'textColor:this.options.scaleFontColor,fontSize:this.options.scaleFontSize',
        )
        ch_new = ch_new.replace(
            'lineColor:"#212C30",gridLineWidth:',
            'lineColor:this.options.scaleLineColor,gridLineWidth:',
        )
        ch_new = ch_new.replace(
            'gridLineColor:"#212C30",padding:',
            'gridLineColor:(this.options.scaleShowGridLines)?this.options.scaleGridLineColor:"rgba(0,0,0,0)",padding:',
        )
        ch_new = ch_new.replace(
            'fillColor:"#0B5877",textColor:this.options.tooltipFontColor',
            'fillColor:this.options.tooltipFillColor,textColor:this.options.tooltipFontColor',
        )
        ch_new = ch_new.replace(
            'fillColor:"#2E3537",textColor:this.options.tooltipFontColor',
            'fillColor:this.options.tooltipFillColor,textColor:this.options.tooltipFontColor',
        )
        # Localize Y-axis scale units using 7-bit ASCII \uXXXX escapes
        ch_new = ch_new.replace('var unit_scale="Bytes";', 'var unit_scale="\\u0411";')
        ch_new = ch_new.replace('unit_scale="KB";', 'unit_scale="\\u041a\\u0411";')
        ch_new = ch_new.replace('unit_scale="MB";', 'unit_scale="\\u041c\\u0411";')
        ch_new = ch_new.replace('unit_scale="GB";', 'unit_scale="\\u0413\\u0411";')
        assert '"#212C30"' not in ch_new, "chart.js post-condition failed: hardcoded #212C30 remains"
        assert 'textColor:"#FFF",fontSize:this.options.scaleFontSize' not in ch_new, "chart.js post-condition failed: hardcoded #FFF remains"
        assert 'unit_scale="Bytes"' not in ch_new, "chart.js post-condition failed: English unit_scale=Bytes remains"
        assert 'unit_scale="MB"' not in ch_new, "chart.js post-condition failed: English unit_scale=MB remains"
        if ch_new != ch_orig:
            write_text(chart_path, ch_new)
            print("OK patched www/chart.js (theme-aware colors and localized Y-axis units)")

    # 5d. TrafficAnalyzer_Statistic.asp -> STORM 1.0.30 complete layout, localization, Chart.js & dd.MM.yyyy HH:mm redesign
    ta_path = os.path.join(www_dir, "TrafficAnalyzer_Statistic.asp")
    if os.path.exists(ta_path):
        def _apply_ta_date_v4(s):
            s = s.replace(
                '$("#datepicker").val(month + "/" + date + "/" + year);',
                '$("#datepicker").val(date + "." + month + "." + year);',
            )
            s = s.replace(
                "$('#datepicker').val(month + \"/\" + date + \"/\" + year);",
                "$('#datepicker').val(date + \".\" + month + \".\" + year);",
            )
            s = re.sub(
                r'\$\(\s*"#datepicker"\s*\)\.datepicker\(\{(?!\s*dateFormat\s*:)',
                '$("#datepicker").datepicker({ dateFormat: "dd.mm.yy",',
                s,
            )
            s = re.sub(
                r"function convertTime\(t\)\{[\s\S]*?\n\}",
                lambda _m: (
                    "function convertTime(t){\n"
                    "\tJS_timeObj.setTime(t*1000);\n"
                    '\tvar _d = JS_timeObj.getDate(); if(_d < 10) _d = "0" + _d;\n'
                    '\tvar _m = JS_timeObj.getMonth() + 1; if(_m < 10) _m = "0" + _m;\n'
                    '\tvar _H = JS_timeObj.getHours(); if(_H < 10) _H = "0" + _H;\n'
                    '\tvar _M = JS_timeObj.getMinutes(); if(_M < 10) _M = "0" + _M;\n'
                    '\treturn _d + "." + _m + "." + JS_timeObj.getFullYear() + " " + _H + ":" + _M;\n'
                    "}"
                ),
                s,
                count=1,
            )
            s = s.replace(
                'labels.unshift(month_temp + "/" + date_temp);',
                'labels.unshift(date_temp + "." + month_temp);',
            )
            return s

        def _assert_ta_v4(s):
            for tok in (
                "/* STORM_TA_PATCH_V4 */",
                'dateFormat: "dd.mm.yy"',
                'date + "." + month + "." + year',
                '_d + "." + _m + "." + JS_timeObj.getFullYear() + " " + _H + ":" + _M',
                'date_temp + "." + month_temp',
            ):
                assert tok in s, f"TrafficAnalyzer_Statistic.asp V4 post-condition failed: missing {tok}"
            assert 'month + "/" + date + "/" + year' not in s, "TrafficAnalyzer_Statistic.asp V4: old US datepicker val remains"
            assert 'month_temp + "/" + date_temp' not in s, "TrafficAnalyzer_Statistic.asp V4: old MM/DD chart label remains"
            assert all(ord(c) < 128 for c in s), "TrafficAnalyzer_Statistic.asp contains raw non-ASCII bytes"
            assert not re.search(r"[\u2012\u2013\u2014\u2015]", s), "TrafficAnalyzer_Statistic.asp forbidden dash"

        ta_orig = read_text(ta_path)
        if "/* STORM_TA_PATCH_V1 */" in ta_orig and "/* STORM_TA_PATCH_V2 */" not in ta_orig and "/* STORM_TA_PATCH_V3 */" not in ta_orig and "/* STORM_TA_PATCH_V4 */" not in ta_orig:
            ta_fix = re.sub(
                r'\s*\$\(this\)\.css\("color",\s*"#69DAFE"\);\s*\},\s*function\(\)\{\s*\$\("#play_icon"\)\.removeClass\("icon_play_active"\)\.addClass\("icon_play"\);\s*\$\(this\)\.css\("color",\s*"#FFF"\);\s*\}\s*\);\s*',
                "\n",
                ta_orig,
                count=1,
            )
            ta_fix = ta_fix.replace("/* STORM_TA_PATCH_V1 */", "/* STORM_TA_PATCH_V2 */")
            ta_fix = ta_fix.replace('<canvas id="traffic_chart" width="700" height="260"></canvas>', '<canvas id="traffic_chart" width="700" height="220"></canvas>')
            assert "69DAFE" not in ta_fix, "TrafficAnalyzer_Statistic.asp V1->V2 upgrade failed: leftover 69DAFE hover tail"
            assert "/* STORM_TA_PATCH_V2 */" in ta_fix
            ta_orig = ta_fix
            write_text(ta_path, ta_fix)
            print("OK upgraded www/TrafficAnalyzer_Statistic.asp (STORM_TA_PATCH_V1 -> V2)")
        if "/* STORM_TA_PATCH_V2 */" in ta_orig and "/* STORM_TA_PATCH_V3 */" not in ta_orig and "/* STORM_TA_PATCH_V4 */" not in ta_orig:
            ta_fix = ta_orig.replace(
                "animationEasing:'easeOutQuart',animationSteps:40,animateScale:false",
                "animation:false,animateRotate:false,animateScale:false",
            )
            ta_fix = ta_fix.replace("/* STORM_TA_PATCH_V2 */", "/* STORM_TA_PATCH_V3 */")
            assert "animation:false,animateRotate:false,animateScale:false" in ta_fix, "TrafficAnalyzer_Statistic.asp V2->V3 upgrade failed: pie animation disable missing"
            assert "animationEasing:'easeOutQuart'" not in ta_fix, "TrafficAnalyzer_Statistic.asp V2->V3 upgrade failed: old animationEasing remains"
            assert "/* STORM_TA_PATCH_V3 */" in ta_fix and "/* STORM_TA_PATCH_V2 */" not in ta_fix
            ta_orig = ta_fix
            write_text(ta_path, ta_fix)
            print("OK upgraded www/TrafficAnalyzer_Statistic.asp (STORM_TA_PATCH_V2 -> V3)")
        if "/* STORM_TA_PATCH_V3 */" in ta_orig and "/* STORM_TA_PATCH_V4 */" not in ta_orig:
            ta_fix = _apply_ta_date_v4(ta_orig)
            ta_fix = ta_fix.replace("/* STORM_TA_PATCH_V3 */", "/* STORM_TA_PATCH_V4 */")
            _assert_ta_v4(ta_fix)
            assert "/* STORM_TA_PATCH_V3 */" not in ta_fix
            write_text(ta_path, ta_fix)
            print("OK upgraded www/TrafficAnalyzer_Statistic.asp (STORM_TA_PATCH_V3 -> V4)")
        elif "/* STORM_TA_PATCH_V4 */" not in ta_orig:
            ta_new = re.sub(r"[\u2012\u2013\u2014\u2015]", "-", ta_orig.lstrip("\ufeff"))

            # A. Neutralize legacy hover/play/trash styles in <style> block
            ta_new, n_sty = re.subn(
                r"#top_client_table tr:hover\{[\s\S]*?\}\s*(?=<\/style>)",
                "/* STORM_TA_PATCH_V4 */\n",
                ta_new,
                count=1,
            )
            assert n_sty == 1, "TrafficAnalyzer_Statistic.asp <style> anchor not found"

            # B. Replace murky color palette + comment & inject stormTaThemeColors + redraw hook
            ta_theme_js = (
                '/* STORM_TA_PATCH_V4 */\n'
                'var color = ["#8b5cf6","#06b6d4","#10b981","#f59e0b","#ec4899","#64748b"];\n'
                'var __stormLastFlowArgs = null;\n'
                'var __stormLastPieArgs = null;\n'
                'function stormTaThemeColors(){\n'
                '\tvar isDay = /^(day|dream|elements|city)$/.test(document.documentElement.getAttribute("data-storm-theme") || "midnight");\n'
                '\treturn {\n'
                '\t\tisDay: isDay,\n'
                '\t\tpieStroke: isDay ? "#ffffff" : "#161b2e",\n'
                '\t\temptyPie: isDay ? "#e2e8f0" : "rgba(148,163,184,0.22)",\n'
                '\t\tlineFill: isDay ? "rgba(14,116,144,0.18)" : "rgba(6,182,212,0.22)",\n'
                '\t\tlineStroke: isDay ? "#0e7490" : "#22d3ee",\n'
                '\t\tpointFill: isDay ? "#0e7490" : "#e0f2fe",\n'
                '\t\tpointStroke: isDay ? "#ffffff" : "#06b6d4",\n'
                '\t\tlineOptions: {\n'
                '\t\t\tscaleFontFamily: \'"Century Gothic", "Segoe UI", sans-serif\',\n'
                '\t\t\tscaleFontSize: 11,\n'
                '\t\t\tscaleFontColor: isDay ? "#334155" : "#cbd5e1",\n'
                '\t\t\tscaleLineColor: isDay ? "rgba(15,23,42,0.18)" : "rgba(255,255,255,0.16)",\n'
                '\t\t\tscaleGridLineColor: isDay ? "rgba(15,23,42,0.08)" : "rgba(255,255,255,0.08)",\n'
                '\t\t\ttooltipFillColor: isDay ? "rgba(15,23,42,0.92)" : "rgba(15,23,42,0.96)",\n'
                '\t\t\ttooltipFontColor: "#f8fafc",\n'
                '\t\t\ttooltipFontFamily: \'"Century Gothic", "Segoe UI", sans-serif\',\n'
                '\t\t\tbezierCurveTension: 0.35,\n'
                '\t\t\tpointDotRadius: 3.5,\n'
                '\t\t\tdatasetStrokeWidth: 2.5,\n'
                '\t\t\tanimation: false\n'
                '\t\t}\n'
                '\t};\n'
                '}\n'
                'window.__STORM_REDRAW_TA_CHARTS = function(){\n'
                '\ttry {\n'
                '\t\tif (__stormLastFlowArgs && typeof flow_obj !== "undefined" && flow_obj) {\n'
                '\t\t\tdraw_flow(__stormLastFlowArgs[0], __stormLastFlowArgs[1]);\n'
                '\t\t}\n'
                '\t\tif (__stormLastPieArgs && typeof pie_obj !== "undefined" && pie_obj) {\n'
                '\t\t\tdraw_pie_chart(__stormLastPieArgs[0], __stormLastPieArgs[1], __stormLastPieArgs[2]);\n'
                '\t\t}\n'
                '\t} catch (e) {}\n'
                '};\n'
            )
            ta_new, n_col = re.subn(
                r"(?://var color[^\n]*\n)?(?:\s*//[^\n]*#b3645b[^\n]*\n)?var color\s*=\s*\[[^\]]+\];\s*",
                lambda _m: ta_theme_js,
                ta_new,
                count=1,
            )
            assert n_col == 1, "TrafficAnalyzer_Statistic.asp var color anchor not found"

            # C. Localize units & JS strings (strictly 7-bit ASCII \uXXXX escapes)
            ru_b = to_js_unicode("Б")
            ru_kb = to_js_unicode("КБ")
            ru_mb = to_js_unicode("МБ")
            ru_gb = to_js_unicode("ГБ")
            ru_nodata = to_js_unicode("Нет данных")
            ru_nodata_apps = to_js_unicode("Нет данных по приложениям")
            ru_nodata_clients = to_js_unicode("Нет данных по клиентам")
            ru_top_clients = to_js_unicode("5 активных клиентов")
            ru_more = to_js_unicode("Подробнее...")
            ru_others = to_js_unicode("Прочие")
            ru_close = to_js_unicode("Закрыть")

            ta_new = ta_new.replace('var flow_unit = "Bytes";', f'var flow_unit = "{ru_b}";')
            ta_new = ta_new.replace('flow_unit = "KB";', f'flow_unit = "{ru_kb}";')
            ta_new = ta_new.replace('flow_unit = "MB";', f'flow_unit = "{ru_mb}";')
            ta_new = ta_new.replace('flow_unit = "GB";', f'flow_unit = "{ru_gb}";')

            # Fix get_client_used_apps_info title + top_apps_list_title + empty row + semantic bar rows
            ta_new = ta_new.replace(
                'document.getElementById(\'top_client_title\').innerHTML = "App:";',
                'document.getElementById(\'top_client_title\').innerHTML = "<#traffic_analysis_appname#>:";',
            )
            ta_new = ta_new.replace(
                'if(type == "router"){\n\t\tdocument.getElementById(\'top_client_title\').innerHTML = "<#Client_Name#>:";',
                'var _tl = document.getElementById(\'top_apps_list_title\');\n\tif(_tl) _tl.innerHTML = (type == "router") ? "<#Traffic_Analyzer_TopApps#>" : "' + ru_top_clients + '";\n\tif(type == "router"){\n\t\tdocument.getElementById(\'top_client_title\').innerHTML = "<#Client_Name#>:";',
            )
            ta_new = ta_new.replace(
                'document.getElementById(\'top_client_traffic\').innerHTML = "<#traffic_analysis_notraffic#>";\n\t}',
                f'document.getElementById(\'top_client_traffic\').innerHTML = "<#traffic_analysis_notraffic#>";\n\t\tcode = "<tr class=\'storm-ta-empty-row\'><td colspan=\'3\'>" + (type == "router" ? "{ru_nodata_apps}" : "{ru_nodata_clients}") + "</td></tr>";\n\t}}',
            )
            ta_new, n_rows = re.subn(
                r'percent\s*=\s*parseInt\(\(app_traffic/total_traffic\)\*100\);\s*if\(percent\s*<\s*1\)\s*percent\s*=\s*1;\s*traffic_temp\s*=\s*translate_traffic\(app_traffic\);\s*code\s*\+=\s*"<tr>";[\s\S]*?code\s*\+=\s*"</tr>";\s*\}\s*if\(used_data_array\.length\s*>\s*5\)\{[\s\S]*?code\s*\+=\s*"</tr>";\s*\}',
                lambda _m: (
                    'percent = (total_traffic > 0) ? parseInt((app_traffic/total_traffic)*100) : 0;\n'
                    '\t\t\tif(percent < 1 && app_traffic > 0) percent = 1;\n'
                    '\t\t\tif(percent > 100) percent = 100;\n'
                    '\t\t\ttraffic_temp = translate_traffic(app_traffic);\n'
                    '\t\t\tvar _itemLabel = String(used_data_array[i][0] || "");\n'
                    '\t\t\tif(type != "router" && clientList[used_data_array[i][0]] != undefined){\n'
                    '\t\t\t\t_itemLabel = String(getClientCurrentName(used_data_array[i][0]) || _itemLabel);\n'
                    '\t\t\t}\n'
                    '\t\t\tvar _safeLabel = _itemLabel.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/\x27/g,"&#39;");\n'
                    '\t\t\tvar _safeKey = String(used_data_array[i][0] || "").replace(/[^A-Za-z0-9_.:-]/g,"");\n'
                    '\t\t\tvar _safeType = (type === "router") ? "router" : "apps";\n'
                    '\t\t\tcode += "<tr class=\'storm-ta-app-row\' onClick=\\"show_individual_info_block(\'" + _safeKey + "\', \'" + _safeType + "\')\\">";\n'
                    '\t\t\tcode += "<td class=\'storm-ta-app-name\' title=\\"" + _safeLabel + "\\">" + _safeLabel + "</td>";\n'
                    '\t\t\tcode += "<td class=\'storm-ta-app-bar-cell\'><div class=\'storm-ta-bar-track\'><div class=\'storm-ta-bar-fill\' style=\'width:" + percent + "%;\'></div></div></td>";\n'
                    '\t\t\tcode += "<td class=\'storm-ta-app-val\'>" + traffic_temp[0] + " " + traffic_temp[1] + "</td>";\n'
                    '\t\t\tcode += "</tr>";\n'
                    '\t\t}\n'
                    '\t\tif(used_data_array.length > 5){\n'
                    '\t\t\tvar _safeClientIdx = String(client_index || "").replace(/[^A-Za-z0-9_.:-]/g,"");\n'
                    '\t\t\tvar _safeMoreType = (type === "router") ? "router" : "apps";\n'
                    '\t\t\tcode += "<tr class=\'storm-ta-more-row\'><td colspan=\'3\' onclick=\\"show_all_info(\'" + _safeClientIdx + "\', \'" + _safeMoreType + "\')\\">' + ru_more + '</td></tr>";\n'
                    '\t\t}'
                ),
                ta_new,
                count=1,
            )
            assert n_rows == 1, "TrafficAnalyzer_Statistic.asp top_client_table row builder anchor not found"

            # Fix show_detail_info / show_all_info strings & ASUS semicolon syntax bug
            ta_new = ta_new.replace(
                "getClientCurrentName(mac); +'</th>'",
                'String(getClientCurrentName(mac) || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/\\x27/g,"&#39;") +\'</th>\'',
            )
            ta_new = ta_new.replace(
                "<th colspan=\"4\">App: '+ mac",
                '<th colspan="4"><#traffic_analysis_appname#>: \'+ String(mac || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/\\x27/g,"&#39;")',
            )
            ta_new = ta_new.replace("<#traffic_analysis_appname#> : ", "<#traffic_analysis_appname#>: ")
            ta_new = ta_new.replace('value="Cancel"', f'value="{ru_close}"')

            # Remove FULL inline jQuery hover color:#FFF on #introduce_demo (CSS handles all 9 themes)
            ta_new, n_hov = re.subn(
                r'/\*for play icon\*/\s*\$\("#introduce_demo"\)\.hover\([\s\S]*?\}\s*\);\s*(?=\})',
                "",
                ta_new,
                count=1,
            )
            assert n_hov == 1 and "69DAFE" not in ta_new, "TrafficAnalyzer_Statistic.asp introduce_demo hover removal failed"

            # Neutralize legacy inline black/white bar hover JS
            ta_new = re.sub(
                r"function setHover_css\(\)\{[\s\S]*?\n\}",
                "function setHover_css(){}",
                ta_new,
                count=1,
            )

            # Replace top5_info_block.style.backgroundColor = color[...] with CSS variable --ta-active-color
            ta_new = re.sub(
                r"document\.getElementById\('top5_info_block'\)\.style\.backgroundColor\s*=\s*color\[([^\]]+)\];",
                r"document.getElementById('top5_info_block').style.setProperty('--ta-active-color', color[\1] || color[0]);",
                ta_new,
            )
            # Also mark active row in change_top5_clients
            ta_new = ta_new.replace(
                "function change_top5_clients(index, type){\n\tvar duration = \"\";\n\tdocument.getElementById('top5_info_block').style.setProperty('--ta-active-color', color[index] || color[0]);",
                "function change_top5_clients(index, type){\n\tvar duration = \"\";\n\tdocument.getElementById('top5_info_block').style.setProperty('--ta-active-color', color[index] || color[0]);\n\tvar _items = document.querySelectorAll('#top5_client_banner .storm-ta-client-item');\n\tfor(var _k=0;_k<_items.length;_k++){ _items[_k].className = 'storm-ta-client-item' + (_items[_k].getAttribute('data-idx') == String(index) ? ' active' : ''); }",
            )

            # Replace draw_pie_chart empty/item markup & theme-aware options
            ta_new = ta_new.replace(
                "function draw_pie_chart(list_info, top5_info, type){\n",
                "function draw_pie_chart(list_info, top5_info, type){\n\t__stormLastPieArgs = [list_info, top5_info, type];\n\tvar _tcPie = stormTaThemeColors();\n",
            )
            ta_new = re.sub(
                r'if\(top5_info == ""\)\{\s*pieData = \[\{[\s\S]*?\}\];\s*code = \'<div[^>]*><#traffic_analysis_noclients#></div>\';\s*\}',
                lambda _m: (
                    'if(top5_info == ""){\n'
                    '\t\tpieData = [{\n'
                    '\t\t\tunit: "",\n'
                    f'\t\t\tlabel: "{ru_nodata}",\n'
                    '\t\t\tvalue: 0,\n'
                    '\t\t\tcolor: _tcPie.emptyPie,\n'
                    '\t\t\tpercent: 100,\n'
                    '\t\t\tid: "0"\n'
                    '\t\t}];\n'
                    '\t\tcode = \'<div class="storm-ta-client-item storm-ta-empty-item"><span class="storm-ta-dot"></span><span class="storm-ta-cname">\' + (type == "router" ? "<#traffic_analysis_noclients#>" : "<#traffic_analysis_noapps#>") + \'</span></div>\';\n'
                    '\t}'
                ),
                ta_new,
                count=1,
            )
            ta_new = ta_new.replace('label: "Others",', f'label: "{ru_others}",')
            ta_new, n_pie_items = re.subn(
                r"if\(i == 0\)\s*code \+= '<div onclick=\\\'change_top5_clients[\s\S]*?else if\(i != 5\)\s*code \+= '<div onclick=\\\'change_top5_clients[^\n]+;",
                lambda _m: (
                    'if(i != 5){\n'
                    '\t\t\t\tvar _pieSafeName = String((top5_info[top5_info[i]] && top5_info[top5_info[i]].name) || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/\x27/g,"&#39;");\n'
                    '\t\t\t\tcode += \'<div class="storm-ta-client-item\' + (i==0 ? \' active\' : \'\') + \'" data-idx="\' + i + \'" onclick=\\\'change_top5_clients("\' + i + \'","\' + (type === "router" ? "router" : "apps") + \'");\\\'><span class="storm-ta-dot" style="background:\' + color[i] + \';"></span><span class="storm-ta-cname">\' + _pieSafeName + \'</span><span class="storm-ta-cpct">\' + percent + \'%</span></div>\';\n'
                    '\t\t\t}'
                ),
                ta_new,
                count=1,
            )
            assert n_pie_items == 1, "TrafficAnalyzer_Statistic.asp pie legend items anchor not found"
            ta_new = ta_new.replace(
                "pie_obj.Pie(pieData, pieOptions);",
                "pie_obj.Pie(pieData, {segmentShowStroke:true,segmentStrokeWidth:2,segmentStrokeColor:_tcPie.pieStroke,animation:false,animateRotate:false,animateScale:false,tooltipFillColor:_tcPie.lineOptions.tooltipFillColor,tooltipFontColor:_tcPie.lineOptions.tooltipFontColor,tooltipFontFamily:_tcPie.lineOptions.tooltipFontFamily});",
            )

            # Update draw_flow for theme-aware Chart.js colors, :00 labels & empty-state overlay
            ta_new = ta_new.replace(
                "function draw_flow(date, traffic){\n",
                "function draw_flow(date, traffic){\n\t__stormLastFlowArgs = [date, traffic];\n\tvar _tcFlow = stormTaThemeColors();\n",
            )
            ta_new = ta_new.replace('labels.unshift(hour_temp + " h");', 'labels.unshift(hour_temp + ":00");')
            ta_new, n_flow = re.subn(
                r"flowData = \{\s*labels: labels,\s*datasets:\[\{[\s\S]*?\}\]\s*\};\s*if\(flow_flag != undefined\)\s*flow_flag\.destroy\(\);\s*flow_obj\.Line\(flowData\)",
                lambda _m: (
                    'flowData = {\n'
                    '\t\tlabels: labels,\n'
                    '\t\tdatasets:[{\n'
                    '\t\t\tfillColor : _tcFlow.lineFill,\n'
                    '\t\t\tstrokeColor : _tcFlow.lineStroke,\n'
                    '\t\t\tpointColor : _tcFlow.pointFill,\n'
                    '\t\t\tpointStrokeColor : _tcFlow.pointStroke,\n'
                    '\t\t\tdata: traffic_value,\n'
                    '\t\t\tdisplayValue : traffic_value_displayed,\n'
                    '\t\t\tunit: traffic_unit\n'
                    '\t\t}]\n'
                    '\t};\n'
                    '\tif(flow_flag != undefined)\n'
                    '\t\tflow_flag.destroy();\n'
                    '\tflow_obj.Line(flowData, _tcFlow.lineOptions);'
                ),
                ta_new,
                count=1,
            )
            assert n_flow == 1, "TrafficAnalyzer_Statistic.asp draw_flow anchor not found"
            ta_new = ta_new.replace(
                "document.getElementById('current_traffic_percent_title').innerHTML = \"<#Traffic_Analyzer_usedpercent#>\";",
                "document.getElementById('current_traffic_percent_title').innerHTML = \"<#Traffic_Analyzer_usedpercent#>\";\n"
                "\tvar _emp = document.getElementById('storm_ta_chart_empty');\n"
                "\tif(_emp) _emp.style.display = (router_total_traffic > 0) ? 'none' : 'flex';\n"
                "\tvar _cf = document.getElementById('current_traffic_field');\n"
                "\tif(_cf && !_cf.innerHTML.trim()) _cf.innerHTML = '--';\n"
                "\tvar _cp = document.getElementById('current_traffic_percent_field');\n"
                "\tif(_cp && !_cp.innerHTML.trim()) _cp.innerHTML = '0%';",
            )

            # D. Replace demo modal markup
            ta_new, n_demo = re.subn(
                r'<div id="demo_background"[\s\S]*?<div id="demo_image"[^>]*></div>\s*</div>',
                lambda _m: (
                    '<div id="demo_background" class="storm-ta-demo-overlay" style="display:none;">\n'
                    '\t\t\t\t<button type="button" class="storm-ta-demo-close" onclick="cancel_demo();" title="' + to_html_entities("Закрыть") + '">'
                    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18" stroke="var(--ico-rose, #fb7185)"/><line x1="6" y1="6" x2="18" y2="18" stroke="var(--ico-amber, #fbbf24)"/></svg></button>\n'
                    '\t\t\t\t<div id="demo_image" class="storm-ta-demo-img"></div>\n'
                    '\t\t\t</div>'
                ),
                ta_new,
                count=1,
            )
            assert n_demo == 1, "TrafficAnalyzer_Statistic.asp demo_background anchor not found"

            # E. Replace main FormTitle body with clean semantic dashboard layout (all stock IDs & events preserved)
            e_clients = to_html_entities("Клиенты")
            e_clean = to_html_entities("Очистить")
            e_clean_tip = to_html_entities("Очистить журнал статистики трафика")
            e_all_traf = to_html_entities("Весь трафик")
            e_filter = to_html_entities("Фильтр")
            e_byte = to_html_entities("Б")
            e_empty_chart = to_html_entities("Нет данных о трафике за выбранный период")
            e_empty_apps = to_html_entities("Нет данных по приложениям")
            ta_body_html = (
                '<td colspan="3" valign="top" class="storm-ta-root">\n'
                '\t\t\t\t\t\t\t\t\t<div class="storm-ta-header">\n'
                '\t\t\t\t\t\t\t\t\t\t<div class="formfonttitle"><#Traffic_Analyzer#> - <#Statistic#></div>\n'
                '\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-header-actions">\n'
                '\t\t\t\t\t\t\t\t\t\t\t<button type="button" class="storm-ta-intro-btn" id="introduce_demo" onclick="introduce_demo();">'
                '<span id="play_icon" class="storm-ta-play-svg" data-storm-ico-slot="play" data-storm-ico-sz="16"><svg class="storm-ico si-pack-sculpted_toy_hd" data-storm-icon="play" data-storm-pack="sculpted_toy_hd" viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><rect x="2.5" y="3.5" width="19" height="17" rx="4.5" fill="#db2777"/><path d="M12 3.5h5A4.5 4.5 0 0 1 21.5 8v8a4.5 4.5 0 0 1-4.5 4.5h-5v-17Z" fill="#be185d"/><path d="M9.4 7.8 17.2 12 9.4 16.2V7.8Z" fill="#fde047"/></svg></span>'
                '<span><#Introduce_demo#></span></button>\n'
                '\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-switch-wrap">\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<div align="center" class="left" style="width:94px; cursor:pointer;" id="traffic_analysis_enable"></div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<script type="text/javascript">\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t\t$(\'#traffic_analysis_enable\').iphoneSwitch(\'<% nvram_get("bwdpi_db_enable"); %>\',\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t\t\tfunction(){ switch_control(1); },\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t\t\tfunction(){ switch_control(0); }\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t\t);\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t</script>\n'
                '\t\t\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t<div class="splitLine" style="margin:6px 0 10px 0;"></div>\n'
                '\t\t\t\t\t\t\t\t\t<div class="formfontdesc"><#Traffic_Analyzer_desc#></div>\n'
                '\t\t\t\t\t\t\t\t\t<div class="storm-ta-toolbar">\n'
                '\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-toolbar-row">\n'
                '\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-field">\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<label for="datepicker" class="storm-ta-label"><#Statistic_last_date#>:</label>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<input class="input_12_table storm-ta-date-input" id="datepicker" value="" autocomplete="off">\n'
                '\t\t\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-row-right">\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<div id="statistic_hint" class="storm-ta-hint">* <#Traffic_Analyzer_note#></div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<button type="button" class="clean_log storm-ta-clean-btn" title="' + e_clean_tip + '" onClick="httpApi.cleanLog(\'traffic_analyzer\', updateTrafficAnalyzer);">'
                '<span data-storm-ico-slot="trash" data-storm-ico-sz="15" style="display:inline-flex;align-items:center;justify-content:center;line-height:0;"><svg class="storm-ico si-pack-sculpted_toy_hd" data-storm-icon="trash" data-storm-pack="sculpted_toy_hd" viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true"><path d="M5.4 7h13.2M9.2 7V4.8h5.6V7" stroke="#fb7185" stroke-width="2" stroke-linecap="round"/><path d="M7 8.4h10l-.9 10.8a1.5 1.5 0 0 1-1.5 1.3H9.4a1.5 1.5 0 0 1-1.5-1.3L7 8.4Z" fill="#64748b"/><path d="M10.2 11v6.2M13.8 11v6.2" stroke="#0f172a" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round"/></svg></span>'
                '<span>' + e_clean + '</span></button>\n'
                '\t\t\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-toolbar-row storm-ta-toolbar-filters">\n'
                '\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-field">\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<span class="storm-ta-label"><#Statistic_display_type#>:</span>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-seg">\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t\t<div id="router" class="block_filter_pressed" onclick="switch_content(this);">' + e_clients + '</div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t\t<div id="apps" class="block_filter" onclick="switch_content(this);"><#Apps#></div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-field">\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<span class="storm-ta-label"><#Statistic_show_type#>:</span>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<select class="input_option storm-ta-select" id="traffic_option" onChange="change_traffic_direction(this);">\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t\t<option value="both" selected>' + e_all_traf + '</option>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t\t<option value="down"><#option_download#></option>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t\t<option value="up"><#option_upload#></option>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t</select>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<select class="input_option storm-ta-select" id="duration_option" onChange="switch_date_type(this);">\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t\t<option value="monthly"><#diskUtility_monthly#></option>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t\t<option value="weekly"><#diskUtility_weekly#></option>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t\t<option value="daily" selected><#diskUtility_daily#></option>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t</select>\n'
                '\t\t\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t<div class="analysis_bg storm-ta-chart-card">\n'
                '\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-kpi-grid">\n'
                '\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-kpi">\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-kpi-lbl" id="current_traffic_percent_title"><#Traffic_Analyzer_usedpercent#></div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-kpi-val" id="current_traffic_percent_field">0%</div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-kpi">\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-kpi-lbl" id="current_traffic_title"><#Traffic_Analyzer_current#></div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-kpi-val" id="current_traffic_field">--</div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-kpi">\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-kpi-lbl" id="total_traffic_title"><#Traffic_Analyzer_daily#></div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-kpi-val" id="total_traffic_field">0 ' + e_byte + '</div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-kpi storm-ta-kpi-filter">\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<label for="client_option" class="storm-ta-kpi-lbl">' + e_filter + '</label>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<select class="input_option storm-ta-client-select" id="client_option" onChange="change_client(this.value);"><option value="all" selected><#traffic_analysis_allclients#></option></select>\n'
                '\t\t\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-canvas-wrap">\n'
                '\t\t\t\t\t\t\t\t\t\t\t<canvas id="traffic_chart" width="700" height="220"></canvas>\n'
                '\t\t\t\t\t\t\t\t\t\t\t<div id="storm_ta_chart_empty" class="storm-ta-chart-empty">'
                '<span data-storm-ico-slot="chart" data-storm-ico-sz="32" style="display:inline-flex;align-items:center;justify-content:center;line-height:0;"><svg class="storm-ico si-pack-sculpted_toy_hd" data-storm-icon="chart" data-storm-pack="sculpted_toy_hd" viewBox="0 0 24 24" width="32" height="32" fill="none" aria-hidden="true"><rect x="2.5" y="3.5" width="19" height="17" rx="3.2" fill="#1e293b"/><rect x="3.5" y="4.5" width="17" height="15" rx="2.4" fill="#0f172a"/><rect x="5.5" y="12.5" width="2.8" height="5.5" rx="0.9" fill="#38bdf8"/><rect x="9.6" y="9.2" width="2.8" height="8.8" rx="0.9" fill="#f59e0b"/><rect x="13.7" y="10.8" width="2.8" height="7.2" rx="0.9" fill="#a855f7"/><rect x="17.2" y="6.8" width="2.2" height="11.2" rx="0.9" fill="#10b981"/><path d="M5.5 11.8 10.4 7.8l4 2.4 4.2-4.2" stroke="#fb7185" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'
                '<span>' + e_empty_chart + '</span></div>\n'
                '\t\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t<div id="graphical_info_block" class="storm-ta-bottom-grid">\n'
                '\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-pie-card">\n'
                '\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-card-head"><div id="info_block_title" class="storm-ta-card-title"><#traffic_analysis_top5client_daily#></div></div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-pie-wrap"><canvas id="pie_chart" width="210" height="210"></canvas></div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t<div id="top5_client_banner" class="storm-ta-client-list">'
                '<div class="storm-ta-client-item storm-ta-empty-item"><span class="storm-ta-dot"></span><span class="storm-ta-cname"><#traffic_analysis_noclients#></span></div>'
                '</div>\n'
                '\t\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t\t<div id="top5_info_block" class="storm-ta-info-card">\n'
                '\t\t\t\t\t\t\t\t\t\t\t<table class="storm-ta-meta-table">\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<tr><th id="top_client_title"><#ParentalCtrl_username#>:</th><td id="top_client_name"><#traffic_analysis_noclients#></td></tr>\n'
                '\t\t\t\t\t\t\t\t\t\t\t\t<tr><th><#Traffic_Analyzer_usedtraffic#>:</th><td id="top_client_traffic"><#traffic_analysis_notraffic#></td></tr>\n'
                '\t\t\t\t\t\t\t\t\t\t\t</table>\n'
                '\t\t\t\t\t\t\t\t\t\t\t<div class="storm-ta-apps-head" id="top_apps_list_title"><#Traffic_Analyzer_TopApps#></div>\n'
                '\t\t\t\t\t\t\t\t\t\t\t<table class="storm-ta-apps-table" id="top_client_table"><tr class="storm-ta-empty-row"><td colspan="3">' + e_empty_apps + '</td></tr></table>\n'
                '\t\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t</div>\n'
                '\t\t\t\t\t\t\t\t\t<div id="detail_info_block" class="analysis_bg storm-ta-detail-card" style="display:none"></div>\n'
                '\t\t\t\t\t\t\t\t</td>'
            )
            ta_new, n_body = re.subn(
                r'<td bgcolor="#4D595D" colspan="3" valign="top">[\s\S]*?<div id="detail_info_block"[^>]*></div>\s*</td>',
                lambda _m: ta_body_html,
                ta_new,
                count=1,
            )
            assert n_body == 1, "TrafficAnalyzer_Statistic.asp FormTitle td anchor not found"

            ta_new = _apply_ta_date_v4(ta_new)
            assert "animation:false,animateRotate:false,animateScale:false" in ta_new
            assert "background-color#1C2B32" not in ta_new
            assert ">Clients<" not in ta_new
            assert 'value="Cancel"' not in ta_new
            assert "69DAFE" not in ta_new
            _assert_ta_v4(ta_new)
            write_text(ta_path, ta_new)
            print("OK redesigned www/TrafficAnalyzer_Statistic.asp (STORM_TA_PATCH_V4)")
        else:
            _assert_ta_v4(ta_orig)
            print("SKIP www/TrafficAnalyzer_Statistic.asp (already patched V4)")

    # 6. Skin & localize Main_Password.asp + standalone auth/status pages (zero unthemed screens, zero FOUC)
    standalone_auth_pages = [
        "Main_Password.asp",
        "Logout.asp",
        "Nologin.asp",
        "error_page.htm",
        "Restarting.asp",
        "Updating.asp",
        "Uploading.asp",
        "UploadingJFFS.asp",
        "UpdateError.asp",
        "UpdateError_reboot.asp",
        "UploadError.asp",
        "blocking.asp",
        "offline.htm",
    ]
    auth_head_inject = (
        f'<link rel="stylesheet" type="text/css" href="/storm/storm-aurora.css?v={STORM_VER}">\n'
        '<link rel="stylesheet" type="text/css" href="/storm/storm-login.css">\n'
        f'<script type="text/javascript" src="/storm/storm-ui.js?v={STORM_VER}"></script>\n'
        "</head>"
    )
    for sp_rel in standalone_auth_pages:
        sp = os.path.join(www_dir, sp_rel)
        if not os.path.exists(sp):
            continue
        st_orig = read_text(sp)
        st = st_orig
        if "storm-ui.js" not in st and "</head>" in st:
            st = st.replace("</head>", auth_head_inject, 1)
        else:
            st = re.sub(r"/storm/storm-aurora\.css(?:\?v=[^\"]*)?", f"/storm/storm-aurora.css?v={STORM_VER}", st)
            st = re.sub(r"/storm/storm-ui\.js(?:\?v=[^\"]*)?", f"/storm/storm-ui.js?v={STORM_VER}", st)
        if "</head>" in st:
            st = inject_early_theme_in_head(st)
            assert 'id="storm-early-theme"' in st, f"{sp_rel} early-theme post-condition failed"
        if sp_rel == "Main_Password.asp":
            st = st.replace("<title>ASUS Login</title>", "<title>STORM ASUS RT-87U</title>")
            # Use 7-bit ASCII HTML numeric entities so www/Makefile never strips UTF-8 Cyrillic
            ru_warn = "&#1057;&#1077;&#1081;&#1095;&#1072;&#1089; &#1088;&#1086;&#1091;&#1090;&#1077;&#1088; " + r"\1" + " &#1085;&#1077; &#1079;&#1072;&#1097;&#1080;&#1097;&#1077;&#1085; &#1080; &#1080;&#1089;&#1087;&#1086;&#1083;&#1100;&#1079;&#1091;&#1077;&#1090; &#1085;&#1077;&#1073;&#1077;&#1079;&#1086;&#1087;&#1072;&#1089;&#1085;&#1099;&#1077; &#1080;&#1084;&#1103; &#1087;&#1086;&#1083;&#1100;&#1079;&#1086;&#1074;&#1072;&#1090;&#1077;&#1083;&#1103; &#1080; &#1087;&#1072;&#1088;&#1086;&#1083;&#1100; &#1087;&#1086; &#1091;&#1084;&#1086;&#1083;&#1095;&#1072;&#1085;&#1080;&#1102;."
            st = re.sub(
                r"(?:Сейчас роутер\s+)?(<#[^#]+#>)\s+(?:is currently not protected and uses an unsafe default username and password\.|не защищен и использует небезопасные имя пользователя и пароль по умолчанию\.)",
                ru_warn,
                st,
            )
            if "/images/New_ui/icon_titleName.png" in st:
                st = st.replace("/images/New_ui/icon_titleName.png", "/storm/icon_64.png")
            assert "is currently not protected" not in st, "Main_Password.asp post-condition failed"
        if st != st_orig:
            write_text(sp, st)
            print(f"OK skinned standalone www/{sp_rel} (+ early theme)")

    # 7. QIS_wizard.htm & ALL qis/*.htm: early theme in <head>, skip duplicate storm-aurora.css when index_style.css is already loaded
    qis_targets = [os.path.join(www_dir, "QIS_wizard.htm")]
    qis_dir = os.path.join(www_dir, "qis")
    if os.path.isdir(qis_dir):
        for qfn in sorted(os.listdir(qis_dir)):
            if qfn.endswith((".htm", ".asp")):
                qis_targets.append(os.path.join(qis_dir, qfn))
    qis_count = 0
    for qp in qis_targets:
        if not os.path.exists(qp):
            continue
        qt_orig = read_text(qp)
        if "</head>" not in qt_orig:
            continue
        qt = qt_orig
        if os.path.basename(os.path.dirname(qp)) == "qis" and 'href="images/favicon.png"' in qt:
            qt = qt.replace('href="images/favicon.png"', 'href="/images/favicon.png"')
        loads_index_css = bool(re.search(r'<link[^>]+href=["\'][^"\']*index_style\.css["\']', qt, flags=re.IGNORECASE))
        if loads_index_css:
            # Remove any previously injected duplicate storm-aurora.css link (index_style.css already inlines it!)
            qt = re.sub(
                r'<link[^>]+href=["\']/storm/storm-aurora\.css(?:\?v=[^"\']*)?["\'][^>]*>\s*',
                "",
                qt,
                flags=re.IGNORECASE,
            )
            add = ""
        else:
            add = ""
            if "storm-aurora.css" not in qt:
                add += f'<link rel="stylesheet" type="text/css" href="/storm/storm-aurora.css?v={STORM_VER}">\n'
        if "storm-ui.js" not in qt and "/state.js" not in qt:
            add += f'<script type="text/javascript" src="/storm/storm-ui.js?v={STORM_VER}"></script>\n'
        if add:
            qt = qt.replace("</head>", add + "</head>", 1)
        if not loads_index_css:
            qt = re.sub(r"/storm/storm-aurora\.css(?:\?v=[^\"]*)?", f"/storm/storm-aurora.css?v={STORM_VER}", qt)
        qt = re.sub(r"/storm/storm-ui\.js(?:\?v=[^\"]*)?", f"/storm/storm-ui.js?v={STORM_VER}", qt)
        qt = inject_early_theme_in_head(qt)
        assert 'id="storm-early-theme"' in qt, f"{qp} early-theme post-condition failed"
        if loads_index_css:
            assert "storm-aurora.css" not in qt, f"{qp} duplicate storm-aurora.css post-condition failed"
        if qt != qt_orig:
            write_text(qp, qt)
            qis_count += 1
    print(f"OK wired early theme + lean CSS/JS (?v={STORM_VER}) & favicon fix into {qis_count} QIS pages")
    tm_patched = 0
    ru_tm_hint = (
        to_html_entities("Нажмите ")
        + '<a style="text-decoration:underline" href="Advanced_SwitchCtrl_Content.asp?af=ctf_disable_force">'
        + to_html_entities("здесь")
        + "</a>"
        + to_html_entities(", чтобы отключить аппаратное ускорение NAT.")
    )
    for tm_name in ("Main_TrafficMonitor_realtime.asp", "Main_TrafficMonitor_last24.asp", "Main_TrafficMonitor_daily.asp"):
        tm_path = os.path.join(www_dir, tm_name)
        if os.path.exists(tm_path):
            tm_txt = read_text(tm_path)
            tm_new = tm_txt.replace(
                'Click <a style="text-decoration:underline" href="Advanced_SwitchCtrl_Content.asp?af=ctf_disable_force">HERE</a> to disable NAT Acceleration.',
                ru_tm_hint,
            ).replace(
                'Нажмите <a style="text-decoration:underline" href="Advanced_SwitchCtrl_Content.asp?af=ctf_disable_force">здесь</a>, чтобы отключить аппаратное ускорение NAT.',
                ru_tm_hint,
            )
            if tm_new != tm_txt:
                write_text(tm_path, tm_new)
                tm_patched += 1
            assert "to disable NAT Acceleration" not in read_text(tm_path), f"{tm_name} post-condition failed"
    print(f"OK localized NAT Acceleration hint in {tm_patched} TrafficMonitor ASP files")

    # 8. Strip Merlin branding & unify ALL stock /www dates/times to dd.MM.yyyy and dd.MM.yyyy HH:mm (24h, zero-padded, no seconds)
    # 8a. Advanced_FirmwareUpgrade_Content.asp: strip Merlin URLs/fw_note3 + dd.MM.yyyy HH:mm transferTimeFormat
    fw_path = os.path.join(www_dir, "Advanced_FirmwareUpgrade_Content.asp")
    if os.path.exists(fw_path):
        fw_orig = read_text(fw_path)
        fw_new = fw_orig.replace(
            'download_url = "https://www.asuswrt-merlin.net/download";',
            'download_url = "STORM_Center.asp";',
        )
        ru_fw_note3 = to_html_entities(
            "Актуальные сборки STORM ASUS RT-87U проверяются локально перед установкой."
        )
        fw_new = re.sub(
            r'<li id="fw_note3">[^<]*<a[^>]*asuswrt-merlin[^>]*>[^<]*</a></li>',
            f'<li id="fw_note3">{ru_fw_note3}</li>',
            fw_new,
        )
        fw_new = re.sub(
            r'<li id="fw_note3">[^<]*asuswrt-merlin[\s\S]*?</li>',
            f'<li id="fw_note3">{ru_fw_note3}</li>',
            fw_new,
        )
        fw_new = re.sub(
            r'var\s+date_format\s*=\s*"(<#[^#]+#>)\s*:\s*"\s*\+\s*year\s*\+\s*"/"\s*\+\s*month\s*\+\s*"/"\s*\+\s*date\s*\+\s*" "\s*\+\s*hour\s*\+\s*":"\s*\+\s*minute;',
            r'var date_format = "\1: " + date + "." + month + "." + year + " " + hour + ":" + minute;',
            fw_new,
        )
        assert "asuswrt-merlin" not in fw_new.lower(), "Advanced_FirmwareUpgrade_Content.asp post-condition failed: asuswrt-merlin remains"
        if "function transferTimeFormat(" in fw_new:
            assert 'date + "." + month + "." + year + " " + hour + ":" + minute' in fw_new, (
                "Advanced_FirmwareUpgrade_Content.asp transferTimeFormat post-condition failed"
            )
        if fw_new != fw_orig:
            write_text(fw_path, fw_new)
            print("OK patched www/Advanced_FirmwareUpgrade_Content.asp (no Merlin + dd.MM.yyyy HH:mm)")

    # 8b. tmhist.js: default dateFormat=3 (dd.mm.yyyy)
    tmh_path = os.path.join(www_dir, "tmhist.js")
    if os.path.exists(tmh_path):
        tmh_orig = read_text(tmh_path)
        tmh_new = tmh_orig.replace(
            "dateFormat = fixInt(cookie.get(c), 0, 3, 0)",
            "dateFormat = fixInt(cookie.get(c), 0, 3, 3)",
        )
        assert "dateFormat = fixInt(cookie.get(c), 0, 3, 3)" in tmh_new, "tmhist.js default dateFormat post-condition failed"
        assert "da.pad(2) + '.' + (mo + 1).pad(2) + '.' + yr" in tmh_new, "tmhist.js case 3 format post-condition failed"
        if tmh_new != tmh_orig:
            write_text(tmh_path, tmh_new)
            print("OK patched www/tmhist.js (default dateFormat=3 dd.mm.yyyy)")

    # 8c. TrafficMonitor pages: default #dafm to value=3 (dd.MM.yyyy) + devdaily var dateFormat = 3
    #     + daily/monthly theme-aware Chart.js colors, live redraw hook & dd.MM / MM.yyyy X-axis labels
    tm_chart_helper = (
        "/* STORM_TM_CHART_V1 */\n"
        "function stormTmChartTheme(){\n"
        '\tvar isDay = /^(day|dream|elements|city)$/.test(document.documentElement.getAttribute("data-storm-theme") || "midnight");\n'
        "\treturn {\n"
        '\t\tfontColor: isDay ? "#334155" : "#cbd5e1",\n'
        '\t\tgridColor: isDay ? "rgba(15, 23, 42, 0.10)" : "rgba(255, 255, 255, 0.10)"\n'
        "\t};\n"
        "}\n"
        "Chart.defaults.global.defaultFontColor = stormTmChartTheme().fontColor;\n"
        'Chart.defaults.global.defaultFontFamily = \'"Century Gothic", "Segoe UI", sans-serif\';\n'
        "window.__STORM_REDRAW_TM_CHARTS = function(){ try{ draw_chart(); }catch(e){} };"
    )
    tm_draw_apply = (
        "\tvar _tmc = stormTmChartTheme();\n"
        "\tChart.defaults.global.defaultFontColor = _tmc.fontColor;\n"
        '\tChart.defaults.global.defaultFontFamily = \'"Century Gothic", "Segoe UI", sans-serif\';\n'
        "\tbarOptions.legend = { labels: { fontColor: _tmc.fontColor } };\n"
        "\tbarOptions.scales.xAxes[0].ticks = { fontColor: _tmc.fontColor };\n"
        "\tbarOptions.scales.yAxes[0].gridLines = { color: _tmc.gridColor };\n"
        "\tbarOptions.scales.yAxes[0].ticks.fontColor = _tmc.fontColor;\n"
        "\tif (barOptions.scales.yAxes[0].scaleLabel) barOptions.scales.yAxes[0].scaleLabel.fontColor = _tmc.fontColor;\n"
        "\tmyBarChart = new Chart(ctx, {"
    )

    def _patch_dafm_select(m):
        blk = m.group(0)
        blk = re.sub(r'\s+selected(?:=(?:"selected"|\'selected\'|selected))?(?=[\s>])', "", blk, flags=re.IGNORECASE)
        blk = re.sub(
            r'<option\s+value=(?:"3"|\'3\'|3)\s*>[^<]*</option>',
            "<option value=3 selected>dd.MM.yyyy</option>",
            blk,
            count=1,
            flags=re.IGNORECASE,
        )
        return blk

    for tm_df in (
        "Main_TrafficMonitor_daily.asp",
        "Main_TrafficMonitor_monthly.asp",
        "Main_TrafficMonitor_devdaily.asp",
        "Main_TrafficMonitor_devmonthly.asp",
    ):
        tm_dp = os.path.join(www_dir, tm_df)
        if not os.path.exists(tm_dp):
            continue
        td_orig = read_text(tm_dp)
        td_new = td_orig
        if tm_df == "Main_TrafficMonitor_devdaily.asp":
            td_new = td_new.replace("var dateFormat = 1;", "var dateFormat = 3;")
            assert "var dateFormat = 3;" in td_new, "Main_TrafficMonitor_devdaily.asp dateFormat post-condition failed"
        td_new, n_dafm = re.subn(
            r"<select[^>]*\bid=(?:'dafm'|\"dafm\")[^>]*>[\s\S]*?</select>",
            _patch_dafm_select,
            td_new,
            count=1,
            flags=re.IGNORECASE,
        )
        assert n_dafm == 1, f"{tm_df} #dafm select anchor not found"
        assert "<option value=3 selected>dd.MM.yyyy</option>" in td_new, f"{tm_df} #dafm option=3 post-condition failed"
        if tm_df in ("Main_TrafficMonitor_daily.asp", "Main_TrafficMonitor_monthly.asp") and "function draw_chart(" in td_new:
            if "/* STORM_TM_CHART_V1 */" not in td_new:
                td_new = td_new.replace('Chart.defaults.global.defaultFontColor = "#CCC";', tm_chart_helper, 1)
            td_new = td_new.replace(
                'gridLines: { color: "#282828" }',
                "gridLines: { color: stormTmChartTheme().gridColor }",
            )
            if "var _tmc = stormTmChartTheme();" not in td_new:
                td_new = re.sub(
                    r"\tmyBarChart = new Chart\(ctx, \{",
                    lambda _m: tm_draw_apply,
                    td_new,
                    count=1,
                )
            if tm_df == "Main_TrafficMonitor_daily.asp":
                td_new = td_new.replace(
                    "barLabels.unshift(months[ymd[1]] + ' ' + ymd[2]);",
                    "barLabels.unshift(ymd[2].pad(2) + '.' + (ymd[1] + 1).pad(2));",
                )
                assert "barLabels.unshift(ymd[2].pad(2) + '.' + (ymd[1] + 1).pad(2));" in td_new, (
                    "Main_TrafficMonitor_daily.asp barLabels X-axis post-condition failed"
                )
            else:
                td_new = td_new.replace(
                    "barLabels.unshift(months[mo] + ' ' + yr);",
                    "barLabels.unshift((mo + 1).pad(2) + '.' + yr);",
                )
                assert "barLabels.unshift((mo + 1).pad(2) + '.' + yr);" in td_new, (
                    "Main_TrafficMonitor_monthly.asp barLabels X-axis post-condition failed"
                )
            for tok in (
                "/* STORM_TM_CHART_V1 */",
                "function stormTmChartTheme()",
                "window.__STORM_REDRAW_TM_CHARTS",
                "var _tmc = stormTmChartTheme();",
                "barOptions.legend = { labels: { fontColor: _tmc.fontColor } };",
            ):
                assert tok in td_new, f"{tm_df} chart theme post-condition failed: missing {tok}"
            assert 'defaultFontColor = "#CCC"' not in td_new, f"{tm_df}: hardcoded #CCC fontColor remains"
            assert 'gridLines: { color: "#282828" }' not in td_new, f"{tm_df}: hardcoded #282828 gridLines remains"
        if td_new != td_orig:
            write_text(tm_dp, td_new)
            print(f"OK patched www/{tm_df} (default #dafm dd.MM.yyyy + TM chart theme/labels)")

    # 8d. showclock() -> dd.MM.yyyy HH:mm (zero-padded, 24h, no seconds)
    showclock_fmt_js = (
        'var _stD = JS_timeObj.getDate(); if(_stD < 10) _stD = "0" + _stD;\n'
        '\tvar _stM = JS_timeObj.getMonth() + 1; if(_stM < 10) _stM = "0" + _stM;\n'
        '\tvar _stH = JS_timeObj.getHours(); if(_stH < 10) _stH = "0" + _stH;\n'
        '\tvar _stMin = JS_timeObj.getMinutes(); if(_stMin < 10) _stMin = "0" + _stMin;\n'
        '\tJS_timeObj2 = _stD + "." + _stM + "." + JS_timeObj.getFullYear() + " " + _stH + ":" + _stMin;'
    )
    for sc_fn in ("Main_LogStatus_Content.asp", "Advanced_WAdvanced_Content.asp", "ParentalControl.asp"):
        sc_p = os.path.join(www_dir, sc_fn)
        if not os.path.exists(sc_p):
            continue
        sc_orig = read_text(sc_p)
        sc_new = re.sub(
            r"JS_timeObj2\s*=\s*JS_timeObj2\.substring\(0,3\)[\s\S]*?JS_timeObj\.getFullYear\(\);",
            lambda _m: showclock_fmt_js,
            sc_orig,
            count=1,
        )
        assert '_stD + "." + _stM + "." + JS_timeObj.getFullYear() + " " + _stH + ":" + _stMin' in sc_new, (
            f"{sc_fn} showclock() post-condition failed"
        )
        if sc_new != sc_orig:
            write_text(sc_p, sc_new)
            print(f"OK patched www/{sc_fn} (showclock dd.MM.yyyy HH:mm)")

    # 8e. AdaptiveQoS_WebHistory.asp convertTime(t) -> dd.MM.yyyy HH:mm (single space, zero-padded, no seconds)
    wh_path = os.path.join(www_dir, "AdaptiveQoS_WebHistory.asp")
    if os.path.exists(wh_path):
        wh_orig = read_text(wh_path)
        wh_fn_new = (
            "function convertTime(t){\n"
            "\tvar time = new Date();\n"
            "\ttime.setTime(t*1000);\n"
            '\treturn transform_time_format(time.getDate()) + "." + transform_time_format(time.getMonth() + 1) + "." + time.getFullYear() + " " + transform_time_format(time.getHours()) + ":" + transform_time_format(time.getMinutes());\n'
            "}"
        )
        wh_new = re.sub(
            r"function convertTime\(t\)\{[\s\S]*?\n\}",
            lambda _m: wh_fn_new,
            wh_orig,
            count=1,
        )
        assert 'transform_time_format(time.getDate()) + "." + transform_time_format(time.getMonth() + 1) + "." + time.getFullYear() + " " + transform_time_format(time.getHours()) + ":" + transform_time_format(time.getMinutes())' in wh_new, (
            "AdaptiveQoS_WebHistory.asp convertTime() post-condition failed"
        )
        assert "&nbsp&nbsp" not in wh_new or "function convertTime(t){" in wh_new
        if wh_new != wh_orig:
            write_text(wh_path, wh_new)
            print("OK patched www/AdaptiveQoS_WebHistory.asp (convertTime dd.MM.yyyy HH:mm)")

    # 8f. AiProtection_*.asp transferTimeFormat(time) -> "\u0421 dd.MM.yyyy HH:mm" (7-bit ASCII JS escape)
    for ai_fn in (
        "AiProtection_HomeProtection.asp",
        "AiProtection_MaliciousSitesBlocking.asp",
        "AiProtection_IntrusionPreventionSystem.asp",
        "AiProtection_InfectedDevicePreventBlock.asp",
    ):
        ai_p = os.path.join(www_dir, ai_fn)
        if not os.path.exists(ai_p):
            continue
        ai_orig = read_text(ai_p)
        ai_new = ai_orig.replace(
            'var date_format = "Since " + year + "/" + month + "/" + date + " " + hour + ":" + minute;',
            'var date_format = "\\u0421 " + date + "." + month + "." + year + " " + hour + ":" + minute;',
        )
        assert 'var date_format = "\\u0421 " + date + "." + month + "." + year + " " + hour + ":" + minute;' in ai_new, (
            f"{ai_fn} transferTimeFormat() post-condition failed"
        )
        assert '"Since " + year' not in ai_new, f"{ai_fn} old Since yyyy/MM/dd remains"
        if ai_new != ai_orig:
            write_text(ai_p, ai_new)
            print(f"OK patched www/{ai_fn} (transferTimeFormat dd.MM.yyyy HH:mm)")



def patch_wifi_unlocker():
    """Unlock all 2.4 GHz (1-13 + Forced 40 MHz OBSS OFF) and 5 GHz (36-165 no DFS) channels safely without touching CFE."""
    rdir = os.path.join(SRC, "release/src/router")

    # 1. rc/sysdeps/init-broadcom.c: 2.4 GHz region override (#a/0 -> 1-13 + max SROM power + TxBF),
    #    factory CFE backup for stock restore, Forced 40 MHz AFTER if/else chain, fq_codel CTF toggle,
    #    and ACS ch 1-13 allow (exclude 802.11b-only ch 14).
    p_ib = os.path.join(rdir, "rc/sysdeps/init-broadcom.c")
    txt = read_text(p_ib)
    ib_changed = False

    # 1a. Region helper (upgrade v1..v4 -> v5 with wf_chspec_ctlchan + stock acs_ch13/chanspec clamp)
    helper_2g_v5 = """/* STORM_WIFI_UNLOCKER_2G_V5 */
static void storm_nvset_if(const char *k, const char *v)
{
\tif (!nvram_match((char *)k, (char *)v))
\t\tnvram_set(k, v);
}

static void storm_apply_wifi_region_2g(void)
{
\tconst char *reg = nvram_safe_get("storm_wifi_region");
\tconst char *c0 = nvram_safe_get("0:ccode");
\tconst char *r0 = nvram_safe_get("0:regrev");
\tconst char *cs = nvram_safe_get("wl0_chanspec");
\tchar *endp = NULL;
\tchanspec_t chsp = 0;
\tint ch0 = 0;
\tint has_upper_sb = 0;
\t/* wf_chspec_ctlchan resolves control channel for both hex and string chanspecs */
\tif (strncmp(cs, "0x", 2) == 0 || strncmp(cs, "0X", 2) == 0) {
\t\tunsigned long v = strtoul(cs, &endp, 16);
\t\tif (endp && *endp == '\\0' && v > 0 && v <= 0xffffUL)
\t\t\tchsp = (chanspec_t)v;
\t} else if (cs[0] && strcmp(cs, "0") != 0) {
\t\tchsp = wf_chspec_aton(cs);
\t}
\tif (chsp && !wf_chspec_malformed(chsp))
\t\tch0 = (int)wf_chspec_ctlchan(chsp);
\tif (ch0 >= 8 && (strchr(cs, 'l') != NULL || strchr(cs, 'L') != NULL))
\t\thas_upper_sb = 1;
\t/* Never overwrite factory backup with synthetic #a unlock code */
\tif (!nvram_safe_get("storm_cfe_0_ccode")[0] && c0[0] && strcmp(c0, "#a") != 0) {
\t\tstorm_nvset_if("storm_cfe_0_ccode", c0);
\t\tstorm_nvset_if("storm_cfe_0_regrev", r0[0] ? r0 : "0");
\t}
\tif (!reg[0] || !strcmp(reg, "all")) {
\t\tstorm_nvset_if("wl0_country_code", "#a");
\t\tstorm_nvset_if("wl0_country_rev", "0");
\t\tstorm_nvset_if("0:ccode", "#a");
\t\tstorm_nvset_if("0:regrev", "0");
\t\tstorm_nvset_if("acs_ch13", "1");
\t\tif (ch0 > 13)
\t\t\tstorm_nvset_if("wl0_chanspec", "0");
\t} else if (!strcmp(reg, "eu")) {
\t\tstorm_nvset_if("wl0_country_code", "EU");
\t\tstorm_nvset_if("wl0_country_rev", "13");
\t\tstorm_nvset_if("0:ccode", "EU");
\t\tstorm_nvset_if("0:regrev", "13");
\t\tstorm_nvset_if("acs_ch13", "1");
\t\tif (ch0 > 13)
\t\t\tstorm_nvset_if("wl0_chanspec", "0");
\t} else if (!strcmp(reg, "ru")) {
\t\tstorm_nvset_if("wl0_country_code", "RU");
\t\tstorm_nvset_if("wl0_country_rev", "50");
\t\tstorm_nvset_if("0:ccode", "RU");
\t\tstorm_nvset_if("0:regrev", "50");
\t\tstorm_nvset_if("acs_ch13", "1");
\t\tif (ch0 > 13)
\t\t\tstorm_nvset_if("wl0_chanspec", "0");
\t} else if (!strcmp(reg, "us")) {
\t\tstorm_nvset_if("wl0_country_code", "US");
\t\tstorm_nvset_if("wl0_country_rev", "0");
\t\tstorm_nvset_if("0:ccode", "US");
\t\tstorm_nvset_if("0:regrev", "0");
\t\tstorm_nvset_if("acs_ch13", "0");
\t\tif (ch0 > 11 || has_upper_sb)
\t\t\tstorm_nvset_if("wl0_chanspec", "0");
\t} else if (!strcmp(reg, "stock")) {
\t\tconst char *oc = nvram_safe_get("storm_cfe_0_ccode");
\t\tconst char *orv = nvram_safe_get("storm_cfe_0_regrev");
\t\tif (oc[0] && strcmp(oc, "#a") != 0) {
\t\t\tstorm_nvset_if("wl0_country_code", oc);
\t\t\tstorm_nvset_if("wl0_country_rev", orv[0] ? orv : "0");
\t\t\tstorm_nvset_if("0:ccode", oc);
\t\t\tstorm_nvset_if("0:regrev", orv[0] ? orv : "0");
\t\t}
\t\tstorm_nvset_if("acs_ch13", (!strcmp(oc, "EU") || !strcmp(oc, "RU")) ? "1" : "0");
\t\tif (ch0 > 13 || ((ch0 > 11 || has_upper_sb) && (!oc[0] || !strcmp(oc, "US") || !strcmp(oc, "Q2") || !strcmp(oc, "q2"))))
\t\t\tstorm_nvset_if("wl0_chanspec", "0");
\t}
}

void init_wl(void)"""
    if "/* STORM_WIFI_UNLOCKER_2G_V5 */" not in txt or "storm_nvset_if(" not in txt:
        if "/* STORM_WIFI_UNLOCKER_2G" in txt:
            txt_new = re.sub(
                r"/\* STORM_WIFI_UNLOCKER_2G[^*]*\*/[\s\S]*?void init_wl\(void\)",
                lambda _m: helper_2g_v5,
                txt,
                count=1,
            )
            assert txt_new != txt, "failed to upgrade STORM_WIFI_UNLOCKER_2G to v5"
            txt = txt_new
        else:
            assert "void init_wl(void)" in txt, "void init_wl(void) anchor not found in init-broadcom.c"
            txt = txt.replace("void init_wl(void)", helper_2g_v5, 1)
            assert txt.count("\tcheck_wl_country();") >= 2, "check_wl_country() anchors not found in init-broadcom.c"
            txt = txt.replace("\tcheck_wl_country();", "\tcheck_wl_country();\n\tstorm_apply_wifi_region_2g();")
        ib_changed = True

    # 1b. Fix CRITICAL BUG: remove misplaced STORM_FORCE40_2G inside if/else chain and place AFTER closing else!
    if "/* STORM_FORCE40_2G_FIXED */" in txt and 'nvram_match(strcat_r(prefix, "bw", tmp), "1")' not in txt.split("/* STORM_FORCE40_2G_FIXED */")[1][:260]:
        txt = txt.replace(
            '\t\t/* STORM_FORCE40_2G_FIXED */\n\t\tif (nvram_match(strcat_r(prefix, "nband", tmp), "2") &&\n\t\t    nvram_match(strcat_r(prefix, "nmode", tmp2), "-1") &&\n\t\t    nvram_get_int("storm_wifi_force40") == 1)',
            '\t\t/* STORM_FORCE40_2G_FIXED */\n\t\tif (nvram_match(strcat_r(prefix, "nband", tmp), "2") &&\n\t\t    nvram_match(strcat_r(prefix, "nmode", tmp2), "-1") &&\n\t\t    !nvram_match(strcat_r(prefix, "bw", tmp), "1") &&\n\t\t    nvram_get_int("storm_wifi_force40") == 1)',
            1,
        )
        ib_changed = True
    if "/* STORM_FORCE40_2G_FIXED */" not in txt:
        old_misplaced = """\t\t/* STORM_FORCE40_2G */
\t\tif (nvram_match(strcat_r(prefix, "nband", tmp), "2") &&
\t\t    nvram_match(strcat_r(prefix, "nmode", tmp2), "-1") &&
\t\t    nvram_get_int("storm_wifi_force40") == 1)
\t\t{
\t\t\tnvram_set(strcat_r(prefix, "bw_cap", tmp), "3");
\t\t\tnvram_set(strcat_r(prefix, "obss_coex", tmp), "0");
\t\t}\n"""
        if old_misplaced in txt:
            txt = txt.replace(old_misplaced, "", 1)
        tail_else = """\t\telse
\t\t{
\t\t\tnvram_set(strcat_r(prefix, "bw_cap", tmp), "1");
\t\t\tnvram_set_int(strcat_r(prefix, "obss_coex", tmp),
\t\t\t\tnvram_match(strcat_r(prefix, "nband", tmp2), "2") ? 1 : 0);
\t\t}"""
        assert tail_else in txt, "wlconf_pre trailing else anchor not found in init-broadcom.c"
        f40_fixed = tail_else + """
\t\t/* STORM_FORCE40_2G_FIXED */
\t\tif (nvram_match(strcat_r(prefix, "nband", tmp), "2") &&
\t\t    nvram_match(strcat_r(prefix, "nmode", tmp2), "-1") &&
\t\t    !nvram_match(strcat_r(prefix, "bw", tmp), "1") &&
\t\t    nvram_get_int("storm_wifi_force40") == 1)
\t\t{
\t\t\tnvram_set(strcat_r(prefix, "bw_cap", tmp), "3");
\t\t\tnvram_set(strcat_r(prefix, "obss_coex", tmp), "0");
\t\t}"""
        txt = txt.replace(tail_else, f40_fixed, 1)
        ib_changed = True

    # 1c. Disable Broadcom CTF HW NAT ONLY when user enables BOTH Game Boost AND Anti-Bufferbloat fq_codel!
    if "/* STORM_FQCODEL_CTF_V2 */" not in txt:
        old_ctf_v1 = '\t|| nvram_get_int("storm_game_fqcodel") == 1 /* STORM_FQCODEL_CTF */'
        new_ctf_v2 = '\t|| (nvram_get_int("storm_game_en") == 1 && nvram_get_int("storm_game_fqcodel") == 1) /* STORM_FQCODEL_CTF_V2 */'
        if old_ctf_v1 in txt:
            txt = txt.replace(old_ctf_v1, new_ctf_v2, 1)
        else:
            ctf_anchor = '\t|| nvram_get_int("cstats_enable") == 1\n\t) {'
            assert ctf_anchor in txt, "cstats_enable ctf_disable anchor not found in init-broadcom.c"
            ctf_new = '\t|| nvram_get_int("cstats_enable") == 1\n' + new_ctf_v2 + '\n\t) {'
            txt = txt.replace(ctf_anchor, ctf_new, 1)
        ib_changed = True

    # 1d. ACS ch 1-13 allow (exclude 802.11b-only ch 14)
    if "/* STORM_ACS_CH13_NO14 */" not in txt:
        acs_anchor = '\tnvram_set("wl0_acs_excl_chans", nvram_match("acs_ch13", "1") ? "" : "0x100c,0x190a,0x100d,0x190b,0x100e,0x190c");'
        assert acs_anchor in txt, "wl0_acs_excl_chans anchor not found in init-broadcom.c"
        acs_new = """\t/* STORM_ACS_CH13_NO14 */
\t{
\t\tconst char *s_wreg = nvram_safe_get("storm_wifi_region");
\t\tif (!s_wreg[0] || !strcmp(s_wreg, "all"))
\t\t\tnvram_set("wl0_acs_excl_chans", "0x100e,0x190c");
\t\telse
\t\t\tnvram_set("wl0_acs_excl_chans", nvram_match("acs_ch13", "1") ? "0x100e,0x190c" : "0x100c,0x190a,0x100d,0x190b,0x100e,0x190c");
\t}"""
        txt = txt.replace(acs_anchor, acs_new, 1)
        ib_changed = True

    for tok in (
        "/* STORM_WIFI_UNLOCKER_2G_V5 */",
        "/* STORM_FORCE40_2G_FIXED */",
        "/* STORM_FQCODEL_CTF_V2 */",
        "/* STORM_ACS_CH13_NO14 */",
        "wf_chspec_ctlchan(",
        'nvram_get_int("storm_game_en") == 1 && nvram_get_int("storm_game_fqcodel") == 1',
    ):
        assert tok in txt, f"init-broadcom.c post-condition failed: missing {tok}"
    assert "v & 0xff" not in txt, "init-broadcom.c post-condition failed: raw v & 0xff still present"

    if ib_changed:
        write_text(p_ib, txt)
        print("OK patched rc/sysdeps/init-broadcom.c (2.4G Unlocker v5 + wf_chspec_ctlchan + FQCODEL_CTF_V2 + ACS)")
    else:
        print("SKIP rc/sysdeps/init-broadcom.c (already patched v5)")

    # 2. rc/init.c: keep wl1_country_code aligned with storm_wifi_region (ALL/EU/RU/US/stock incl. #a/Q2->ALL)
    #    use wf_chspec_ctlchan for control channel & clamp out-of-region fixed wl1_chanspec (incl. stock)
    p_init = os.path.join(rdir, "rc/init.c")
    txt = read_text(p_init)
    init_v4 = """\t\t/* STORM_WIFI_UNLOCKER_INIT_V4 */
\t\t{
\t\t\tconst char *s_reg = nvram_safe_get("storm_wifi_region");
\t\t\tconst char *cs = nvram_safe_get("wl1_chanspec");
\t\t\tchar *endp = NULL;
\t\t\tchanspec_t chsp = 0;
\t\t\tint ch1 = 0;
\t\t\t/* wf_chspec_ctlchan resolves control channel for both hex and string chanspecs */
\t\t\tif (strncmp(cs, "0x", 2) == 0 || strncmp(cs, "0X", 2) == 0) {
\t\t\t\tunsigned long v = strtoul(cs, &endp, 16);
\t\t\t\tif (endp && *endp == '\\0' && v > 0 && v <= 0xffffUL)
\t\t\t\t\tchsp = (chanspec_t)v;
\t\t\t} else if (cs[0] && strcmp(cs, "0") != 0) {
\t\t\t\tchsp = wf_chspec_aton(cs);
\t\t\t}
\t\t\tif (chsp && !wf_chspec_malformed(chsp))
\t\t\t\tch1 = (int)wf_chspec_ctlchan(chsp);
\t\t\tif (!s_reg[0] || !strcmp(s_reg, "all")) {
\t\t\t\tnvram_set("wl1_country_code", "ALL");
\t\t\t} else if (!strcmp(s_reg, "eu")) {
\t\t\t\tnvram_set("wl1_country_code", "EU");
\t\t\t\tif (ch1 > 0 && (ch1 < 36 || ch1 > 140))
\t\t\t\t\tnvram_set("wl1_chanspec", "0");
\t\t\t} else if (!strcmp(s_reg, "ru")) {
\t\t\t\tnvram_set("wl1_country_code", "RU");
\t\t\t\tif (ch1 > 0 && (ch1 < 36 || (ch1 >= 100 && ch1 <= 128) || ch1 >= 149))
\t\t\t\t\tnvram_set("wl1_chanspec", "0");
\t\t\t} else if (!strcmp(s_reg, "us")) {
\t\t\t\tnvram_set("wl1_country_code", "US");
\t\t\t\tif (ch1 > 0 && (ch1 < 36 || ch1 == 144 || ch1 > 165))
\t\t\t\t\tnvram_set("wl1_chanspec", "0");
\t\t\t} else {
\t\t\t\tconst char *c1 = nvram_safe_get("1:ccode");
\t\t\t\tif (!c1[0] || c1[0] == '#' || !strcmp(c1, "Q2") || !strcmp(c1, "q2") || !strcmp(c1, "ALL") || !strcmp(c1, "all")) {
\t\t\t\t\tnvram_set("wl1_country_code", "ALL");
\t\t\t\t\tif (ch1 > 0 && (ch1 < 36 || ch1 > 165))
\t\t\t\t\t\tnvram_set("wl1_chanspec", "0");
\t\t\t\t} else {
\t\t\t\t\tnvram_set("wl1_country_code", c1);
\t\t\t\t\tif (!strcmp(c1, "EU") && ch1 > 0 && (ch1 < 36 || ch1 > 140))
\t\t\t\t\t\tnvram_set("wl1_chanspec", "0");
\t\t\t\t\telse if (!strcmp(c1, "RU") && ch1 > 0 && (ch1 < 36 || (ch1 >= 100 && ch1 <= 128) || ch1 >= 149))
\t\t\t\t\t\tnvram_set("wl1_chanspec", "0");
\t\t\t\t\telse if (!strcmp(c1, "US") && ch1 > 0 && (ch1 < 36 || ch1 == 144 || ch1 > 165))
\t\t\t\t\t\tnvram_set("wl1_chanspec", "0");
\t\t\t\t\telse if (ch1 > 0 && (ch1 < 36 || ch1 > 165))
\t\t\t\t\t\tnvram_set("wl1_chanspec", "0");
\t\t\t\t}
\t\t\t}
\t\t}"""
    if "/* STORM_WIFI_UNLOCKER_INIT_V4 */" not in txt or "wf_chspec_malformed(" not in txt or 'nvram_set("acs_ch13", "0")' in txt:
        if "/* STORM_WIFI_UNLOCKER_INIT" in txt:
            txt_new = re.sub(
                r"\t\t/\* STORM_WIFI_UNLOCKER_INIT(?:_V\d+)? \*/[\s\S]*?(?=\n\t\tnvram_set\(\"wl1_country_rev\")",
                lambda _m: init_v4,
                txt,
                count=1,
            )
            assert txt_new != txt, "failed to upgrade rc/init.c to v4"
            txt = txt_new
            write_text(p_init, txt)
            print("OK upgraded rc/init.c to v4 (wf_chspec_ctlchan + stock clamp)")
        else:
            init_anchor = '\t\tnvram_set("wl1_country_code", nvram_safe_get("1:ccode"));'
            assert init_anchor in txt, "wl1_country_code anchor not found in rc/init.c"
            txt = txt.replace(init_anchor, init_v4, 1)
            write_text(p_init, txt)
            print("OK patched rc/init.c (v4: wf_chspec_ctlchan + stock clamp)")
    else:
        print("SKIP rc/init.c (already patched v4)")
    assert "/* STORM_WIFI_UNLOCKER_INIT_V4 */" in txt and "wf_chspec_ctlchan(" in txt, "rc/init.c post-condition failed"
    assert "v & 0xff" not in txt, "rc/init.c post-condition failed: raw v & 0xff still present"

    # 3. rc/sysdeps/qtn/qtn.c: wifi0_region=none under ALL, fopen NULL check, fix_script_err NUL-term,
    #    wifi0_vht respect wl1_nmode_x, and runtime_config_qtn Auto scan trigger
    p_qtn = os.path.join(rdir, "rc/sysdeps/qtn/qtn.c")
    txt = read_text(p_qtn)
    if "/* STORM_QTN_UNLOCKER */" not in txt:
        # 3a. fix_script_err NUL termination
        fse_old = "\t\t\tnew_str[j] = orig_str[i];\n\t\t\tj++;\n\t\t}\n\t}\n}"
        fse_new = "\t\t\tnew_str[j] = orig_str[i];\n\t\t\tj++;\n\t\t}\n\t}\n\tnew_str[j] = '\\0';\n}"
        assert fse_old in txt, "fix_script_err tail not found in qtn.c"
        txt = txt.replace(fse_old, fse_new, 1)

        # 3b. widen region buffer & check fopen NULL
        assert "\tchar region[5] = {0};" in txt, "char region[5] not found in qtn.c"
        txt = txt.replace("\tchar region[5] = {0};", "\tchar region[16] = {0};", 1)
        fp_old = '\tfp = fopen("/tmp/stateless_slave_config", "w");'
        fp_new = '\tfp = fopen("/tmp/stateless_slave_config", "w");\n\tif (!fp) return -1;'
        assert fp_old in txt, "fopen stateless_slave_config not found in qtn.c"
        txt = txt.replace(fp_old, fp_new, 1)

        # 3c. map storm_wifi_region -> wifi0_region + dynamic wifi0_vht
        reg_old = '\tfor( l_len = 0 ; l_len < strlen(region); l_len++){\n\t\tregion[l_len] = tolower(region[l_len]);\n\t}\n\tfprintf(fp, "wifi0_region=%s\\n", region);\n\t// nvram_set("wl1_country_code", nvram_safe_get("1:ccode"));\n\tfprintf(fp, "wifi0_vht=1\\n");'
        assert reg_old in txt, "wifi0_region block not found in qtn.c"
        reg_new = """\t/* STORM_QTN_UNLOCKER */
\t{
\t\tconst char *s_reg = nvram_safe_get("storm_wifi_region");
\t\tif (!s_reg[0] || !strcmp(s_reg, "all")) {
\t\t\tsnprintf(region, sizeof(region), "none");
\t\t} else if (!strcmp(s_reg, "eu") || !strcmp(s_reg, "ru") || !strcmp(s_reg, "us")) {
\t\t\tsnprintf(region, sizeof(region), "%s", s_reg);
\t\t} else {
\t\t\tfor (l_len = 0; l_len < (int)strlen(region); l_len++)
\t\t\t\tregion[l_len] = tolower((unsigned char)region[l_len]);
\t\t\tif (!region[0]) snprintf(region, sizeof(region), "none");
\t\t}
\t}
\tfprintf(fp, "wifi0_region=%s\\n", region);
\tfprintf(fp, "wifi0_vht=%d\\n", nvram_match("wl1_nmode_x", "1") ? 0 : 1);"""
        txt = txt.replace(reg_old, reg_new, 1)

        # 3d. runtime_config_qtn Auto channel scan when switching back to Auto (0)
        rt_old = "\trpc_parse_nvram_from_httpd(unit, subunit);\n\treturn 1;\n}"
        assert rt_old in txt, "runtime_config_qtn tail not found in qtn.c"
        rt_new = """\trpc_parse_nvram_from_httpd(unit, subunit);
\t/* STORM_RUNTIME_AUTOSCAN_V2 */
\tif (unit == 1 && subunit == -1 && nvram_get_int("wl1_radio") != 0 &&
\t    (strtoul(nvram_safe_get("wl1_chanspec"), NULL, 0) == 0 && (!nvram_safe_get("wl1_chanspec")[0] || !strcmp(nvram_safe_get("wl1_chanspec"), "0"))) &&
\t    (sw_mode() == SW_MODE_ROUTER || (sw_mode() == SW_MODE_AP && nvram_get_int("wlc_psta") == 0))) {
\t\tconst char *s_reg = nvram_safe_get("storm_wifi_region");
\t\tif (!s_reg[0] || !strcmp(s_reg, "all")) {
\t\t\tqcsapi_wifi_run_script("router_command.sh", "storm_disable_11h");
\t\t\tqcsapi_wifi_run_script("router_command.sh", "storm_chans_auto_safe");
\t\t\tstart_channel_scan_qtn(0);
\t\t} else if (!strcmp(s_reg, "eu") && nvram_get_int("acs_dfs") != 1) {
\t\t\tstart_channel_scan_qtn(0);
\t\t} else {
\t\t\tstart_channel_scan_qtn(1);
\t\t}
\t}
\treturn 1;
}"""
        txt = txt.replace(rt_old, rt_new, 1)
        write_text(p_qtn, txt)
        print("OK patched rc/sysdeps/qtn/qtn.c (wifi0_region=none ALL + NULL check + runtime Auto scan)")
    else:
        print("SKIP rc/sysdeps/qtn/qtn.c (already patched)")

    # 3e. Ensure explicit <ctype.h> & guard unsupported CFE regions (#a/q2) under stock in qtn.c
    txt = read_text(p_qtn)
    qtn_fix = False
    if "#include <ctype.h>" not in txt:
        txt = txt.replace("#include <stdio.h>", "#include <stdio.h>\n#include <ctype.h>", 1)
        qtn_fix = True
    if "/* STORM_QTN_STOCK_GUARD */" not in txt:
        g_old = '\t\t\tif (!region[0]) snprintf(region, sizeof(region), "none");'
        g_new = '\t\t\t/* STORM_QTN_STOCK_GUARD */\n\t\t\tif (!region[0] || region[0] == \'#\' || !strcmp(region, "q2") || !strcmp(region, "all"))\n\t\t\t\tsnprintf(region, sizeof(region), "none");'
        if g_old in txt:
            txt = txt.replace(g_old, g_new, 1)
            qtn_fix = True
    if "/* STORM_QTN_STOCK_GUARD_V2 */" not in txt and "/* STORM_QTN_STOCK_GUARD */" in txt:
        old_sg = """\t\t} else {\n\t\t\tfor (l_len = 0; l_len < (int)strlen(region); l_len++)\n\t\t\t\tregion[l_len] = tolower((unsigned char)region[l_len]);\n\t\t\t/* STORM_QTN_STOCK_GUARD */"""
        new_sg = """\t\t} else {\n\t\t\t/* STORM_QTN_STOCK_GUARD_V2 */\n\t\t\tconst char *cfe1 = nvram_safe_get("1:ccode");\n\t\t\tif (cfe1[0]) snprintf(region, sizeof(region), "%s", cfe1);\n\t\t\tfor (l_len = 0; l_len < (int)strlen(region); l_len++)\n\t\t\t\tregion[l_len] = tolower((unsigned char)region[l_len]);\n\t\t\t/* STORM_QTN_STOCK_GUARD */"""
        if old_sg in txt:
            txt = txt.replace(old_sg, new_sg, 1)
            qtn_fix = True
    if "/* STORM_RUNTIME_AUTOSCAN */" in txt and "/* STORM_RUNTIME_AUTOSCAN_V2 */" not in txt:
        txt = txt.replace(
            '\t/* STORM_RUNTIME_AUTOSCAN */\n\tif (unit == 1 && subunit == -1 && nvram_get_int("wl1_chanspec") == 0) {',
            '\t/* STORM_RUNTIME_AUTOSCAN_V2 */\n\tif (unit == 1 && subunit == -1 && nvram_get_int("wl1_radio") != 0 &&\n\t    (strtoul(nvram_safe_get("wl1_chanspec"), NULL, 0) == 0 && (!nvram_safe_get("wl1_chanspec")[0] || !strcmp(nvram_safe_get("wl1_chanspec"), "0"))) &&\n\t    (sw_mode() == SW_MODE_ROUTER || (sw_mode() == SW_MODE_AP && nvram_get_int("wlc_psta") == 0))) {',
            1,
        )
        qtn_fix = True
    if qtn_fix:
        write_text(p_qtn, txt)
        print("OK hardened rc/sysdeps/qtn/qtn.c (<ctype.h> + stock 1:ccode + wl1_radio runtime guard)")
    if 'nvram_get_int("wl1_chanspec") == 0' in txt:
        txt = txt.replace(
            'nvram_get_int("wl1_chanspec") == 0',
            '(strtoul(nvram_safe_get("wl1_chanspec"), NULL, 0) == 0 && (!nvram_safe_get("wl1_chanspec")[0] || !strcmp(nvram_safe_get("wl1_chanspec"), "0")))',
        )
        write_text(p_qtn, txt)
        print("OK upgraded rc/sysdeps/qtn/qtn.c (hex-safe wl1_chanspec auto check)")
    for tok in ("/* STORM_QTN_UNLOCKER */", "/* STORM_QTN_STOCK_GUARD_V2 */", "/* STORM_RUNTIME_AUTOSCAN_V2 */"):
        assert tok in txt, f"qtn.c post-condition failed: missing {tok}"

    # 4. rc/qtn_monitor.c: skip failing rpc_qcsapi_set_channel("0"), unlock all chans on manual select,
    #    disable 802.11h/DFS BEFORE rpc_parse_nvram_from_httpd on boot, and use safe non-DFS 80 MHz Auto pool
    p_qm = os.path.join(rdir, "rc/qtn_monitor.c")
    txt = read_text(p_qm)
    if "/* STORM_QTN_MONITOR_UNLOCKER */" in txt and 'nvram_get_int("wl1_radio") != 0 &&' not in txt:
        txt = txt.replace(
            '\t\tif (sw_mode() == SW_MODE_ROUTER ||\n\t\t    (sw_mode() == SW_MODE_AP && nvram_get_int("wlc_psta") == 0)) {',
            '\t\tif (nvram_get_int("wl1_radio") != 0 &&\n\t\t    (sw_mode() == SW_MODE_ROUTER ||\n\t\t    (sw_mode() == SW_MODE_AP && nvram_get_int("wlc_psta") == 0))) {',
            1,
        )
        write_text(p_qm, txt)
        print("OK upgraded qtn_monitor.c (skip 5G scan when wl1_radio=0)")
    if "/* STORM_QTN_MONITOR_UNLOCKER */" not in txt:
        ch_old = '\t\trpc_qcsapi_set_channel(nvram_safe_get("wl1_chanspec"));'
        assert ch_old in txt, "rpc_qcsapi_set_channel anchor not found in qtn_monitor.c"
        ch_new = """\t\t/* STORM_QTN_MONITOR_UNLOCKER */
\t\t{
\t\t\tconst char *s_chspec = nvram_safe_get("wl1_chanspec");
\t\t\tconst char *s_reg = nvram_safe_get("storm_wifi_region");
\t\t\tint s_is_all = (!s_reg[0] || !strcmp(s_reg, "all"));
\t\t\tif (s_chspec[0] && strcmp(s_chspec, "0") != 0 && (strtoul(s_chspec, NULL, 0) != 0 || wf_chspec_aton(s_chspec) != 0)) {
\t\t\t\tif (s_is_all)
\t\t\t\t\tqcsapi_wifi_run_script("router_command.sh", "storm_chans_all");
\t\t\t\trpc_qcsapi_set_channel(s_chspec);
\t\t\t}
\t\t}"""
        txt = txt.replace(ch_old, ch_new, 1)

        dfs_old = """\tif(nvram_get_int("wl1_80211h") == 1){
\t\tdbG("[80211h] set_80211h_on\\n");
\t\tqcsapi_wifi_run_script("router_command.sh", "80211h_on");
\t}else{
\t\tdbG("[80211h] set_80211h_off\\n");
\t\tqcsapi_wifi_run_script("router_command.sh", "80211h_off");
\t}

\tif(sw_mode() == SW_MODE_ROUTER ||
\t\t(sw_mode() == SW_MODE_AP &&
\t\t\tnvram_get_int("wlc_psta") == 0)){
\t\tif(nvram_get_int("wl1_chanspec") == 0){
\t\t\tif (nvram_match("1:ccode", "EU")){
\t\t\t\tif(nvram_get_int("acs_dfs") != 1){
\t\t\t\t\tdbG("[dfs] start channel scanning and selection[%d]\\n",
\t\t\t\t\t\t\tnvram_get_int("acs_dfs"));
\t\t\t\t\tstart_channel_scan_qtn(0);
\t\t\t\t}else{
\t\t\t\t\tstart_channel_scan_qtn(1);
\t\t\t\t}
\t\t\t}else{
\t\t\t\t/* all country except EU */
\t\t\t\tdbG("[dfs] start channel scanning and selection\\n");
\t\t\t\tstart_channel_scan_qtn(1);
\t\t\t}
\t\t}
\t}"""
        assert dfs_old in txt, "80211h/dfs boot block not found in qtn_monitor.c"
        dfs_new = """\t{
\t\tconst char *s_reg = nvram_safe_get("storm_wifi_region");
\t\tint s_is_all = (!s_reg[0] || !strcmp(s_reg, "all"));
\t\tif (s_is_all) {
\t\t\tdbG("[STORM] ALL region: disabling 802.11h/DFS\\n");
\t\t\tqcsapi_wifi_run_script("router_command.sh", "storm_disable_11h");
\t\t} else if (nvram_get_int("wl1_80211h") == 1) {
\t\t\tdbG("[80211h] set_80211h_on\\n");
\t\t\tqcsapi_wifi_run_script("router_command.sh", "80211h_on");
\t\t} else {
\t\t\tdbG("[80211h] set_80211h_off\\n");
\t\t\tqcsapi_wifi_run_script("router_command.sh", "80211h_off");
\t\t}

\t\tif (nvram_get_int("wl1_radio") != 0 &&
\t\t    (sw_mode() == SW_MODE_ROUTER ||
\t\t    (sw_mode() == SW_MODE_AP && nvram_get_int("wlc_psta") == 0))) {
\t\t\tif (!nvram_safe_get("wl1_chanspec")[0] || !strcmp(nvram_safe_get("wl1_chanspec"), "0")) {
\t\t\t\tif (s_is_all) {
\t\t\t\t\tdbG("[STORM] Safe non-DFS 80 MHz Auto scan (36-48, 149-161)\\n");
\t\t\t\t\tqcsapi_wifi_run_script("router_command.sh", "storm_chans_auto_safe");
\t\t\t\t\tstart_channel_scan_qtn(0);
\t\t\t\t} else if (nvram_match("wl1_country_code", "EU")) {
\t\t\t\t\tif (nvram_get_int("acs_dfs") != 1)
\t\t\t\t\t\tstart_channel_scan_qtn(0);
\t\t\t\t\telse
\t\t\t\t\t\tstart_channel_scan_qtn(1);
\t\t\t\t} else {
\t\t\t\t\tstart_channel_scan_qtn(1);
\t\t\t\t}
\t\t\t} else if (s_is_all) {
\t\t\t\tqcsapi_wifi_run_script("router_command.sh", "storm_chans_all");
\t\t\t}
\t\t}
\t}"""
        txt = txt.replace(dfs_old, dfs_new, 1)
        write_text(p_qm, txt)
        print("OK patched rc/qtn_monitor.c (safe Auto scan + full manual unlock + no 802.11h)")
    else:
        print("SKIP rc/qtn_monitor.c (already patched)")

    # 4b. Ensure storm_disable_11h runs BEFORE rpc_parse_nvram_from_httpd(1,-1) at boot (fixes fixed DFS channel boot)
    txt = read_text(p_qm)
    if "/* STORM_QTN_EARLY_11H */" not in txt:
        e11_anchor = '\t\tdbG("[***] rpc_parse_nvram_from_httpd\\n");\n\t\trpc_parse_nvram_from_httpd(1,-1);'
        assert e11_anchor in txt, "early rpc_parse_nvram_from_httpd anchor not found in qtn_monitor.c"
        e11_new = """\t\t/* STORM_QTN_EARLY_11H */
\t\t{
\t\t\tconst char *s_ereg = nvram_safe_get("storm_wifi_region");
\t\t\tif (!s_ereg[0] || !strcmp(s_ereg, "all"))
\t\t\t\tqcsapi_wifi_run_script("router_command.sh", "storm_disable_11h");
\t\t}
\t\tdbG("[***] rpc_parse_nvram_from_httpd\\n");
\t\trpc_parse_nvram_from_httpd(1,-1);"""
        txt = txt.replace(e11_anchor, e11_new, 1)
        write_text(p_qm, txt)
        print("OK patched rc/qtn_monitor.c (early storm_disable_11h before boot channel apply)")
    qm_hex_fix = False
    if 'if (atoi(s_chspec) != 0)' in txt:
        txt = txt.replace(
            'if (atoi(s_chspec) != 0)',
            'if (s_chspec[0] && strcmp(s_chspec, "0") != 0 && (strtoul(s_chspec, NULL, 0) != 0 || wf_chspec_aton(s_chspec) != 0))',
            1,
        )
        qm_hex_fix = True
    if 'if (nvram_get_int("wl1_chanspec") == 0)' in txt:
        txt = txt.replace(
            'if (nvram_get_int("wl1_chanspec") == 0)',
            'if (!nvram_safe_get("wl1_chanspec")[0] || !strcmp(nvram_safe_get("wl1_chanspec"), "0"))',
            1,
        )
        qm_hex_fix = True
    if qm_hex_fix:
        write_text(p_qm, txt)
        print("OK upgraded rc/qtn_monitor.c (hex-safe wl1_chanspec parsing)")
    for tok in ("/* STORM_QTN_MONITOR_UNLOCKER */", "/* STORM_QTN_EARLY_11H */"):
        assert tok in txt, f"qtn_monitor.c post-condition failed: missing {tok}"

    # 4c. rc/watchdog.c: call storm_chans_all before restoring mismatched 5 GHz channel in qtn_module_check()
    p_wd = os.path.join(rdir, "rc/watchdog.c")
    txt = read_text(p_wd)
    if "/* STORM_WD_CHANS_ALL */" not in txt:
        wd_anchor = '\t\t\tif(channel != channel_nvram){\n\t\t\t\trpc_qcsapi_set_channel(nvram_safe_get("wl1_chanspec"));'
        assert wd_anchor in txt, "qtn_module_check channel mismatch anchor not found in watchdog.c"
        wd_new = """\t\t\tif(channel != channel_nvram){
\t\t\t\t/* STORM_WD_CHANS_ALL */
\t\t\t\t{
\t\t\t\t\tconst char *s_wreg = nvram_safe_get("storm_wifi_region");
\t\t\t\t\tif (!s_wreg[0] || !strcmp(s_wreg, "all"))
\t\t\t\t\t\tqcsapi_wifi_run_script("router_command.sh", "storm_chans_all");
\t\t\t\t}
\t\t\t\trpc_qcsapi_set_channel(nvram_safe_get("wl1_chanspec"));"""
        txt = txt.replace(wd_anchor, wd_new, 1)
        write_text(p_wd, txt)
        print("OK patched rc/watchdog.c (storm_chans_all before QTN watchdog channel restore)")
    else:
        print("SKIP rc/watchdog.c (already patched)")
    assert "/* STORM_WD_CHANS_ALL */" in txt, "watchdog.c post-condition failed"

    # 5. qtnimage/router_command.sh: add storm_disable_11h, storm_chans_auto_safe (36-48 + 149-161), storm_chans_all
    p_rcmd = os.path.join(rdir, "qtnimage/router_command.sh")
    txt = read_text(p_rcmd)
    if "storm_chans_auto_safe" not in txt:
        rcmd_add = """
if [ "$1" == "storm_disable_11h" ] ; then
\techo "off" > /tmp/80211h
\tiwpriv wifi0 pc_override 0
\tiwpriv wifi0 setparam 30 0
fi

if [ "$1" == "storm_chans_auto_safe" ] ; then
\tiwpriv wifi0 setchanlist 0x00 0x00 0x00 0x00 0xFF 0xFF 0x00 0x00 0x00 0x00 0x00 0x00 0x00 0x00 0x00 0x00 0x00 0x00 0xFF 0xFF 0x0F 0x00 0x00 0x00 0x00 0x00 0x00 0x00 0x00 0x00 0x00 0x00
fi

if [ "$1" == "storm_chans_all" ] ; then
\t/scripts/set_avail_chans all 80
fi

exit 0
"""
        assert txt.rstrip().endswith("exit 0"), "exit 0 anchor not found in router_command.sh"
        txt = re.sub(r"\nexit 0\s*$", "\n" + rcmd_add.lstrip("\n"), txt)
        write_text(p_rcmd, txt)
        print("OK patched qtnimage/router_command.sh (storm_disable_11h / storm_chans_auto_safe / storm_chans_all)")
    else:
        print("SKIP qtnimage/router_command.sh (already patched)")
    for tok in ("storm_disable_11h", "storm_chans_auto_safe", "storm_chans_all"):
        assert tok in txt, f"router_command.sh post-condition failed: missing {tok}"

    # 6. shared/sysdeps/qtn/web-qtn.c: guard nvram_set("wl1_country_code", ...) with !nvram_match(...),
    #    fix get_wl_channel_list_5g_by_bw (return all 25/24 unlocked channels under ALL/none)
    p_wq = os.path.join(rdir, "shared/sysdeps/qtn/web-qtn.c")
    txt = read_text(p_wq)
    rdy_new_v3 = """\t/* STORM_WEB_QTN_UNLOCKER_V3 */
\t{
\t\tconst char *s_reg = nvram_safe_get("storm_wifi_region");
\t\tconst char *target_cc = "ALL";
\t\tif (!s_reg[0] || !strcmp(s_reg, "all"))
\t\t\ttarget_cc = "ALL";
\t\telse if (!strcmp(s_reg, "eu"))
\t\t\ttarget_cc = "EU";
\t\telse if (!strcmp(s_reg, "ru"))
\t\t\ttarget_cc = "RU";
\t\telse if (!strcmp(s_reg, "us"))
\t\t\ttarget_cc = "US";
\t\telse {
\t\t\tconst char *c1 = nvram_safe_get("1:ccode");
\t\t\tif (!c1[0] || c1[0] == '#' || !strcmp(c1, "Q2") || !strcmp(c1, "q2") || !strcmp(c1, "ALL") || !strcmp(c1, "all"))
\t\t\t\ttarget_cc = "ALL";
\t\t\telse
\t\t\t\ttarget_cc = c1;
\t\t}
\t\tif (!nvram_match("wl1_country_code", target_cc))
\t\t\tnvram_set("wl1_country_code", target_cc);
\t}
\treturn qtn_ready;"""
    if "/* STORM_WEB_QTN_UNLOCKER_V3 */" not in txt:
        if "/* STORM_WEB_QTN_UNLOCKER" in txt:
            txt_new = re.sub(
                r"\t/\* STORM_WEB_QTN_UNLOCKER(?:_V\d+)? \*/[\s\S]*?\treturn qtn_ready;",
                lambda _m: rdy_new_v3,
                txt,
                count=1,
            )
            assert txt_new != txt, "failed to upgrade web-qtn.c to v3"
            txt = txt_new
            write_text(p_wq, txt)
            print("OK upgraded shared/sysdeps/qtn/web-qtn.c to v3 (guarded nvram_set with !nvram_match)")
        else:
            rdy_old = '\tnvram_set("wl1_country_code", nvram_safe_get("1:ccode"));\n\treturn qtn_ready;'
            assert rdy_old in txt, "rpc_qtn_ready country overwrite not found in web-qtn.c"
            txt = txt.replace(rdy_old, rdy_new_v3, 1)

            ch_fn_pat = re.compile(
                r"int get_wl_channel_list_5g_by_bw\(string_1024 list_of_channels, int bw\)[\s\S]*?(?=int\s+ej_wl_scan_5g\()"
            )
            assert ch_fn_pat.search(txt), "get_wl_channel_list_5g_by_bw block not found in web-qtn.c"
            ch_fn_new = """int get_wl_channel_list_5g_by_bw(string_1024 list_of_channels, int bw)
{
\tint ret;
\tchar tmp[512];
\tchar *p;
\tint i = 0;
\tint pos = 0;
\tchar cur_ccode[20] = {0};
\tconst char *s_reg = nvram_safe_get("storm_wifi_region");
\tconst char *all_20m = "[\\"36\\", \\"40\\", \\"44\\", \\"48\\", \\"52\\", \\"56\\", \\"60\\", \\"64\\", \\"100\\", \\"104\\", \\"108\\", \\"112\\", \\"116\\", \\"120\\", \\"124\\", \\"128\\", \\"132\\", \\"136\\", \\"140\\", \\"144\\", \\"149\\", \\"153\\", \\"157\\", \\"161\\", \\"165\\"]";
\tconst char *all_40_80m = "[\\"36\\", \\"40\\", \\"44\\", \\"48\\", \\"52\\", \\"56\\", \\"60\\", \\"64\\", \\"100\\", \\"104\\", \\"108\\", \\"112\\", \\"116\\", \\"120\\", \\"124\\", \\"128\\", \\"132\\", \\"136\\", \\"140\\", \\"144\\", \\"149\\", \\"153\\", \\"157\\", \\"161\\"]";

\t/* Unlocked ALL mode (region=none): return full validated 5 GHz channel list immediately */
\tif (!s_reg[0] || !strcmp(s_reg, "all")) {
\t\tsnprintf(list_of_channels, sizeof(string_1024), "%s", (bw == 20) ? all_20m : all_40_80m);
\t\treturn 0;
\t}

\tsnprintf(tmp, sizeof(tmp), "[\\"0\\"]");

\tif (!rpc_qtn_ready())
\t\tgoto ERROR;

\tret = qcsapi_wifi_get_regulatory_region(WIFINAME, cur_ccode);
\tif (ret < 0) {
\t\tdbG("Qcsapi qcsapi_wifi_get_regulatory_region %s error, return: %d\\n", WIFINAME, ret);
\t\tgoto ERROR;
\t}

\tif (!strcmp(cur_ccode, "none")) {
\t\tsnprintf(list_of_channels, sizeof(string_1024), "%s", (bw == 20) ? all_20m : all_40_80m);
\t\treturn 0;
\t}

\tif (strcmp(cur_ccode, "jp") == 0)
\t\tret = qcsapi_regulatory_get_list_regulatory_channels(cur_ccode, 40, list_of_channels);
\telse
\t\tret = qcsapi_regulatory_get_list_regulatory_channels(cur_ccode, bw, list_of_channels);
\tif (ret < 0) {
\t\tdbG("Qcsapi qcsapi_regulatory_get_list_regulatory_channels %s error, return: %d\\n", WIFINAME, ret);
\t\tgoto ERROR;
\t}

\tp = strtok((char *) list_of_channels, ",");
\twhile (p) {
\t\tint n = snprintf(tmp + pos, sizeof(tmp) - pos, (i == 0) ? "[\\"%s\\"" : ", \\"%s\\"", p);
\t\tif (n <= 0 || pos + n >= (int)sizeof(tmp) - 2)
\t\t\tbreak;
\t\tpos += n;
\t\tp = strtok(NULL, ",");
\t\ti++;
\t}
\tif (i && pos < (int)sizeof(tmp) - 2) {
\t\ttmp[pos++] = ']';
\t\ttmp[pos] = '\\0';
\t}

ERROR:
\tsnprintf(list_of_channels, sizeof(string_1024), "%s", tmp);
\treturn 0;
}

int ej_wl_channel_list_5g_20m(int eid, webs_t wp, int argc, char_t **argv)
{
\tstring_1024 list_20m = {0};
\tget_wl_channel_list_5g_by_bw(list_20m, 20);
\treturn websWrite(wp, "%s", list_20m);
}

int ej_wl_channel_list_5g_40m(int eid, webs_t wp, int argc, char_t **argv)
{
\tstring_1024 list_40m = {0};
\tget_wl_channel_list_5g_by_bw(list_40m, 40);
\treturn websWrite(wp, "%s", list_40m);
}

int ej_wl_channel_list_5g_80m(int eid, webs_t wp, int argc, char_t **argv)
{
\tstring_1024 list_80m = {0};
\tget_wl_channel_list_5g_by_bw(list_80m, 80);
\treturn websWrite(wp, "%s", list_80m);
}

int
ej_wl_channel_list_5g(int eid, webs_t wp, int argc, char_t **argv)
{
\tstring_1024 list_80m = {0};
\tget_wl_channel_list_5g_by_bw(list_80m, 80);
\treturn websWrite(wp, "%s", list_80m);
}

"""
            txt = ch_fn_pat.sub(lambda _m: ch_fn_new, txt, count=1)
            write_text(p_wq, txt)
            print("OK patched shared/sysdeps/qtn/web-qtn.c (v3: ALL 25/24 channels + guarded nvram_set)")
    else:
        print("SKIP shared/sysdeps/qtn/web-qtn.c (already patched v3)")
    assert "/* STORM_WEB_QTN_UNLOCKER_V3 */" in txt and 'if (!nvram_match("wl1_country_code", target_cc))' in txt, "web-qtn.c post-condition failed"

    # 7. httpd/sysdeps/web-broadcom.c: filter 802.11b-only ch 14 from 2.4 GHz UI dropdown under ALL (#a/0)
    p_wb = os.path.join(rdir, "httpd/sysdeps/web-broadcom.c")
    txt = read_text(p_wb)
    if "/* STORM_FILTER_CH14 */" not in txt:
        wb_old = """\tfor (i = 0; i < dtoh32(list->count) && i < IW_MAX_FREQUENCIES; i++) {
\t\tch = dtoh32(list->element[i]);

\t\tif (i == 0)
\t\t{
\t\t\tsprintf(tmp1, "[\\"%d\\",", ch);
\t\t\tsprintf(tmp2, "%d", ch);
\t\t}
\t\telse if (i == (dtoh32(list->count) - 1))
\t\t{
\t\t\tsprintf(tmpx,  "%s \\"%d\\"]", tmp1, ch);
\t\t\tstrlcpy(tmp1, tmpx, sizeof(tmp1));
\t\t\tsprintf(tmpx,  "%s %d", tmp2, ch);
\t\t\tstrlcpy(tmp2, tmpx, sizeof(tmp2));
\t\t}
\t\telse
\t\t{
\t\t\tsprintf(tmpx,  "%s \\"%d\\",", tmp1, ch);
\t\t\tstrlcpy(tmp1, tmpx, sizeof(tmp1));
\t\t\tsprintf(tmpx,  "%s %d", tmp2, ch);
\t\t\tstrlcpy(tmp2, tmpx, sizeof(tmp2));
\t\t}

\t\tif (strlen(tmp2))
\t\t\tnvram_set(strcat_r(prefix, "chlist", tmp), tmp2);
\t}"""
        assert wb_old in txt, "ej_wl_channel_list_2g loop not found in web-broadcom.c"
        wb_new = """\t/* STORM_FILTER_CH14 */
\t{
\t\tint emitted = 0;
\t\tconst char *s_wreg = nvram_safe_get("storm_wifi_region");
\t\tint hide_14 = (!s_wreg[0] || !strcmp(s_wreg, "all"));
\t\ttmp1[0] = '\\0';
\t\ttmp2[0] = '\\0';
\t\tfor (i = 0; i < (int)dtoh32(list->count) && i < IW_MAX_FREQUENCIES; i++) {
\t\t\tch = dtoh32(list->element[i]);
\t\t\tif (hide_14 && ch == 14)
\t\t\t\tcontinue;
\t\t\tif (emitted == 0) {
\t\t\t\tsnprintf(tmp1, sizeof(tmp1), "[\\"%d\\"", ch);
\t\t\t\tsnprintf(tmp2, sizeof(tmp2), "%d", ch);
\t\t\t} else {
\t\t\t\tsnprintf(tmpx, sizeof(tmpx), "%s, \\"%d\\"", tmp1, ch);
\t\t\t\tstrlcpy(tmp1, tmpx, sizeof(tmp1));
\t\t\t\tsnprintf(tmpx, sizeof(tmpx), "%s %d", tmp2, ch);
\t\t\t\tstrlcpy(tmp2, tmpx, sizeof(tmp2));
\t\t\t}
\t\t\temitted++;
\t\t}
\t\tif (emitted > 0) {
\t\t\tsnprintf(tmpx, sizeof(tmpx), "%s]", tmp1);
\t\t\tstrlcpy(tmp1, tmpx, sizeof(tmp1));
\t\t\tnvram_set(strcat_r(prefix, "chlist", tmp), tmp2);
\t\t} else {
\t\t\tsnprintf(tmp1, sizeof(tmp1), "[\\"0\\"]");
\t\t}
\t}"""
        txt = txt.replace(wb_old, wb_new, 1)
        write_text(p_wb, txt)
        print("OK patched httpd/sysdeps/web-broadcom.c (clean 2.4 GHz 1-13 UI list under #a/0)")
    else:
        print("SKIP httpd/sysdeps/web-broadcom.c (already patched)")
    assert "/* STORM_FILTER_CH14 */" in txt, "web-broadcom.c post-condition failed"

    # 8. www/sysdep/RT-AC87U/www/chanspec.js & Advanced_Wireless_Content.asp:
    #    fix inner loop var, kill prompt(), hide DFS checkbox when country == ALL, avoid US/EU DFS reboot traps
    p_cs = os.path.join(rdir, "www/sysdep/RT-AC87U/www/chanspec.js")
    txt = read_text(p_cs)
    cs_changed = False
    if "/* STORM_CHANSPEC_UNLOCKER */" not in txt:
        txt = txt.replace(
            'for(i=0;i<ch80m.length;i++){\n\t\t\twl1.channel_80m.push(ch80m[i] + "/80");\n\t\t}',
            '/* STORM_CHANSPEC_UNLOCKER */\n\t\tfor(var k=0;k<ch80m.length;k++){\n\t\t\tif(ch80m[k] && ch80m[k] != "0") wl1.channel_80m.push(ch80m[k] + "/80");\n\t\t}',
            1,
        )
        txt = txt.replace(
            'for(i=0;i<ch40m.length;i++){\n\t\t\twl1.channel_40m.push(wlextchannel_fourty(ch40m[i]));\n\t\t}',
            'for(var k=0;k<ch40m.length;k++){\n\t\t\tif(ch40m[k] && ch40m[k] != "0") wl1.channel_40m.push(wlextchannel_fourty(ch40m[k]));\n\t\t}',
            1,
        )
        txt = txt.replace(
            'if(country == ""){\n\t\tcountry = prompt("The Country Code is not exist! Please enter Country Code.", "");\n\t}',
            'if(country == ""){\n\t\tcountry = "ALL";\n\t}',
            1,
        )
        txt = txt.replace(
            "if(wl_reg_mode == 'h'){\n\t\t\tif(document.form.wl_channel.value  == 0){\n\t\t\t\tif(based_modelid == \"RT-AC87U\"){",
            "if(wl_reg_mode == 'h' && country != 'ALL'){\n\t\t\tif(document.form.wl_channel.value  == 0){\n\t\t\t\tif(based_modelid == \"RT-AC87U\"){",
            1,
        )
        cs_changed = True
    if "/* STORM_CHANSPEC_EXACT_MATCH */" not in txt:
        txt = txt.replace(
            'if(wl1.channel_80m[j].indexOf(_cur_channel) != -1){',
            '/* STORM_CHANSPEC_EXACT_MATCH */ if(wl1.channel_80m[j] == (_cur_channel + "/80")){',
        )
        txt = txt.replace(
            'if(wl1.channel_40m[j].indexOf(_cur_channel) != -1){',
            'if(wl1.channel_40m[j] == wlextchannel_fourty(_cur_channel)){',
        )
        txt = txt.replace(
            'if(wl1.channel_20m[j].indexOf(_cur_channel) != -1){',
            'if(wl1.channel_20m[j] == String(_cur_channel)){',
        )
        cs_changed = True
    if "/* STORM_CHANSPEC_HOIST */" not in txt:
        old_loop_tail = """\tif(based_modelid == "RT-AC87U"){\n\t\tch80m = JSON.parse('<% channel_list_5g_80m(); %>');\n\t\twl1.channel_80m.push("0");\n\t\t/* STORM_CHANSPEC_UNLOCKER */\n\t\tfor(var k=0;k<ch80m.length;k++){\n\t\t\tif(ch80m[k] && ch80m[k] != "0") wl1.channel_80m.push(ch80m[k] + "/80");\n\t\t}\n\n\t\tch40m = JSON.parse('<% channel_list_5g_40m(); %>');\n\t\twl1.channel_40m.push("0");\n\t\tfor(var k=0;k<ch40m.length;k++){\n\t\t\tif(ch40m[k] && ch40m[k] != "0") wl1.channel_40m.push(wlextchannel_fourty(ch40m[k]));\n\t\t}\n\t}\n}"""
        new_loop_tail = """}\n/* STORM_CHANSPEC_HOIST */\nif(based_modelid == "RT-AC87U"){\n\tch80m = JSON.parse('<% channel_list_5g_80m(); %>');\n\twl1.channel_80m = []; wl1.channel_40m = [];\n\twl1.channel_80m.push("0");\n\t/* STORM_CHANSPEC_UNLOCKER */\n\tfor(var k=0;k<ch80m.length;k++){\n\t\tif(ch80m[k] && ch80m[k] != "0") wl1.channel_80m.push(ch80m[k] + "/80");\n\t}\n\tch40m = JSON.parse('<% channel_list_5g_40m(); %>');\n\twl1.channel_40m.push("0");\n\tfor(var k=0;k<ch40m.length;k++){\n\t\tif(ch40m[k] && ch40m[k] != "0") wl1.channel_40m.push(wlextchannel_fourty(ch40m[k]));\n\t}\n}"""
        if old_loop_tail in txt:
            txt = txt.replace(old_loop_tail, new_loop_tail, 1)
            cs_changed = True
        if "if(wl_channel_list_2g.length == '14'){" in txt:
            txt = txt.replace("if(wl_channel_list_2g.length == '14'){", "if(wl_channel_list_2g.length >= 13){", 1)
            cs_changed = True
    elif "wl1.channel_80m = []; wl1.channel_40m = [];" not in txt:
        old_hoist = """/* STORM_CHANSPEC_HOIST */\nif(based_modelid == "RT-AC87U"){\n\tch80m = JSON.parse('<% channel_list_5g_80m(); %>');\n\twl1.channel_80m.push("0");"""
        new_hoist = """/* STORM_CHANSPEC_HOIST */\nif(based_modelid == "RT-AC87U"){\n\tch80m = JSON.parse('<% channel_list_5g_80m(); %>');\n\twl1.channel_80m = []; wl1.channel_40m = [];\n\twl1.channel_80m.push("0");"""
        assert old_hoist in txt, "STORM_CHANSPEC_HOIST anchor not found in chanspec.js"
        txt = txt.replace(old_hoist, new_hoist, 1)
        cs_changed = True
    for tok in (
        "/* STORM_CHANSPEC_UNLOCKER */",
        "/* STORM_CHANSPEC_EXACT_MATCH */",
        "/* STORM_CHANSPEC_HOIST */",
        "wl1.channel_80m = []; wl1.channel_40m = [];",
    ):
        assert tok in txt, f"chanspec.js post-condition failed: missing {tok}"
    assert "prompt(" not in txt, "chanspec.js post-condition failed: leftover prompt()"
    if cs_changed:
        write_text(p_cs, txt)
        print("OK patched www/sysdep/RT-AC87U/www/chanspec.js (hoist dedup, loop fix, no prompt, ALL no-DFS, exact match)")
    else:
        print("SKIP www/sysdep/RT-AC87U/www/chanspec.js (already patched)")

    p_aw = os.path.join(rdir, "www/sysdep/RT-AC87U/www/Advanced_Wireless_Content.asp")
    txt = read_text(p_aw)
    if "/* STORM_WIRELESS_ASP_UNLOCKER */" not in txt:
        txt = txt.replace(
            "if(wl_reg_mode == 'h'){\n\t\tif(document.form.wl_channel.value  == '0' && wl_unit == '1'){",
            "/* STORM_WIRELESS_ASP_UNLOCKER */\n\tif(wl_reg_mode == 'h' && country != 'ALL'){\n\t\tif(document.form.wl_channel.value  == '0' && wl_unit == '1'){",
            1,
        )
        txt = txt.replace(
            "if(wl_channel_list_2g.length == '14'){\n\t\tif(!Qcawifi_support && !Rawifi_support){\n\t\t\tif(document.form.wl_channel.value  == '0' && wl_unit == '0' && document.form.wl_channel.length == '14')",
            "if(wl_channel_list_2g.length >= 13){\n\t\tif(!Qcawifi_support && !Rawifi_support){\n\t\t\tif(document.form.wl_channel.value  == '0' && wl_unit == '0' && document.form.wl_channel.length >= 13)",
            1,
        )
        write_text(p_aw, txt)
        print("OK patched www/sysdep/RT-AC87U/www/Advanced_Wireless_Content.asp (ALL no-DFS + ch13 UI)")
    else:
        print("SKIP www/sysdep/RT-AC87U/www/Advanced_Wireless_Content.asp (already patched)")
    assert "/* STORM_WIRELESS_ASP_UNLOCKER */" in txt, "Advanced_Wireless_Content.asp post-condition failed"


def patch_iot_broute_restore():
    """Restore STORM_IOT_BROUTE via storm-iot-led iot_tc after real RT-AC87U ebtables broute flushes."""
    rdir = os.path.join(SRC, "release/src/router")

    # 1. rc/wanduck.c: 7 real RT-AC87U ebtables -t broute -F + -t filter -F pairs (outside RALINK block)
    p_wd = os.path.join(rdir, "rc/wanduck.c")
    wd_txt = read_text(p_wd)
    marker = "/* STORM_IOT_BROUTE_RESTORE */"
    if marker not in wd_txt:
        pat_wd = re.compile(
            r'^(\t+)eval\("ebtables", "-t", "broute", "-F"\);\n'
            r'\1eval\("ebtables", "-t", "filter", "-F"\);',
            flags=re.MULTILINE,
        )
        def _rep_wd(m):
            ind = m.group(1)
            return (
                f'{m.group(0)}\n'
                f'{ind}{marker}\n'
                f'{ind}if (nvram_get_int("storm_iot_en") == 1 && nvram_get_int("storm_iot_isolate") != 0 && f_exists("/usr/sbin/storm-iot-led"))\n'
                f'{ind}\teval("/usr/sbin/storm-iot-led", "iot_tc");'
            )
        wd_new, wd_cnt = pat_wd.subn(_rep_wd, wd_txt)
        assert wd_cnt == 7, f"wanduck.c ebtables broute flush count mismatch: expected 7, got {wd_cnt}"
        write_text(p_wd, wd_new)
        wd_txt = wd_new
        print(f"OK patched rc/wanduck.c ({wd_cnt} STORM_IOT_BROUTE_RESTORE hooks)")
    else:
        print("SKIP rc/wanduck.c (already patched STORM_IOT_BROUTE_RESTORE)")
    assert wd_txt.count(marker) == 7, f"wanduck.c post-condition failed: count={wd_txt.count(marker)}"

    # 2. rc/lan.c: 2 real non-MODEL_APN12HP if (module_loaded("ebtables")) broute flush blocks
    p_lan = os.path.join(rdir, "rc/lan.c")
    lan_txt = read_text(p_lan)
    if marker not in lan_txt:
        old_lan = (
            '\tif (module_loaded("ebtables")) {\n'
            '\t\teval("ebtables", "-F");\n'
            '\t\teval("ebtables", "-t", "broute", "-F");\n'
            '\t}'
        )
        new_lan = (
            '\tif (module_loaded("ebtables")) {\n'
            '\t\teval("ebtables", "-F");\n'
            '\t\teval("ebtables", "-t", "broute", "-F");\n'
            f'\t\t{marker}\n'
            '\t\tif (nvram_get_int("storm_iot_en") == 1 && nvram_get_int("storm_iot_isolate") != 0 && f_exists("/usr/sbin/storm-iot-led"))\n'
            '\t\t\teval("/usr/sbin/storm-iot-led", "iot_tc");\n'
            '\t}'
        )
        lan_cnt = lan_txt.count(old_lan)
        assert lan_cnt == 2, f"lan.c ebtables broute flush count mismatch: expected 2, got {lan_cnt}"
        lan_new = lan_txt.replace(old_lan, new_lan)
        write_text(p_lan, lan_new)
        lan_txt = lan_new
        print(f"OK patched rc/lan.c ({lan_cnt} STORM_IOT_BROUTE_RESTORE hooks)")
    else:
        print("SKIP rc/lan.c (already patched STORM_IOT_BROUTE_RESTORE)")
    assert lan_txt.count(marker) == 2, f"lan.c post-condition failed: count={lan_txt.count(marker)}"



def patch_router_makefile():
    path = os.path.join(SRC, "release/src/router/Makefile")
    orig_txt = read_text(path)
    txt = orig_txt
    if "# STORM_IMAGE_HOOK" in txt:
        txt = re.sub(
            r"\t# STORM_IMAGE_HOOK[\s\S]*?(?=\t@\$\(SRCBASE\)/ctools/mksquashfs)",
            "",
            txt,
            count=1,
        )

    anchor = "\t@$(SRCBASE)/ctools/mksquashfs $(TARGETDIR) $(PLATFORMDIR)/target.image -all-root -noappend -Xbcj arm,armthumb"
    assert anchor in txt, "mksquashfs anchor not found in router/Makefile"

    hook = f"""\t# STORM_IMAGE_HOOK_V8
\t@echo ">>> Verifying & integrating 382.52545 blobs (Module.symvers ABI gate)..."
\t@python3 /scripts/integrate_382_blobs.py $(TARGETDIR)
\t@echo ">>> Installing STORM ASUS RT-87U {STORM_VER} daemons, UI, 2026 CA roots & brand assets into $(TARGETDIR)..."
\t@rm -rf $(TARGETDIR)/usr/sbin/storm-* $(TARGETDIR)/www/storm
\t@mkdir -p $(TARGETDIR)/usr/sbin $(TARGETDIR)/www/storm/fonts $(TARGETDIR)/www/images $(TARGETDIR)/rom/etc/ssl/certs
\t@cp -f /assets/ca-certificates.crt $(TARGETDIR)/rom/etc/ssl/certs/ca-certificates.crt
\t@chmod 0644 $(TARGETDIR)/rom/etc/ssl/certs/ca-certificates.crt
\t@cp -f /overlay/usr/sbin/storm-* $(TARGETDIR)/usr/sbin/
\t@sed -i 's/\\r$$//' $(TARGETDIR)/usr/sbin/storm-*
\t@chmod 0755 $(TARGETDIR)/usr/sbin/storm-*
\t@if [ -f $(TARGETDIR)/usr/sbin/storm-lib.sh ]; then chmod 0644 $(TARGETDIR)/usr/sbin/storm-lib.sh; fi
\t@cp -f /overlay/www/STORM_Center.asp $(TARGETDIR)/www/
\t@cp -f /overlay/www/storm_api.asp $(TARGETDIR)/www/
\t@cp -f /overlay/www/storm_cmd.asp $(TARGETDIR)/www/
\t@cp -f /overlay/www/storm/* $(TARGETDIR)/www/storm/
\t@rm -f $(TARGETDIR)/www/storm/fonts/jetbrains-mono-*.woff2 $(TARGETDIR)/www/storm/fonts/inter-*.woff2
\t@cp -f /assets/fonts/storm-fonts.css /assets/fonts/century-gothic-*.woff2 $(TARGETDIR)/www/storm/fonts/
\t@cp -f /assets/storm_rt87u_icon_64.png $(TARGETDIR)/www/storm/icon_64.png
\t@cp -f /assets/storm_rt87u_icon_180.png $(TARGETDIR)/www/storm/icon_180.png
\t@ln -sf ../../../storm/icon_180.png $(TARGETDIR)/www/images/New_ui/networkmap/map-iconRouter_iphone.png
\t@ln -sf /tmp/storm_rma_bundle.tar.gz $(TARGETDIR)/www/storm_rma_bundle.tar.gz
\t@cp -f /assets/storm_logo.svg $(TARGETDIR)/www/storm/storm_logo.svg
\t@cp -f /assets/favicon.png $(TARGETDIR)/www/images/favicon.png
\t@cp -f /assets/favicon.ico $(TARGETDIR)/www/favicon.ico
""" + anchor
    txt = txt.replace(anchor, hook, 1)
    assert "# STORM_IMAGE_HOOK_V8" in txt and "storm-lib.sh" in txt and STORM_VER in txt, "router/Makefile post-condition failed"
    if txt != orig_txt:
        write_text(path, txt)
        print(f"OK patched router/Makefile (v8 {STORM_VER} + clean overlay + RMA symlink)")
    else:
        print(f"SKIP router/Makefile (already patched v8 {STORM_VER})")


def patch_d11_header():
    path = os.path.join(SRC, "release/src-rt-6.x.4708/include/d11.h")
    if os.path.exists(path):
        print("SKIP d11.h (already exists)")
        return
    hdr = """#ifndef _D11_H
#define _D11_H
#ifndef PHY_TYPE_A
#define PHY_TYPE_A      0
#endif
#ifndef PHY_TYPE_B
#define PHY_TYPE_B      1
#endif
#ifndef PHY_TYPE_G
#define PHY_TYPE_G      2
#endif
#ifndef PHY_TYPE_N
#define PHY_TYPE_N      4
#endif
#ifndef PHY_TYPE_LP
#define PHY_TYPE_LP     5
#endif
#ifndef PHY_TYPE_SSN
#define PHY_TYPE_SSN    6
#endif
#ifndef PHY_TYPE_HT
#define PHY_TYPE_HT     7
#endif
#ifndef PHY_TYPE_LCN
#define PHY_TYPE_LCN    8
#endif
#ifndef PHY_TYPE_LCNXN
#define PHY_TYPE_LCNXN  9
#endif
#ifndef PHY_TYPE_LCN40
#define PHY_TYPE_LCN40  10
#endif
#ifndef PHY_TYPE_AC
#define PHY_TYPE_AC     11
#endif
#ifndef PHY_TYPE_NULL
#define PHY_TYPE_NULL   0xf
#endif
#endif /* _D11_H */
"""
    write_text(path, hdr)
    assert os.path.exists(path), "d11.h post-condition failed"
    print("OK created release/src-rt-6.x.4708/include/d11.h")


def patch_infosvr_makefile():
    path = os.path.join(SRC, "release/src/router/infosvr/Makefile")
    txt = read_text(path)
    old = "infosvr: ./infosvr.o ./common.o ./packet.o ./interface.o ./storage.o"
    new = "infosvr: ./infosvr.o ./common.o ./packet.o ./storage.o"
    if old in txt:
        txt = txt.replace(old, new, 1)
        write_text(path, txt)
        print("OK patched infosvr/Makefile")
    else:
        print("SKIP infosvr/Makefile (already patched)")
    assert "infosvr: ./infosvr.o ./common.o ./packet.o ./storage.o" in read_text(path), "infosvr/Makefile post-condition failed"


def main():
    patch_d11_header()
    patch_infosvr_makefile()
    patch_defaults_c()
    patch_services_c()
    patch_firewall_c()
    patch_vpnrouting_sh()
    patch_wifi_unlocker()
    patch_iot_broute_restore()
    patch_httpd_c()
    patch_web_c()
    patch_www_sources()
    patch_router_makefile()
    print(f"\nALL STORM {STORM_VER} SOURCE PATCHES APPLIED CLEANLY.")


if __name__ == "__main__":
    main()
