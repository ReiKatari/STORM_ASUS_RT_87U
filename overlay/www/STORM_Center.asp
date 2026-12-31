<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="ru">
<head>
<meta http-equiv="X-UA-Compatible" content="IE=Edge"/>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
<meta HTTP-EQUIV="Pragma" CONTENT="no-cache">
<meta HTTP-EQUIV="Expires" CONTENT="-1">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="shortcut icon" href="images/favicon.png">
<link rel="icon" href="images/favicon.png">
<title>STORM ASUS RT-87U - Центр управления</title>
<meta name="color-scheme" content="only dark">
<meta name="theme-color" content="#0a091c">
<script id="storm-early-theme">(function(){try{var d=document.documentElement,tm={dark:"night",elemental:"elements",cyberpunk:"cyberpunk_2077",warhammer:"warhammer_40k",storm:"electro"},lm={yellow:"amber",gold:"amber",magenta:"pink",silver:"platinum"},t=(localStorage.getItem("storm_ui_theme")||"midnight").toLowerCase().replace(/-/g,"_"),a=(localStorage.getItem("storm_ui_accent")||"violet").toLowerCase(),m=localStorage.getItem("storm_ui_anim")||"full",f=localStorage.getItem("storm_ui_font")||"Century Gothic",st=localStorage.getItem("storm_ui_struct")||"s1",ip=localStorage.getItem("storm_ui_iconpack")||"prism_crystal_3d",vw=localStorage.getItem("storm_ui_view")||"flagship",sc=localStorage.getItem("storm_ui_scale")||"1",sw=parseInt(localStorage.getItem("storm_sidebar_width")||"268",10);if(tm[t])t=tm[t];if(lm[a])a=lm[a];d.setAttribute("data-storm-theme",t);d.setAttribute("data-theme",t);d.setAttribute("data-storm-accent",a);d.setAttribute("data-storm-anim",m);d.setAttribute("data-storm-font",f);d.setAttribute("data-storm-struct",st);d.setAttribute("data-storm-iconpack",ip);d.setAttribute("data-storm-view",vw);d.style.setProperty("--storm-ui-scale",sc);if(!isNaN(sw)&&sw>=224&&sw<=420)d.style.setProperty("--sidebar-width",sw+"px");if(window.self!==window.top){d.classList.add("storm-in-iframe");}}catch (e) { stormCenterNoteErr('c1', e); }})();</script>
<link rel="stylesheet" type="text/css" href="index_style.css">
<link rel="stylesheet" type="text/css" href="form_style.css">
<script type="text/javascript" src="/state.js"></script>
<script type="text/javascript" src="/storm/storm-uniform-icon-grid.js"></script>
<script type="text/javascript" src="/general.js"></script>
<script type="text/javascript" src="/popup.js"></script>
<script type="text/javascript" src="/help.js"></script>
<script type="text/javascript" src="/js/jquery.js"></script>
<script type="text/javascript">
function stormCenterNoteErr(scope, err) { try { var b = window.__STORM_DIAG_ERRS || (window.__STORM_DIAG_ERRS = []); if (b.length < 32) b.push(scope + ':' + String(err && err.message ? err.message : err)); } catch (e2) { window.__STORM_DIAG_LAST = scope; } }
function stormDecodeNv(raw, fb) {
  if (!raw) return fb || "";
  try { return decodeURIComponent(raw); } catch (e) { return raw; }
}
var curPrefLang    = stormDecodeNv('<% nvram_char_to_ascii("", "preferred_lang"); %>', 'RU');
var curFirmVer     = stormDecodeNv('<% nvram_char_to_ascii("", "firmver"); %>', '');
var curOcProfile   = stormDecodeNv('<% nvram_char_to_ascii("", "storm_oc_profile"); %>', '1200');
var curClkFreq     = stormDecodeNv('<% nvram_char_to_ascii("", "clkfreq"); %>', '1200,800');
var curGuardEn     = stormDecodeNv('<% nvram_char_to_ascii("", "storm_thermal_guard"); %>', '1');
var curWarnT       = stormDecodeNv('<% nvram_char_to_ascii("", "storm_thermal_warn"); %>', '82');
var curCritT       = stormDecodeNv('<% nvram_char_to_ascii("", "storm_thermal_crit"); %>', '88');
var curEmergT      = stormDecodeNv('<% nvram_char_to_ascii("", "storm_thermal_emerg"); %>', '93');
var curNetTune     = stormDecodeNv('<% nvram_char_to_ascii("", "storm_net_tune"); %>', '1');
var curDwGuard     = stormDecodeNv('<% nvram_char_to_ascii("", "storm_dw_guard"); %>', '1');
var curDwFlush     = stormDecodeNv('<% nvram_char_to_ascii("", "storm_dw_flush"); %>', '1');
var curDwProbes    = stormDecodeNv('<% nvram_char_to_ascii("", "storm_dw_probes"); %>', '1.1.1.1, 8.8.8.8, 77.88.8.8');
var curWansCfg     = stormDecodeNv('<% nvram_char_to_ascii("", "wans_dualwan"); %>', 'wan none');
var curWansMode    = stormDecodeNv('<% nvram_char_to_ascii("", "wans_mode"); %>', 'fo');
var curLbRatio     = stormDecodeNv('<% nvram_char_to_ascii("", "wans_lb_ratio"); %>', '3:1');
var curWan1Enable  = stormDecodeNv('<% nvram_char_to_ascii("", "wan1_enable"); %>', (curWansCfg && curWansCfg !== 'wan none') ? '1' : '0');
var curUiTheme     = stormDecodeNv('<% nvram_char_to_ascii("", "storm_ui_theme"); %>', 'midnight');
var curUiAccent    = stormDecodeNv('<% nvram_char_to_ascii("", "storm_ui_accent"); %>', 'violet');
var curUiAnim      = stormDecodeNv('<% nvram_char_to_ascii("", "storm_ui_anim"); %>', 'full');

/* ASUS 388/3006 Feature Pack NVRAM state (URI-decoded for quote/backslash safety) */
var curVpnDirEn    = stormDecodeNv('<% nvram_char_to_ascii("", "storm_vpndir_en"); %>', '0');
var curVpnDirKs    = stormDecodeNv('<% nvram_char_to_ascii("", "storm_vpndir_ks"); %>', '1');
var curVpnDirRules = stormDecodeNv('<% nvram_char_to_ascii("", "storm_vpndir_rules"); %>', '');
var curAdblockEn   = stormDecodeNv('<% nvram_char_to_ascii("", "storm_adblock_en"); %>', '0');
var curAdblockProf = stormDecodeNv('<% nvram_char_to_ascii("", "storm_adblock_profile"); %>', 'balanced');
var curAdblockWl   = stormDecodeNv('<% nvram_char_to_ascii("", "storm_adblock_wl"); %>', '');
var curDotPreset   = stormDecodeNv('<% nvram_char_to_ascii("", "storm_dot_preset"); %>', 'off');
var curGameEn      = stormDecodeNv('<% nvram_char_to_ascii("", "storm_game_en"); %>', '0');
var curGameFq      = stormDecodeNv('<% nvram_char_to_ascii("", "storm_game_fqcodel"); %>', '0');
var curGameUp      = stormDecodeNv('<% nvram_char_to_ascii("", "storm_game_up_mbps"); %>', '0');
var curGameDevs    = stormDecodeNv('<% nvram_char_to_ascii("", "storm_game_devices"); %>', '');
var curOpenNat     = stormDecodeNv('<% nvram_char_to_ascii("", "storm_opennat_rules"); %>', '');
var curLedSched    = stormDecodeNv('<% nvram_char_to_ascii("", "storm_led_sched"); %>', '0');
var curLedOffHr    = stormDecodeNv('<% nvram_char_to_ascii("", "storm_led_off_hr"); %>', '23');
var curLedOnHr     = stormDecodeNv('<% nvram_char_to_ascii("", "storm_led_on_hr"); %>', '7');
var curLedManual   = stormDecodeNv('<% nvram_char_to_ascii("", "storm_led_manual"); %>', 'auto');
var curIotEn       = stormDecodeNv('<% nvram_char_to_ascii("", "storm_iot_en"); %>', '0');
var curIotSsid     = stormDecodeNv('<% nvram_char_to_ascii("", "storm_iot_ssid"); %>', 'STORM_IoT_2.4G');
var curIotKey      = '';
var curIotKeySet   = (curIotEn === '1');
var curIotBw       = stormDecodeNv('<% nvram_char_to_ascii("", "storm_iot_bw"); %>', '20');
var curWifiRegion  = stormDecodeNv('<% nvram_char_to_ascii("", "storm_wifi_region"); %>', 'all');
var curWifiForce40 = stormDecodeNv('<% nvram_char_to_ascii("", "storm_wifi_force40"); %>', '0');

/* 1.0.31 Feature Pack NVRAM state */
var curAdblockBl    = stormDecodeNv('<% nvram_char_to_ascii("", "storm_adblock_bl"); %>', '');
var curAdblockStats = stormDecodeNv('<% nvram_char_to_ascii("", "storm_adblock_stats"); %>', '0');
var curVpnWdEn      = stormDecodeNv('<% nvram_char_to_ascii("", "storm_vpn_wd_en"); %>', '0');
var curVpnWdHost    = stormDecodeNv('<% nvram_char_to_ascii("", "storm_vpn_wd_host"); %>', '1.1.1.1');
var curVpnWdMax     = stormDecodeNv('<% nvram_char_to_ascii("", "storm_vpn_wd_max"); %>', '3');
var curTgEn         = stormDecodeNv('<% nvram_char_to_ascii("", "storm_tg_en"); %>', '0');
var curTgToken      = '';
var curTgTokenSet   = false;
var curTgChat       = stormDecodeNv('<% nvram_char_to_ascii("", "storm_tg_chat"); %>', '');
var curTgEvBoot     = stormDecodeNv('<% nvram_char_to_ascii("", "storm_tg_ev_boot"); %>', '1');
var curTgEvWan      = stormDecodeNv('<% nvram_char_to_ascii("", "storm_tg_ev_wan"); %>', '1');
var curTgEvMac      = stormDecodeNv('<% nvram_char_to_ascii("", "storm_tg_ev_mac"); %>', '0');
var curTgEvTemp     = stormDecodeNv('<% nvram_char_to_ascii("", "storm_tg_ev_temp"); %>', '1');
var curTgEvVpn      = stormDecodeNv('<% nvram_char_to_ascii("", "storm_tg_ev_vpn"); %>', '1');
var curWolHosts     = stormDecodeNv('<% nvram_char_to_ascii("", "storm_wol_hosts"); %>', '');
var curRebootEn     = stormDecodeNv('<% nvram_char_to_ascii("", "storm_reboot_en"); %>', '0');
var curRebootDays   = stormDecodeNv('<% nvram_char_to_ascii("", "storm_reboot_days"); %>', '0');
var curRebootHour   = stormDecodeNv('<% nvram_char_to_ascii("", "storm_reboot_hour"); %>', '4');
var curRebootMin    = stormDecodeNv('<% nvram_char_to_ascii("", "storm_reboot_min"); %>', '30');
var curRebootIdle   = stormDecodeNv('<% nvram_char_to_ascii("", "storm_reboot_idle"); %>', '150');

var ORIG_WIFI_REGION  = curWifiRegion || 'all';
var ORIG_WANS_DUALWAN = curWansCfg || 'wan none';
var ORIG_WANS_MODE    = curWansMode || 'fo';

var vpnRulesList = [];
var openNatList  = [];
var abWlList     = [];
var abBlList     = [];
var wolHostsList = [];
var fastPollTimer = null;
var curDotPresetSaved = curDotPreset || "off";
var stormInitSnap = "";
var stormIsDirty  = false;
var stormSubmitting = false;

/* Strict allowlist of all 50 non-secret storm_* configuration keys (excludes secrets storm_tg_token and storm_iot_key) */
var STORM_PROFILE_KEYS = [
  "storm_oc_profile",
  "storm_thermal_guard",
  "storm_thermal_warn",
  "storm_thermal_crit",
  "storm_thermal_emerg",
  "storm_net_tune",
  "storm_dw_guard",
  "storm_dw_flush",
  "storm_dw_probes",
  "storm_ui_theme",
  "storm_ui_accent",
  "storm_ui_anim",
  "storm_vpndir_en",
  "storm_vpndir_ks",
  "storm_vpndir_rules",
  "storm_adblock_en",
  "storm_adblock_profile",
  "storm_adblock_wl",
  "storm_adblock_bl",
  "storm_adblock_stats",
  "storm_dot_preset",
  "storm_vpn_wd_en",
  "storm_vpn_wd_host",
  "storm_vpn_wd_max",
  "storm_game_en",
  "storm_game_fqcodel",
  "storm_game_up_mbps",
  "storm_game_devices",
  "storm_opennat_rules",
  "storm_led_sched",
  "storm_led_off_hr",
  "storm_led_on_hr",
  "storm_iot_en",
  "storm_iot_ssid",
  "storm_iot_bw",
  "storm_wifi_region",
  "storm_wifi_force40",
  "storm_tg_en",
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
  "storm_reboot_idle"
];

var DOT_PRESETS = [
  { id: "off",        name: "Отключен (провайдер)", sub: "Обычный DNS" },
  { id: "cloudflare", name: "Cloudflare 1.1.1.1",   sub: "cloudflare-dns.com" },
  { id: "adguard",    name: "AdGuard DNS",          sub: "Блокировка рекламы" },
  { id: "quad9",      name: "Quad9 Security",       sub: "Защита от фишинга" },
  { id: "google",     name: "Google Public DNS",    sub: "dns.google:853" },
  { id: "nextdns",    name: "NextDNS",              sub: "dns.nextdns.io" }
];

var OPENNAT_CATALOG = [
  { id: "PS5",       name: "PlayStation 5 / PSN",   ports: "TCP 1935, 3478-3480 / UDP 3074, 3478-3479" },
  { id: "XBOX",      name: "Xbox Live / Series X",  ports: "TCP 3074 / UDP 88, 500, 3074, 3544, 4500" },
  { id: "STEAM",     name: "Steam Клиент",          ports: "TCP 27015, 27036 / UDP 27015-27030, 27036" },
  { id: "CS2",       name: "Counter-Strike 2",      ports: "UDP 27015-27030" },
  { id: "DOTA2",     name: "Dota 2",                ports: "UDP 27005-27030" },
  { id: "VALORANT",  name: "Valorant",              ports: "UDP 7000-8000, 8181" },
  { id: "COD",       name: "Call of Duty / Warzone",ports: "TCP/UDP 3074, 27014-27050" },
  { id: "MINECRAFT", name: "Minecraft Сервер",      ports: "TCP 25565 / UDP 19132-19133" },
  { id: "PLEX",      name: "Plex Медиасервер",      ports: "TCP 32400" }
];

function escHtml(s) {
  return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function parseVpnRules(raw) {
  var out = [];
  if (!raw) return out;
  var parts = raw.split("<");
  for (var i = 0; i < parts.length; i++) {
    if (!parts[i]) continue;
    var f = parts[i].split(">");
    if (f.length >= 4) {
      out.push({ name: f[0] || "Правило", src: f[1] || "", dst: f[2] || "0.0.0.0", iface: f[3] || "OVPN1", en: f[4] !== "0" });
    }
  }
  return out;
}

function serializeVpnRules() {
  var s = "";
  for (var i = 0; i < vpnRulesList.length; i++) {
    var r = vpnRulesList[i];
    var safeName = String(r.name || "Правило").replace(/[<>"'\r\n]/g, "");
    var safeSrc  = String(r.src || "").replace(/[<>"'\r\n]/g, "");
    var safeDst  = String(r.dst || "0.0.0.0").replace(/[<>"'\r\n]/g, "");
    var safeIfc  = String(r.iface || "OVPN1").replace(/[<>"'\r\n]/g, "");
    s += "<" + safeName + ">" + safeSrc + ">" + safeDst + ">" + safeIfc + ">" + (r.en ? "1" : "0");
  }
  return s;
}

function parseOpenNat(raw) {
  var out = [];
  if (!raw) return out;
  var parts = raw.split("<");
  for (var i = 0; i < parts.length; i++) {
    if (!parts[i]) continue;
    var f = parts[i].split(">");
    if (f.length >= 2 && f[0] && f[1]) out.push({ id: f[0], ip: f[1] });
  }
  return out;
}

function serializeOpenNat() {
  var s = "";
  for (var i = 0; i < openNatList.length; i++) {
    s += "<" + openNatList[i].id + ">" + openNatList[i].ip;
  }
  return s;
}

function switchStormTab(tabId) {
  var btns = document.querySelectorAll(".storm-tab-btn");
  var panes = document.querySelectorAll(".storm-tab-pane");
  for (var i = 0; i < btns.length; i++) {
    var active = (btns[i].getAttribute("data-tab") === tabId);
    btns[i].classList.toggle("active", active);
    btns[i].setAttribute("aria-selected", active ? "true" : "false");
    btns[i].setAttribute("tabindex", active ? "0" : "-1");
  }
  for (var j = 0; j < panes.length; j++) {
    var pActive = (panes[j].id === "pane_" + tabId);
    panes[j].classList.toggle("active", pActive);
    panes[j].hidden = !pActive;
  }
  try { localStorage.setItem("storm_center_tab", tabId); } catch (e) { stormCenterNoteErr('c2', e); }
  if (tabId === "diagnostics") setTimeout(syncStormQuickGrid, 20);
}

function initial() {
  var f0Init = document.form;
  if (f0Init) {
    f0Init.preferred_lang.value        = curPrefLang;
    f0Init.firmver.value               = curFirmVer;
    f0Init.storm_oc_profile.value      = curOcProfile;
    f0Init.storm_thermal_guard.value   = curGuardEn;
    f0Init.storm_thermal_warn.value    = curWarnT;
    f0Init.storm_thermal_crit.value    = curCritT;
    f0Init.storm_thermal_emerg.value   = curEmergT;
    f0Init.storm_net_tune.value        = curNetTune;
    f0Init.storm_dw_guard.value        = curDwGuard;
    f0Init.storm_dw_flush.value        = curDwFlush;
    f0Init.storm_ui_theme.value        = curUiTheme;
    f0Init.storm_ui_accent.value       = curUiAccent;
    f0Init.storm_ui_anim.value         = curUiAnim;
    f0Init.wans_dualwan.value          = curWansCfg;
    f0Init.wans_mode.value             = curWansMode;
    f0Init.wans_lb_ratio.value         = curLbRatio;
    f0Init.wan1_enable.value           = curWan1Enable;
    f0Init.storm_vpndir_en.value       = curVpnDirEn;
    f0Init.storm_vpndir_ks.value       = curVpnDirKs;
    f0Init.storm_adblock_en.value      = curAdblockEn;
    f0Init.storm_adblock_profile.value = curAdblockProf;
    f0Init.storm_dot_preset.value      = curDotPreset;
    f0Init.storm_game_en.value         = curGameEn;
    f0Init.storm_game_fqcodel.value    = curGameFq;
    f0Init.storm_game_up_mbps.value    = curGameUp;
    f0Init.storm_led_sched.value       = curLedSched;
    f0Init.storm_led_off_hr.value      = curLedOffHr;
    f0Init.storm_led_on_hr.value       = curLedOnHr;
    f0Init.storm_iot_en.value          = curIotEn;
    f0Init.storm_iot_bw.value          = curIotBw;
    f0Init.storm_wifi_region.value     = curWifiRegion;
    f0Init.storm_wifi_force40.value    = curWifiForce40;
    f0Init.storm_adblock_bl.value      = curAdblockBl;
    f0Init.storm_adblock_stats.value   = curAdblockStats;
    f0Init.storm_vpn_wd_en.value       = curVpnWdEn;
    f0Init.storm_vpn_wd_host.value     = curVpnWdHost;
    f0Init.storm_vpn_wd_max.value      = curVpnWdMax;
    f0Init.storm_tg_en.value           = curTgEn;
    f0Init.storm_tg_token.value        = '';
    f0Init.storm_tg_token.disabled     = true;
    f0Init.storm_tg_chat.value         = curTgChat;
    f0Init.storm_tg_ev_boot.value      = curTgEvBoot;
    f0Init.storm_tg_ev_wan.value       = curTgEvWan;
    f0Init.storm_tg_ev_mac.value       = curTgEvMac;
    f0Init.storm_tg_ev_temp.value      = curTgEvTemp;
    f0Init.storm_tg_ev_vpn.value       = curTgEvVpn;
    f0Init.storm_wol_hosts.value       = curWolHosts;
    f0Init.storm_reboot_en.value       = curRebootEn;
    f0Init.storm_reboot_days.value     = curRebootDays;
    f0Init.storm_reboot_hour.value     = curRebootHour;
    f0Init.storm_reboot_min.value      = curRebootMin;
    f0Init.storm_reboot_idle.value     = curRebootIdle;
  }
  try { show_menu(); } catch (e) { stormCenterNoteErr('c3', e); }
  var lsTheme = "", lsAccent = "", lsAnim = "";
  try {
    lsTheme = localStorage.getItem("storm_ui_theme") || "";
    lsAccent = localStorage.getItem("storm_ui_accent") || "";
    lsAnim = localStorage.getItem("storm_ui_anim") || "";
  } catch (e) { stormCenterNoteErr('c4', e); }
  var effectiveAnim = (lsAnim === "full" || lsAnim === "minimal") ? lsAnim : (curUiAnim || "full");
  if (f0Init) f0Init.storm_ui_anim.value = effectiveAnim;
  if (window.STORM_UI) {
    window.STORM_UI.applyTheme(lsTheme || curUiTheme || "midnight", lsAccent || curUiAccent || "violet", effectiveAnim);
  }

  /* Overview & OC */
  selectOcProfile(curOcProfile, true);
  document.getElementById("f_guard").checked   = (curGuardEn !== "0");
  document.getElementById("f_warn").value      = curWarnT;
  document.getElementById("f_crit").value      = curCritT;
  document.getElementById("f_emerg").value     = curEmergT;
  document.getElementById("f_nettune").checked = (curNetTune !== "0");
  document.getElementById("f_dwguard").checked = (curDwGuard !== "0");
  document.getElementById("f_dwflush").checked = (curDwFlush !== "0");
  document.getElementById("f_probes").value    = curDwProbes.trim().replace(/[\s,;]+/g, ", ");
  /* unified anim in appearance drawer */

  /* VPN Watchdog, VPN Director & AdBlock */
  document.getElementById("f_vpn_wd_en").checked = (curVpnWdEn === "1");
  document.getElementById("f_vpn_wd_host").value = curVpnWdHost || "1.1.1.1";
  document.getElementById("f_vpn_wd_max").value  = curVpnWdMax || "3";

  document.getElementById("f_vpndir_en").checked = (curVpnDirEn === "1");
  document.getElementById("f_vpndir_ks").checked = (curVpnDirKs !== "0");
  vpnRulesList = parseVpnRules(curVpnDirRules);
  renderVpnRules();

  document.getElementById("f_adblock_en").checked    = (curAdblockEn === "1");
  document.getElementById("f_adblock_prof").value    = curAdblockProf || "balanced";
  document.getElementById("f_adblock_stats").checked = (curAdblockStats === "1");
  abWlList = parseDomainList(curAdblockWl);
  abBlList = parseDomainList(curAdblockBl);
  renderAdblockChips("wl");
  renderAdblockChips("bl");
  renderAdblockTopTable(null);
  renderDotGrid();

  /* Game Boost & Open NAT */
  document.getElementById("f_game_en").checked  = (curGameEn === "1");
  document.getElementById("f_game_fq").checked  = (curGameFq === "1");
  document.getElementById("f_game_up").value    = curGameUp || "0";
  document.getElementById("f_game_devs").value  = curGameDevs;
  openNatList = parseOpenNat(curOpenNat);
  renderOpenNatGrid();
  renderOpenNatTable();

  /* IoT, Stealth LED & Saved WoL */
  document.getElementById("f_led_sched").checked = (curLedSched === "1");
  document.getElementById("f_led_off").value     = curLedOffHr || "23";
  document.getElementById("f_led_on").value      = curLedOnHr || "7";
  document.getElementById("f_iot_en").checked    = (curIotEn === "1");
  document.getElementById("f_iot_ssid").value    = curIotSsid || "STORM_IoT_2.4G";
  document.getElementById("f_iot_key").value     = curIotKey;
  document.getElementById("f_iot_bw").value      = curIotBw || "20";
  wolHostsList = parseWolHosts(curWolHosts);
  renderWolTable();

  /* Telegram Alerts & Smart Nightly Reboot */
  document.getElementById("f_tg_en").checked      = (curTgEn === "1");
  document.getElementById("f_tg_token").value     = curTgToken;
  document.getElementById("f_tg_chat").value      = curTgChat;
  document.getElementById("f_tg_ev_boot").checked = (curTgEvBoot !== "0");
  document.getElementById("f_tg_ev_wan").checked  = (curTgEvWan !== "0");
  document.getElementById("f_tg_ev_mac").checked  = (curTgEvMac === "1");
  document.getElementById("f_tg_ev_temp").checked = (curTgEvTemp !== "0");
  document.getElementById("f_tg_ev_vpn").checked  = (curTgEvVpn !== "0");

  document.getElementById("f_reboot_en").checked = (curRebootEn === "1");
  var rbDaysSel = document.getElementById("f_reboot_days");
  ensureSelectOption(rbDaysSel, curRebootDays || "0");
  rbDaysSel.value = curRebootDays || "0";
  document.getElementById("f_reboot_hour").value = curRebootHour !== "" ? curRebootHour : "4";
  document.getElementById("f_reboot_min").value  = curRebootMin !== "" ? curRebootMin : "30";
  document.getElementById("f_reboot_idle").value = curRebootIdle !== "" ? curRebootIdle : "150";

  var f0 = document.form;
  if (f0) {
    f0.storm_dw_probes.value = curDwProbes;
    f0.storm_vpndir_rules.value = curVpnDirRules;
    f0.storm_adblock_wl.value = abWlList.join(", ");
    f0.storm_adblock_bl.value = abBlList.join(", ");
    f0.storm_game_devices.value = curGameDevs;
    f0.storm_opennat_rules.value = curOpenNat;
    f0.storm_iot_ssid.value = curIotSsid;
    f0.storm_iot_key.value = '';
    f0.storm_iot_key.disabled = true;
    f0.storm_wol_hosts.value = serializeWolHosts();
  }

  /* STORM Wi-Fi Unlocker */
  var wrSel = document.getElementById("f_wifi_region");
  if (wrSel) wrSel.value = curWifiRegion || "all";
  var wf40 = document.getElementById("f_wifi_force40");
  if (wf40) wf40.checked = (curWifiForce40 === "1");
  updateWifiRegionBadge(curWifiRegion || "all");

  applyStormCenterI18n();
  renderAppearanceSummary();
  syncDualWanPresetActive();
  observeThemeSummary();

  /* Restore tab from hash or localStorage */
  var initTab = "overview";
  var h = (window.location.hash || "").replace(/^#/, "");
  if (h && document.getElementById("pane_" + h)) {
    initTab = h;
  } else {
    try {
      var savedTab = localStorage.getItem("storm_center_tab");
      if (savedTab && document.getElementById("pane_" + savedTab)) initTab = savedTab;
    } catch (e) { stormCenterNoteErr('c5', e); }
  }
  switchStormTab(initTab);
  initDirtyTracking();
  initTooltipA11y();
  initTabKeyboardNav();

  if (window.__STORM_LAST_DATA) updateDashboard(window.__STORM_LAST_DATA);
  window.__STORM_ON_TELEMETRY = updateDashboard;
}

var stormCmdXhrs = {};
var fastPollUntil = 0;

function stormUiAlert(msg) {
  if (window.StormDialog && window.StormDialog.alert) { window.StormDialog.alert(msg); return; }
  if (window.STORM_UI && window.STORM_UI.showToast) { window.STORM_UI.showToast(msg); return; }
}

function stormUiConfirm(msg, onConfirm) {
  if (window.StormDialog && window.StormDialog.confirm) {
    window.StormDialog.confirm(msg).then(function (ok) {
      if (ok && typeof onConfirm === "function") onConfirm();
    });
    return;
  }
  if (window.confirm(msg) && typeof onConfirm === "function") onConfirm();
}

function sendStormCmd(cmd, arg, toastMsg) {
  var key = String(cmd || "default");
  var params = "cmd=" + encodeURIComponent(cmd) + "&arg=" + encodeURIComponent(arg || "");
  if (stormCmdXhrs[key]) {
    try { stormCmdXhrs[key].abort(); } catch (e) { stormCenterNoteErr('c6', e); }
    delete stormCmdXhrs[key];
  }
  var xhr = new XMLHttpRequest();
  stormCmdXhrs[key] = xhr;
  var handled = false;
  function notifyErr(msg) {
    if (handled) return;
    handled = true;
    if (stormCmdXhrs[key] === xhr) delete stormCmdXhrs[key];
    if (window.STORM_UI) window.STORM_UI.showToast("Ошибка: " + msg);
    else stormUiAlert("Ошибка: " + msg);
  }
  xhr.open("POST", "/storm_cmd.asp", true);
  xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
  xhr.timeout = 6000;
  xhr.ontimeout = function () { notifyErr("таймаут ответа роутера"); };
  xhr.onerror = function () { notifyErr("нет соединения с роутером"); };
  xhr.onreadystatechange = function () {
    if (xhr.readyState !== 4 || handled) return;
    if (stormCmdXhrs[key] === xhr) delete stormCmdXhrs[key];
    if (xhr.status === 0) return;
    var ok = (xhr.status >= 200 && xhr.status < 300);
    var errMsg = "";
    if (ok && xhr.responseText) {
      var trimmed = xhr.responseText.trim();
      if (trimmed.charAt(0) === "<") {
        notifyErr("сессия завершена - выполните вход повторно");
        return;
      }
      try {
        var resp = JSON.parse(trimmed);
        if (resp && resp.ok === false) {
          ok = false;
          errMsg = resp.error || resp.msg || "Ошибка выполнения команды";
        }
      } catch (e) {
        ok = false;
        errMsg = "некорректный ответ JSON";
      }
    } else if (!ok) {
      errMsg = "Ошибка связи с роутером (HTTP " + xhr.status + ")";
    }
    if (!ok) {
      notifyErr(errMsg);
      return;
    }
    handled = true;
    if (toastMsg && window.STORM_UI) window.STORM_UI.showToast(toastMsg);
    startFastPoll();
    setTimeout(function () { if (window.STORM_UI) window.STORM_UI.pollNow(); }, 900);
  };
  xhr.send(params);
}

function startFastPoll() {
  fastPollUntil = Date.now() + 36000;
  if (fastPollTimer) return;
  fastPollTimer = setInterval(function () {
    if (Date.now() >= fastPollUntil) {
      clearInterval(fastPollTimer);
      fastPollTimer = null;
      return;
    }
    if (document.hidden) return;
    if (window.STORM_UI) window.STORM_UI.pollNow();
  }, 2000);
}

function selectOcProfile(mhz, silent) {
  curOcProfile = String(mhz);
  document.form.storm_oc_profile.value = curOcProfile;
  var cards = document.querySelectorAll(".storm-oc-card");
  for (var i = 0; i < cards.length; i++) {
    var active = (cards[i].getAttribute("data-mhz") === curOcProfile);
    cards[i].classList.toggle("active", active);
    cards[i].setAttribute("aria-pressed", active ? "true" : "false");
  }
  updateDirtyBar();
  if (!silent && window.STORM_UI) {
    window.STORM_UI.showToast("Выбран профиль процессора: " + curOcProfile + " МГц (ОЗУ строго 800 МГц)");
  }
}

function setGauge(idPrefix, value, maxVal, warn, crit) {
  var fg = document.getElementById(idPrefix + "_fg");
  var tx = document.getElementById(idPrefix + "_val");
  if (!fg || !tx) return;
  var circ = 2 * Math.PI * 38;
  fg.setAttribute("stroke-dasharray", circ.toFixed(1));
  var v = Number(value) || 0;
  var ratio = Math.max(0, Math.min(1, v / maxVal));
  fg.setAttribute("stroke-dashoffset", (circ * (1 - ratio)).toFixed(1));
  var col = "var(--ico-emerald, #10b981)";
  if (v <= 0) col = "var(--t-border-hi, #64748b)";
  else if (v >= crit) col = "var(--ico-rose, #ef4444)";
  else if (v >= warn) col = "var(--ico-amber, #f59e0b)";
  else col = "var(--ico-cyan, #06b6d4)";
  fg.setAttribute("stroke", col);
  tx.textContent = v > 0 ? (v.toFixed(0) + "°C") : "--";
}

function buildSplinePath(pts) {
  if (!pts.length) return "";
  if (pts.length === 1) return "M " + pts[0][0] + " " + pts[0][1];
  var d = "M " + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
  for (var i = 0; i < pts.length - 1; i++) {
    var p0 = pts[Math.max(0, i - 1)];
    var p1 = pts[i];
    var p2 = pts[i + 1];
    var p3 = pts[Math.min(pts.length - 1, i + 2)];
    var cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    var cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    var cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    var cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += " C " + cp1x.toFixed(1) + " " + cp1y.toFixed(1) + ", " +
                 cp2x.toFixed(1) + " " + cp2y.toFixed(1) + ", " +
                 p2[0].toFixed(1) + " " + p2[1].toFixed(1);
  }
  return d;
}

function renderHistoryChart(hist) {
  var svg = document.getElementById("storm_hist_svg");
  if (!svg || !hist || !hist.length) return;
  var W = 560, H = 135, padL = 34, padR = 10, padT = 10, padB = 18;
  var innerW = W - padL - padR, innerH = H - padT - padB;
  var minT = 30, maxT = 105;

  function toPts(key) {
    var arr = [];
    for (var i = 0; i < hist.length; i++) {
      var val = Number(hist[i][key]) || 0;
      if (val <= 0) continue;
      var x = padL + (hist.length === 1 ? innerW / 2 : (i / (hist.length - 1)) * innerW);
      var y = padT + innerH - ((Math.max(minT, Math.min(maxT, val)) - minT) / (maxT - minT)) * innerH;
      arr.push([x, y, val]);
    }
    return arr;
  }

  function seriesSvg(pts, col, sw, lbl) {
    if (!pts.length) return "";
    var out = "";
    if (pts.length >= 2) {
      out += '<path d="' + buildSplinePath(pts) + '" fill="none" stroke="' + col + '" stroke-width="' + sw + '" stroke-opacity="0.92"/>';
    }
    var last = pts[pts.length - 1];
    out += '<circle cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="' + (pts.length === 1 ? "4" : "3") + '" fill="' + col + '"><title>' + lbl + ': ' + last[2].toFixed(1) + '°C</title></circle>';
    return out;
  }

  var pCpu = toPts("c"), p5g = toPts("w5"), p24 = toPts("w2");
  var areaCpu = "";
  if (pCpu.length >= 2) {
    var dCpu = buildSplinePath(pCpu);
    areaCpu = '<path d="' + dCpu + ' L ' + pCpu[pCpu.length - 1][0].toFixed(1) + ' ' + (padT + innerH) +
              ' L ' + pCpu[0][0].toFixed(1) + ' ' + (padT + innerH) + ' Z" fill="var(--ico-violet, #c084fc)" fill-opacity="0.20"/>';
  }
  var grid = "";
  [40, 60, 80, 100].forEach(function (g) {
    var gy = padT + innerH - ((g - minT) / (maxT - minT)) * innerH;
    grid += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + gy.toFixed(1) + '" stroke="rgba(148,163,184,0.16)" stroke-dasharray="3,4"/>' +
            '<text x="2" y="' + (gy + 3.5).toFixed(1) + '" font-size="10.5" fill="var(--storm-text-muted)" font-family="var(--storm-mono)">' + g + '°</text>';
  });

  svg.innerHTML =
    grid + areaCpu +
    seriesSvg(p5g, "var(--ico-pink, #f472b6)", 2, "5 ГГц Quantenna") +
    seriesSvg(p24, "var(--ico-cyan, #22d3ee)", 2, "2.4 ГГц BCM4360") +
    seriesSvg(pCpu, "var(--ico-violet, #c084fc)", 2.6, "Процессор BCM4709");
}

function renderSpeedChart(hist) {
  var svg = document.getElementById("speed_hist_svg");
  if (!svg) return;
  if (!hist || !hist.length) {
    svg.innerHTML = '<text x="280" y="55" text-anchor="middle" font-size="11" fill="#94a3b8">История замеров появится после первого теста</text>';
    return;
  }
  var W = 560, H = 100, padL = 38, padR = 10, padT = 10, padB = 16;
  var innerW = W - padL - padR, innerH = H - padT - padB;
  var maxV = 50;
  for (var i = 0; i < hist.length; i++) {
    maxV = Math.max(maxV, Number(hist[i].dl) || 0, Number(hist[i].ul) || 0);
  }
  maxV = Math.ceil(maxV / 50) * 50;

  function mk(key) {
    var pts = [];
    for (var k = 0; k < hist.length; k++) {
      var v = Math.max(0, Number(hist[k][key]) || 0);
      var x = padL + (hist.length === 1 ? innerW / 2 : (k / (hist.length - 1)) * innerW);
      var y = padT + innerH - (v / maxV) * innerH;
      pts.push([x, y, v, String(hist[k].ts || "")]);
    }
    return pts;
  }
  var pDl = mk("dl"), pUl = mk("ul");
  var area = "";
  var pathDl = "", pathUl = "";
  if (pDl.length >= 2) {
    var dDl = buildSplinePath(pDl);
    area = '<path d="' + dDl + ' L ' + pDl[pDl.length - 1][0].toFixed(1) + ' ' + (padT + innerH) +
           ' L ' + pDl[0][0].toFixed(1) + ' ' + (padT + innerH) + ' Z" fill="var(--ico-cyan, #22d3ee)" fill-opacity="0.20"/>';
    pathDl = '<path d="' + dDl + '" fill="none" stroke="var(--ico-cyan, #22d3ee)" stroke-width="2.6"/>';
    pathUl = '<path d="' + buildSplinePath(pUl) + '" fill="none" stroke="var(--ico-violet, #c084fc)" stroke-width="2"/>';
  }
  var dots = "";
  for (var m = 0; m < pDl.length; m++) {
    dots += '<circle cx="' + pDl[m][0].toFixed(1) + '" cy="' + pDl[m][1].toFixed(1) + '" r="' + (pDl.length === 1 ? "4" : "2.6") + '" fill="var(--ico-cyan, #22d3ee)"><title>Загрузка (' + escHtml(pDl[m][3]) + '): ' + pDl[m][2].toFixed(1) + ' Мбит/с</title></circle>';
    dots += '<circle cx="' + pUl[m][0].toFixed(1) + '" cy="' + pUl[m][1].toFixed(1) + '" r="' + (pUl.length === 1 ? "3.5" : "2.2") + '" fill="var(--ico-violet, #c084fc)"><title>Отдача (' + escHtml(pUl[m][3]) + '): ' + pUl[m][2].toFixed(1) + ' Мбит/с</title></circle>';
  }
  var grid = "";
  [0, Math.round(maxV / 2), maxV].forEach(function (g) {
    var gy = padT + innerH - (g / maxV) * innerH;
    grid += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + gy.toFixed(1) + '" stroke="rgba(148,163,184,0.16)" stroke-dasharray="3,4"/>' +
            '<text x="2" y="' + (gy + 3.5).toFixed(1) + '" font-size="10.5" fill="var(--storm-text-muted)" font-family="var(--storm-mono)">' + g + '</text>';
  });
  svg.innerHTML = grid + area + pathUl + pathDl + dots;
}

function fmtSpeed(kbps) {
  var v = Number(kbps) || 0;
  if (v >= 1000) return (v / 1000).toFixed(2) + " Мбит/с";
  return v + " Кбит/с";
}

/* VPN Director UI */
function renderVpnRules() {
  var tb = document.getElementById("vpndir_tbody");
  if (!tb) return;
  if (!vpnRulesList.length) {
    tb.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--storm-text-muted);padding:10px;">Правил маршрутизации пока нет - добавьте устройство или подсеть ниже</td></tr>';
    return;
  }
  var html = "";
  for (var i = 0; i < vpnRulesList.length; i++) {
    var r = vpnRulesList[i];
    html += '<tr>' +
      '<td class="col-name" data-col="name"><b>' + escHtml(r.name) + '</b></td>' +
      '<td style="font-family:var(--storm-mono);">' + escHtml(r.src) + '</td>' +
      '<td style="font-family:var(--storm-mono);">' + escHtml(r.dst === "0.0.0.0" ? "Любой" : r.dst) + '</td>' +
      '<td><span class="storm-pill-status ' + (r.iface === "BLOCK" ? "crit" : "ok") + '">' + escHtml(r.iface === "BLOCK" ? "БЛОК (BLOCK)" : r.iface) + '</span></td>' +
      '<td><button type="button" class="storm-btn-sm danger" onclick="delVpnRule(' + i + ')">Удалить</button></td>' +
    '</tr>';
  }
  tb.innerHTML = html;
}

function isValidIpv4(ip) {
  if (!/^[0-9]{1,3}(\.[0-9]{1,3}){3}$/.test(ip)) return false;
  var p = ip.split(".");
  for (var i = 0; i < 4; i++) {
    var n = parseInt(p[i], 10);
    if (isNaN(n) || n < 0 || n > 255) return false;
  }
  return true;
}

function isValidIpCidr(s) {
  var parts = String(s || "").split("/");
  if (parts.length > 2) return false;
  if (!isValidIpv4(parts[0])) return false;
  if (parts.length === 2) {
    if (!/^[0-9]{1,2}$/.test(parts[1])) return false;
    var pfx = parseInt(parts[1], 10);
    if (isNaN(pfx) || pfx < 0 || pfx > 32) return false;
  }
  return true;
}

function sendStormBtnCmd(btn) {
  if (!btn) return;
  sendStormCmd(
    btn.getAttribute("data-cmd") || "",
    btn.getAttribute("data-arg") || "",
    btn.getAttribute("data-msg") || ""
  );
}

function addVpnRule() {
  var name = (document.getElementById("vpn_add_name").value || "").trim() || "Устройство";
  var src  = (document.getElementById("vpn_add_src").value || "").trim();
  var dst  = (document.getElementById("vpn_add_dst").value || "").trim() || "0.0.0.0";
  var ifc  = document.getElementById("vpn_add_iface").value || "OVPN1";
  if (!isValidIpCidr(src)) {
    if (window.STORM_UI) window.STORM_UI.showToast("Введите корректный IPv4 или подсеть (например 192.168.1.50 или 192.168.1.0/24)");
    return;
  }
  if (dst !== "0.0.0.0" && !isValidIpCidr(dst)) {
    if (window.STORM_UI) window.STORM_UI.showToast("Введите корректный IP/CIDR назначения или оставьте поле пустым");
    return;
  }
  vpnRulesList.push({ name: name, src: src, dst: dst, iface: ifc, en: true });
  document.getElementById("vpn_add_name").value = "";
  document.getElementById("vpn_add_src").value = "";
  document.getElementById("vpn_add_dst").value = "";
  renderVpnRules();
  updateDirtyBar();
  if (window.STORM_UI) window.STORM_UI.showToast("Правило добавлено - нажмите Сохранить изменения");
}

function delVpnRule(idx) {
  vpnRulesList.splice(idx, 1);
  renderVpnRules();
  updateDirtyBar();
}

/* DoT Preset Cards */
function renderDotGrid() {
  var g = document.getElementById("dot_preset_grid");
  if (!g) return;
  g.innerHTML = "";
  DOT_PRESETS.forEach(function (p) {
    var d = document.createElement("button");
    d.type = "button";
    d.className = "storm-select-tile" + (curDotPreset === p.id ? " active" : "");
    d.innerHTML = '<div class="storm-tile-title">' + escHtml(p.name) + '</div><div class="storm-tile-sub">' + escHtml(p.sub) + '</div>';
    d.setAttribute("aria-pressed", curDotPreset === p.id ? "true" : "false");
    d.onclick = function () {
      curDotPreset = p.id;
      renderDotGrid();
      updateDirtyBar();
      if (window.STORM_UI) window.STORM_UI.showToast("Выбран шифрованный DNS: " + p.name);
    };
    g.appendChild(d);
  });
}

/* Open NAT Preset Grid */
function renderOpenNatGrid() {
  var g = document.getElementById("opennat_grid");
  if (!g) return;
  g.innerHTML = "";
  OPENNAT_CATALOG.forEach(function (p) {
    var active = openNatList.some(function (x) { return x.id === p.id; });
    var d = document.createElement("button");
    d.type = "button";
    d.className = "storm-select-tile" + (active ? " active" : "");
    d.setAttribute("aria-pressed", active ? "true" : "false");
    d.innerHTML = '<div class="storm-tile-title">' + escHtml(p.name) + '</div><div class="storm-tile-sub">' + escHtml(p.ports) + '</div>';
    d.onclick = function () {
      var ip = (document.getElementById("nat_target_ip").value || "").trim();
      if (!isValidIpv4(ip)) {
        if (window.STORM_UI) window.STORM_UI.showToast("Укажите корректный IPv4 игровой консоли или ПК (например 192.168.1.50)");
        document.getElementById("nat_target_ip").focus();
        return;
      }
      var idx = -1;
      for (var i = 0; i < openNatList.length; i++) {
        if (openNatList[i].id === p.id && openNatList[i].ip === ip) idx = i;
      }
      if (idx >= 0) {
        openNatList.splice(idx, 1);
      } else {
        openNatList.push({ id: p.id, ip: ip });
      }
      renderOpenNatGrid();
      renderOpenNatTable();
      updateDirtyBar();
      if (window.STORM_UI) window.STORM_UI.showToast("Профиль Open NAT (" + ip + ") обновлен: " + p.name);
    };
    g.appendChild(d);
  });
}

function renderOpenNatTable() {
  var tb = document.getElementById("opennat_tbody");
  if (!tb) return;
  if (!openNatList.length) {
    tb.innerHTML = '<tr><td colspan="3" style="text-align:center;color:var(--storm-text-muted);padding:8px;">Нет активных игровых профилей Open NAT</td></tr>';
    return;
  }
  var html = "";
  for (var i = 0; i < openNatList.length; i++) {
    var item = openNatList[i];
    html += '<tr><td class="col-name" data-col="name"><b>' + escHtml(item.id) + '</b></td>' +
            '<td style="font-family:var(--storm-mono);">' + escHtml(item.ip) + '</td>' +
            '<td><button type="button" class="storm-btn-sm danger" onclick="delOpenNat(' + i + ')">Удалить</button></td></tr>';
  }
  tb.innerHTML = html;
}

function delOpenNat(i) {
  openNatList.splice(i, 1);
  renderOpenNatGrid();
  renderOpenNatTable();
  updateDirtyBar();
}

function pad2Zero(n) {
  var v = parseInt(n, 10);
  if (isNaN(v)) return "00";
  return (v < 10 ? "0" : "") + String(v);
}

function normDt(val) {
  var s = String(val || "").trim();
  if (!s || s === "--") return "--";
  if (window.STORM_UI && window.STORM_UI.normalizeDateTimeText) {
    return window.STORM_UI.normalizeDateTimeText(s);
  }
  return s;
}

function ensureSelectOption(sel, val) {
  if (!sel || !val) return;
  for (var i = 0; i < sel.options.length; i++) {
    if (sel.options[i].value === val) return;
  }
  var opt = document.createElement("option");
  opt.value = val;
  opt.textContent = "Дни: " + val;
  sel.appendChild(opt);
}

function isValidMac(mac) {
  var m = String(mac || "").trim().toUpperCase();
  if (!/^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(m)) return false;
  if (m === "00:00:00:00:00:00" || m === "FF:FF:FF:FF:FF:FF") return false;
  return true;
}

function normalizeDomainToken(raw) {
  var d = String(raw || "").trim().toLowerCase();
  d = d.replace(/^\*\./, "").replace(/^\.+/, "").replace(/\.+$/, "");
  if (!d || d.length > 253 || d.indexOf("..") !== -1) return "";
  if (d === "localhost" || d === "localhost.localdomain" || d === "broadcasthost" || d === "router.asus.com" || d === "0.0.0.0") return "";
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(d)) return "";
  return d;
}

function isValidHostOrIp(s) {
  var v = String(s || "").trim();
  if (!v || v.length > 63) return false;
  if (isValidIpv4(v)) return true;
  if (normalizeDomainToken(v)) return true;
  return /^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?$/.test(v);
}

function parseDomainList(raw) {
  var out = [];
  var seen = {};
  var parts = String(raw || "").split(/[\s,;]+/);
  for (var i = 0; i < parts.length; i++) {
    var d = normalizeDomainToken(parts[i]);
    if (d && !seen[d]) {
      seen[d] = 1;
      out.push(d);
    }
  }
  return out;
}

function syncAdblockHidden() {
  if (!document.form) return;
  document.form.storm_adblock_wl.value = abWlList.join(", ");
  document.form.storm_adblock_bl.value = abBlList.join(", ");
}

function renderAdblockChips(kind) {
  var isBl = (kind === "bl");
  var box = document.getElementById(isBl ? "ab_bl_chips" : "ab_wl_chips");
  if (!box) return;
  var list = isBl ? abBlList : abWlList;
  if (!list.length) {
    box.innerHTML = '<span class="storm-chip-empty">' + (isBl ? "Ручных блокировок пока нет" : "Исключений пока нет") + '</span>';
    return;
  }
  var html = "";
  for (var i = 0; i < list.length; i++) {
    var dom = list[i];
    html += '<span class="storm-chip' + (isBl ? " bl" : "") + '">' +
      '<span>' + escHtml(dom) + '</span>' +
      '<button type="button" class="storm-chip-del" aria-label="Удалить ' + escHtml(dom) + '" onclick="removeAdblockDomain(\'' + (isBl ? "bl" : "wl") + '\',' + i + ')">x</button>' +
      '</span>';
  }
  box.innerHTML = html;
}

function addAdblockDomain(kind, dom) {
  var isBl = (kind === "bl");
  var inp = document.getElementById(isBl ? "ab_bl_input" : "ab_wl_input");
  var raw = (typeof dom === "string") ? dom : (inp ? inp.value : "");
  var tokens = String(raw || "").split(/[\s,;]+/).filter(function (x) { return x.length > 0; });
  if (!tokens.length) {
    if (window.STORM_UI) window.STORM_UI.showToast("Введите доменное имя (например example.com)");
    if (inp && typeof dom !== "string") inp.focus();
    return false;
  }
  var target = isBl ? abBlList : abWlList;
  var added = 0, dupes = 0, invalid = 0;
  for (var i = 0; i < tokens.length; i++) {
    var d = normalizeDomainToken(tokens[i]);
    if (!d) {
      invalid++;
      continue;
    }
    if (target.indexOf(d) !== -1) {
      dupes++;
      continue;
    }
    if (target.concat([d]).join(", ").length > 1950) {
      if (window.STORM_UI) window.STORM_UI.showToast("Превышен лимит NVRAM (1950 байт) для списка доменов");
      break;
    }
    target.push(d);
    added++;
  }
  if (added > 0) {
    syncAdblockHidden();
    renderAdblockChips(isBl ? "bl" : "wl");
    updateDirtyBar();
    if (inp && typeof dom !== "string") inp.value = "";
    if (window.STORM_UI) {
      var note = isBl ? "Добавлено в черный список: " + added : "Добавлено в белый список: " + added;
      if (invalid > 0) note += " (отклонено некорректных: " + invalid + ")";
      window.STORM_UI.showToast(note);
    }
    return true;
  }
  if (window.STORM_UI) {
    if (dupes > 0 && invalid === 0) window.STORM_UI.showToast("Домен уже есть в списке");
    else window.STORM_UI.showToast("Некорректный домен. Пример: ya.ru или tracker.example.com");
  }
  return false;
}

function addAdblockFromBtn(btn) {
  if (!btn) return;
  addAdblockDomain(btn.getAttribute("data-kind") || "wl", btn.getAttribute("data-dom") || "");
}

function removeAdblockDomain(kind, idx) {
  var isBl = (kind === "bl");
  var target = isBl ? abBlList : abWlList;
  if (idx < 0 || idx >= target.length) return;
  target.splice(idx, 1);
  syncAdblockHidden();
  renderAdblockChips(isBl ? "bl" : "wl");
  updateDirtyBar();
}

function renderAdblockTopTable(ab) {
  var tb = document.getElementById("adblock_top_tbody");
  if (!tb) return;
  if (!ab || !ab.stats_enabled) {
    tb.innerHTML = '<tr><td colspan="3" style="text-align:center;color:var(--storm-text-muted);padding:8px;">Сбор статистики отключен - включите флажок выше и сохраните настройки</td></tr>';
    return;
  }
  var list = Array.isArray(ab.top_blocked) ? ab.top_blocked : [];
  if (!list.length) {
    tb.innerHTML = '<tr><td colspan="3" style="text-align:center;color:var(--storm-text-muted);padding:8px;">Заблокированных запросов в журнале ОЗУ пока нет</td></tr>';
    return;
  }
  var html = "";
  for (var i = 0; i < list.length; i++) {
    var row = list[i] || {};
    var dom = String(row.domain || "");
    var hits = Number(row.hits || 0);
    if (!dom) continue;
    html += '<tr>' +
      '<td class="col-name" data-col="name" data-label="Домен" style="font-family:var(--storm-mono);word-break:break-all;">' + escHtml(dom) + '</td>' +
      '<td data-label="Блокировок" style="font-family:var(--storm-mono);white-space:nowrap;">' + hits.toLocaleString("ru-RU") + '</td>' +
      '<td data-label="Действие" style="white-space:nowrap;"><button type="button" class="storm-btn-sm" data-kind="wl" data-dom="' + escHtml(dom) + '" onclick="addAdblockFromBtn(this)">В белый список</button></td>' +
      '</tr>';
  }
  tb.innerHTML = html || '<tr><td colspan="3" style="text-align:center;color:var(--storm-text-muted);padding:8px;">Нет данных</td></tr>';
}

/* Saved Wake-on-LAN Hosts (format: Name>MAC<Name2>MAC2, max 20 hosts, max 1950 chars) */
function parseWolHosts(raw) {
  var out = [];
  var seen = {};
  if (!raw) return out;
  var parts = String(raw).split("<");
  for (var i = 0; i < parts.length; i++) {
    if (!parts[i]) continue;
    var f = parts[i].split(">");
    if (f.length >= 2) {
      var nm = String(f[0] || "ПК").replace(/[<>"'\r\n]/g, "").trim() || "ПК";
      var mc = String(f[1] || "").trim().toUpperCase();
      if (isValidMac(mc) && !seen[mc]) {
        seen[mc] = 1;
        out.push({ name: nm.slice(0, 48), mac: mc });
        if (out.length >= 20) break;
      }
    }
  }
  return out;
}

function serializeWolHosts() {
  var items = [];
  for (var i = 0; i < wolHostsList.length; i++) {
    var h = wolHostsList[i];
    var nm = String(h.name || "ПК").replace(/[<>"'\r\n]/g, "").trim().slice(0, 48) || "ПК";
    var mc = String(h.mac || "").trim().toUpperCase();
    if (isValidMac(mc)) items.push(nm + ">" + mc);
  }
  return items.join("<");
}

function renderWolTable() {
  var tb = document.getElementById("wol_tbody");
  if (!tb) return;
  if (!wolHostsList.length) {
    tb.innerHTML = '<tr><td colspan="3" style="text-align:center;color:var(--storm-text-muted);padding:10px;">Сохраненных ПК и NAS пока нет - добавьте устройство выше или нажмите + WoL в таблице сети</td></tr>';
    return;
  }
  var html = "";
  for (var i = 0; i < wolHostsList.length; i++) {
    var h = wolHostsList[i];
    html += '<tr>' +
      '<td class="col-name" data-col="name" data-label="Устройство"><b>' + escHtml(h.name) + '</b></td>' +
      '<td data-label="MAC-адрес" style="font-family:var(--storm-mono);">' + escHtml(h.mac) + '</td>' +
      '<td data-label="Действие" style="white-space:nowrap;">' +
        '<div class="storm-clients-actions">' +
          '<button type="button" class="storm-btn-sm" data-cmd="wol" data-arg="' + escHtml(h.mac) + '" data-msg="Отправлен сигнал Wake-on-LAN на ' + escHtml(h.name) + '" onclick="sendStormBtnCmd(this)">Разбудить</button>' +
          '<button type="button" class="storm-btn-sm danger" onclick="delWolHost(' + i + ')">Удалить</button>' +
        '</div>' +
      '</td></tr>';
  }
  tb.innerHTML = html;
}

function addWolHost(nameOverride, macOverride) {
  var nEl = document.getElementById("wol_add_name");
  var mEl = document.getElementById("wol_add_mac");
  var name = String(typeof nameOverride === "string" ? nameOverride : (nEl ? nEl.value : "")).replace(/[<>"'\r\n]/g, "").trim().slice(0, 48) || "ПК";
  var mac  = String(typeof macOverride === "string" ? macOverride : (mEl ? mEl.value : "")).trim().toUpperCase();
  if (!isValidMac(mac)) {
    if (window.STORM_UI) window.STORM_UI.showToast("Введите корректный MAC-адрес (например AA:BB:CC:DD:EE:FF)");
    if (mEl && typeof macOverride !== "string") mEl.focus();
    return false;
  }
  for (var i = 0; i < wolHostsList.length; i++) {
    if (wolHostsList[i].mac.toUpperCase() === mac) {
      if (window.STORM_UI) window.STORM_UI.showToast("Это устройство уже сохранено в списке Wake-on-LAN");
      return false;
    }
  }
  if (wolHostsList.length >= 20) {
    if (window.STORM_UI) window.STORM_UI.showToast("Достигнут лимит: максимум 20 устройств Wake-on-LAN");
    return false;
  }
  var nextList = wolHostsList.concat([{ name: name, mac: mac }]);
  var testStr = nextList.map(function (h) { return h.name + ">" + h.mac; }).join("<");
  if (testStr.length > 1950) {
    if (window.STORM_UI) window.STORM_UI.showToast("Превышен лимит NVRAM (1950 байт) для списка Wake-on-LAN");
    return false;
  }
  wolHostsList.push({ name: name, mac: mac });
  if (document.form) document.form.storm_wol_hosts.value = serializeWolHosts();
  if (nEl && typeof nameOverride !== "string") nEl.value = "";
  if (mEl && typeof macOverride !== "string") mEl.value = "";
  renderWolTable();
  updateDirtyBar();
  if (window.STORM_UI) window.STORM_UI.showToast("Устройство добавлено в Wake-on-LAN: " + name + " - нажмите Сохранить изменения");
  return true;
}

function addWolHostFromClient(name, mac) {
  return addWolHost(String(name || "ПК"), String(mac || ""));
}

function addWolFromBtn(btn) {
  if (!btn) return;
  addWolHostFromClient(btn.getAttribute("data-name") || "ПК", btn.getAttribute("data-mac") || "");
}

function delWolHost(idx) {
  if (idx < 0 || idx >= wolHostsList.length) return;
  wolHostsList.splice(idx, 1);
  if (document.form) document.form.storm_wol_hosts.value = serializeWolHosts();
  renderWolTable();
  updateDirtyBar();
}

function sendStormBtnPause(btn, mac) {
  if (!btn || !mac) return;
  var wrap = btn.parentNode;
  var sel = wrap ? wrap.querySelector(".storm-pause-sel") : null;
  var dur = sel ? sel.value : "15m";
  var labels = { "15m": "15 минут", "60m": "1 час", "morning": "до 08:00", "perm": "навсегда" };
  var lbl = labels[dur] || dur;
  sendStormCmd("client_pause", String(mac) + "|" + dur, "Устройство поставлено на паузу (" + lbl + ")");
}

/* STORM Profile JSON Export / Import (strict non-secret allowlist) */
function setProfileStatus(cls, msg) {
  var box = document.getElementById("profile_io_status");
  if (!box) return;
  box.className = "storm-profile-status" + (cls ? (" " + cls) : "");
  box.textContent = msg;
}

function collectStormProfileSettings() {
  var f = document.form;
  var g = function (id, fb) {
    var el = document.getElementById(id);
    if (!el) return fb || "";
    return el.type === "checkbox" ? (el.checked ? "1" : "0") : String(el.value || "");
  };
  var map = {
    storm_oc_profile:      curOcProfile || "1200",
    storm_thermal_guard:   g("f_guard", "1"),
    storm_thermal_warn:    g("f_warn", "82"),
    storm_thermal_crit:    g("f_crit", "88"),
    storm_thermal_emerg:   g("f_emerg", "93"),
    storm_net_tune:        g("f_nettune", "1"),
    storm_dw_guard:        g("f_dwguard", "1"),
    storm_dw_flush:        g("f_dwflush", "1"),
    storm_dw_probes:       g("f_probes", "1.1.1.1, 8.8.8.8, 77.88.8.8").trim().replace(/[\s,;]+/g, ", "),
    storm_ui_theme:        document.documentElement.getAttribute("data-storm-theme") || (f ? f.storm_ui_theme.value : "midnight") || "midnight",
    storm_ui_accent:       document.documentElement.getAttribute("data-storm-accent") || (f ? f.storm_ui_accent.value : "violet") || "violet",
    storm_ui_anim:         (document.documentElement.getAttribute("data-storm-anim") || curUiAnim || "full") || "full",
    storm_vpndir_en:       g("f_vpndir_en", "0"),
    storm_vpndir_ks:       g("f_vpndir_ks", "1"),
    storm_vpndir_rules:    serializeVpnRules(),
    storm_adblock_en:      g("f_adblock_en", "0"),
    storm_adblock_profile: g("f_adblock_prof", "balanced") || "balanced",
    storm_adblock_wl:      abWlList.join(", "),
    storm_adblock_bl:      abBlList.join(", "),
    storm_adblock_stats:   g("f_adblock_stats", "0"),
    storm_dot_preset:      curDotPreset || "off",
    storm_vpn_wd_en:       g("f_vpn_wd_en", "0"),
    storm_vpn_wd_host:     g("f_vpn_wd_host", "1.1.1.1").trim() || "1.1.1.1",
    storm_vpn_wd_max:      g("f_vpn_wd_max", "3").trim() || "3",
    storm_game_en:         g("f_game_en", "0"),
    storm_game_fqcodel:    g("f_game_fq", "0"),
    storm_game_up_mbps:    g("f_game_up", "0").trim() || "0",
    storm_game_devices:    g("f_game_devs", "").trim().replace(/[\s,;]+/g, ", "),
    storm_opennat_rules:   serializeOpenNat(),
    storm_led_sched:       g("f_led_sched", "0"),
    storm_led_off_hr:      g("f_led_off", "23").trim() || "23",
    storm_led_on_hr:       g("f_led_on", "7").trim() || "7",
    storm_iot_en:          g("f_iot_en", "0"),
    storm_iot_ssid:        g("f_iot_ssid", "STORM_IoT_2.4G").trim() || "STORM_IoT_2.4G",
    storm_iot_bw:          g("f_iot_bw", "20").trim() || "20",
    storm_wifi_region:     g("f_wifi_region", "all") || "all",
    storm_wifi_force40:    g("f_wifi_force40", "0"),
    storm_tg_en:           g("f_tg_en", "0"),
    storm_tg_chat:         g("f_tg_chat", "").trim(),
    storm_tg_ev_boot:      g("f_tg_ev_boot", "1"),
    storm_tg_ev_wan:       g("f_tg_ev_wan", "1"),
    storm_tg_ev_mac:       g("f_tg_ev_mac", "0"),
    storm_tg_ev_temp:      g("f_tg_ev_temp", "1"),
    storm_tg_ev_vpn:       g("f_tg_ev_vpn", "1"),
    storm_wol_hosts:       serializeWolHosts(),
    storm_reboot_en:       g("f_reboot_en", "0"),
    storm_reboot_days:     g("f_reboot_days", "0") || "0",
    storm_reboot_hour:     g("f_reboot_hour", "4").trim() || "4",
    storm_reboot_min:      g("f_reboot_min", "30").trim() || "30",
    storm_reboot_idle:     g("f_reboot_idle", "150").trim() || "150"
  };
  var out = {};
  for (var i = 0; i < STORM_PROFILE_KEYS.length; i++) {
    var k = STORM_PROFILE_KEYS[i];
    out[k] = Object.prototype.hasOwnProperty.call(map, k) ? String(map[k]) : "";
  }
  return out;
}

function buildStormProfileObject() {
  var now = new Date();
  var exportedAt = (window.STORM_UI && window.STORM_UI.formatDateTime)
    ? window.STORM_UI.formatDateTime(now)
    : (pad2Zero(now.getDate()) + "." + pad2Zero(now.getMonth() + 1) + "." + now.getFullYear() + " " + pad2Zero(now.getHours()) + ":" + pad2Zero(now.getMinutes()));
  return {
    format: "storm-rt87u-profile/1",
    ecosystem_profile: {
      theme: document.documentElement.getAttribute("data-storm-theme") || "midnight",
      accent: document.documentElement.getAttribute("data-storm-accent") || "violet",
      font: document.documentElement.getAttribute("data-storm-font") || "Century Gothic",
      design_system: "STORM PRISM"
    },
    firmware: "1.0.39",
    exported_at: exportedAt,
    settings: collectStormProfileSettings()
  };
}

function exportStormProfile() {
  try {
    var obj = buildStormProfileObject();
    var json = JSON.stringify(obj, null, 2);
    var now = new Date();
    var datePart = (window.STORM_UI && window.STORM_UI.formatDate)
      ? window.STORM_UI.formatDate(now)
      : (pad2Zero(now.getDate()) + "." + pad2Zero(now.getMonth() + 1) + "." + now.getFullYear());
    var fname = "storm-rt87u-profile-" + datePart + ".json";
    var blob = new Blob([json], { type: "application/json;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = fname;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      if (a.parentNode) a.parentNode.removeChild(a);
      URL.revokeObjectURL(url);
    }, 200);
    setProfileStatus("ok", "Профиль экспортирован: " + fname + " (" + STORM_PROFILE_KEYS.length + " параметров, без секретных ключей | " + obj.exported_at + ").");
    if (window.STORM_UI) window.STORM_UI.showToast("Профиль STORM сохранен: " + fname);
    return obj;
  } catch (e) {
    setProfileStatus("err", "Ошибка экспорта профиля: " + (e && e.message ? e.message : "неизвестный сбой"));
    return null;
  }
}

function applyImportedProfileObject(obj) {
  /* Also accept canonical STORM ecosystem_profile.json (theme/accent/font) */
  if (obj && typeof obj === "object" && !obj.format && (obj.theme || obj.accent || obj.font)) {
    var ecoT = (window.STORM_UI && window.STORM_UI.normalizeThemeId) ? window.STORM_UI.normalizeThemeId(obj.theme) : "midnight";
    var ecoA = (window.STORM_UI && window.STORM_UI.normalizeAccentId) ? window.STORM_UI.normalizeAccentId(obj.accent) : "violet";
    var ecoF = (window.STORM_UI && window.STORM_UI.normalizeFontName) ? window.STORM_UI.normalizeFontName(obj.font) : "Century Gothic";
    if (window.STORM_UI) window.STORM_UI.applyTheme(ecoT, ecoA, null, ecoF);
    var fFontEl = null;
    if (fFontEl) fFontEl.value = ecoF;
    renderAppearanceSummary();
    setProfileStatus("ok", "Применен единый профиль оформления ecosystem_profile.json (" + ecoT.toUpperCase() + " / " + ecoA + " / " + ecoF + ").");
    return { ok: true, applied: 3 };
  }
  if (!obj || typeof obj !== "object" || obj.format !== "storm-rt87u-profile/1" || !obj.settings || typeof obj.settings !== "object" || Array.isArray(obj.settings)) {
    var badMsg = "Неверный формат файла: ожидается JSON формата storm-rt87u-profile/1 или ecosystem_profile.json.";
    setProfileStatus("err", badMsg);
    return { ok: false, error: badMsg };
  }
  var allow = {};
  for (var ai = 0; ai < STORM_PROFILE_KEYS.length; ai++) allow[STORM_PROFILE_KEYS[ai]] = 1;
  var src = obj.settings;
  var applied = 0;
  var ignoredKeys = [];
  var setChk = function (id, val) {
    var el = document.getElementById(id);
    if (el) el.checked = (String(val) === "1" || val === true);
  };
  var setVal = function (id, val) {
    var el = document.getElementById(id);
    if (el) el.value = String(val);
  };
  var nextTheme = null, nextAccent = null, nextAnim = null;

  var keys = Object.keys(src);
  for (var ki = 0; ki < keys.length; ki++) {
    var k = keys[ki];
    if (!allow[k]) {
      ignoredKeys.push(k);
      continue;
    }
    var v = src[k];
    if (v === null || typeof v === "undefined" || (typeof v === "object")) {
      ignoredKeys.push(k);
      continue;
    }
    var s = String(v);
    switch (k) {
      case "storm_oc_profile":
        if (s === "1000" || s === "1200" || s === "1400") { selectOcProfile(s, true); applied++; } else ignoredKeys.push(k);
        break;
      case "storm_thermal_guard": setChk("f_guard", s); applied++; break;
      case "storm_thermal_warn":  setVal("f_warn", s); applied++; break;
      case "storm_thermal_crit":  setVal("f_crit", s); applied++; break;
      case "storm_thermal_emerg": setVal("f_emerg", s); applied++; break;
      case "storm_net_tune":      setChk("f_nettune", s); applied++; break;
      case "storm_dw_guard":      setChk("f_dwguard", s); applied++; break;
      case "storm_dw_flush":      setChk("f_dwflush", s); applied++; break;
      case "storm_dw_probes":     setVal("f_probes", s.trim().replace(/[\s,;]+/g, ", ")); applied++; break;
      case "storm_ui_theme":
        if (["day","night","midnight","dream","elements","gothic","energy","blade","electro","fantasy","cyberpunk_2077","warhammer_40k","city","dark","elemental","cyberpunk","warhammer","storm"].indexOf(s.toLowerCase()) !== -1) {
          nextTheme = (window.STORM_UI && window.STORM_UI.normalizeThemeId) ? window.STORM_UI.normalizeThemeId(s) : s.toLowerCase(); applied++;
        } else ignoredKeys.push(k);
        break;
      case "storm_ui_accent":
        if (["violet","cyan","blue","indigo","teal","emerald","lime","amber","orange","crimson","rose","pink","platinum","yellow","gold","magenta","silver"].indexOf(s.toLowerCase()) !== -1) {
          nextAccent = (window.STORM_UI && window.STORM_UI.normalizeAccentId) ? window.STORM_UI.normalizeAccentId(s) : s.toLowerCase();
          applied++;
        } else ignoredKeys.push(k);
        break;
      case "storm_ui_anim":
        if (s === "full" || s === "minimal") { nextAnim = s;  applied++; } else ignoredKeys.push(k);
        break;
      case "storm_vpndir_en":     setChk("f_vpndir_en", s); applied++; break;
      case "storm_vpndir_ks":     setChk("f_vpndir_ks", s); applied++; break;
      case "storm_vpndir_rules":
        vpnRulesList = parseVpnRules(s);
        renderVpnRules();
        if (document.form) document.form.storm_vpndir_rules.value = serializeVpnRules();
        applied++;
        break;
      case "storm_adblock_en":    setChk("f_adblock_en", s); applied++; break;
      case "storm_adblock_profile":
        if (s === "lite" || s === "balanced" || s === "strict") { setVal("f_adblock_prof", s); applied++; } else ignoredKeys.push(k);
        break;
      case "storm_adblock_wl":
        abWlList = parseDomainList(s);
        renderAdblockChips("wl");
        syncAdblockHidden();
        applied++;
        break;
      case "storm_adblock_bl":
        abBlList = parseDomainList(s);
        renderAdblockChips("bl");
        syncAdblockHidden();
        applied++;
        break;
      case "storm_adblock_stats": setChk("f_adblock_stats", s); applied++; break;
      case "storm_dot_preset":
        if (DOT_PRESETS.some(function (p) { return p.id === s; })) {
          curDotPreset = s;
          renderDotGrid();
          applied++;
        } else ignoredKeys.push(k);
        break;
      case "storm_vpn_wd_en":     setChk("f_vpn_wd_en", s); applied++; break;
      case "storm_vpn_wd_host":
        if (isValidHostOrIp(s)) { setVal("f_vpn_wd_host", s.trim()); applied++; } else ignoredKeys.push(k);
        break;
      case "storm_vpn_wd_max":
        if (/^[0-9]+$/.test(s.trim()) && parseInt(s, 10) >= 2 && parseInt(s, 10) <= 10) {
          setVal("f_vpn_wd_max", String(parseInt(s, 10))); applied++;
        } else ignoredKeys.push(k);
        break;
      case "storm_game_en":       setChk("f_game_en", s); applied++; break;
      case "storm_game_fqcodel":  setChk("f_game_fq", s); applied++; break;
      case "storm_game_up_mbps":  setVal("f_game_up", s); applied++; break;
      case "storm_game_devices":  setVal("f_game_devs", s.trim().replace(/[\s,;]+/g, ", ")); applied++; break;
      case "storm_opennat_rules":
        openNatList = parseOpenNat(s);
        renderOpenNatGrid();
        renderOpenNatTable();
        if (document.form) document.form.storm_opennat_rules.value = serializeOpenNat();
        applied++;
        break;
      case "storm_led_sched":     setChk("f_led_sched", s); applied++; break;
      case "storm_led_off_hr":    setVal("f_led_off", s); applied++; break;
      case "storm_led_on_hr":     setVal("f_led_on", s); applied++; break;
      case "storm_iot_en":        setChk("f_iot_en", s); applied++; break;
      case "storm_iot_ssid":      setVal("f_iot_ssid", s.trim().slice(0, 32)); applied++; break;
      case "storm_iot_bw":        setVal("f_iot_bw", s); applied++; break;
      case "storm_wifi_region":
        if (["all", "us", "eu", "ru", "stock"].indexOf(s) !== -1) {
          setVal("f_wifi_region", s);
          updateWifiRegionBadge(s);
          applied++;
        } else ignoredKeys.push(k);
        break;
      case "storm_wifi_force40":  setChk("f_wifi_force40", s); applied++; break;
      case "storm_tg_en":         setChk("f_tg_en", s); applied++; break;
      case "storm_tg_chat":
        if (s === "" || /^-?[0-9]{5,20}$/.test(s.trim())) { setVal("f_tg_chat", s.trim()); applied++; } else ignoredKeys.push(k);
        break;
      case "storm_tg_ev_boot":    setChk("f_tg_ev_boot", s); applied++; break;
      case "storm_tg_ev_wan":     setChk("f_tg_ev_wan", s); applied++; break;
      case "storm_tg_ev_mac":     setChk("f_tg_ev_mac", s); applied++; break;
      case "storm_tg_ev_temp":    setChk("f_tg_ev_temp", s); applied++; break;
      case "storm_tg_ev_vpn":     setChk("f_tg_ev_vpn", s); applied++; break;
      case "storm_wol_hosts":
        wolHostsList = parseWolHosts(s);
        renderWolTable();
        if (document.form) document.form.storm_wol_hosts.value = serializeWolHosts();
        applied++;
        break;
      case "storm_reboot_en":     setChk("f_reboot_en", s); applied++; break;
      case "storm_reboot_days":
        if (/^(\*|[0-6](,[0-6])*)$/.test(s.trim())) {
          var rbSel = document.getElementById("f_reboot_days");
          ensureSelectOption(rbSel, s.trim());
          setVal("f_reboot_days", s.trim());
          applied++;
        } else ignoredKeys.push(k);
        break;
      case "storm_reboot_hour":
        if (/^[0-9]+$/.test(s.trim()) && parseInt(s, 10) >= 0 && parseInt(s, 10) <= 23) {
          setVal("f_reboot_hour", String(parseInt(s, 10))); applied++;
        } else ignoredKeys.push(k);
        break;
      case "storm_reboot_min":
        if (/^[0-9]+$/.test(s.trim()) && parseInt(s, 10) >= 0 && parseInt(s, 10) <= 59) {
          setVal("f_reboot_min", String(parseInt(s, 10))); applied++;
        } else ignoredKeys.push(k);
        break;
      case "storm_reboot_idle":
        if (/^[0-9]+$/.test(s.trim()) && parseInt(s, 10) >= 0 && parseInt(s, 10) <= 50000) {
          setVal("f_reboot_idle", String(parseInt(s, 10))); applied++;
        } else ignoredKeys.push(k);
        break;
      default:
        ignoredKeys.push(k);
    }
  }
  if ((nextTheme || nextAccent || nextAnim) && window.STORM_UI) {
    window.STORM_UI.applyTheme(nextTheme, nextAccent, nextAnim);
    renderAppearanceSummary();
  }
  updateDirtyBar();
  var srcVer = obj.firmware ? String(obj.firmware) : "--";
  var srcTs = obj.exported_at ? normDt(obj.exported_at) : "--";
  var msg = "Импорт применен к форме: " + applied + " параметров (прошивка " + srcVer + ", дата " + srcTs + ").";
  if (ignoredKeys.length) {
    msg += " Пропущено секретных/неизвестных ключей: " + ignoredKeys.length + " (" + ignoredKeys.slice(0, 6).join(", ") + (ignoredKeys.length > 6 ? ", ..." : "") + ").";
  }
  msg += " Нажмите Сохранить изменения для записи в NVRAM.";
  setProfileStatus(ignoredKeys.length ? "warn" : "ok", msg);
  if (window.STORM_UI) window.STORM_UI.showToast("Профиль загружен (" + applied + " параметров) - нажмите Сохранить изменения");
  return { ok: true, applied: applied, ignored: ignoredKeys.length, ignoredKeys: ignoredKeys };
}

function importStormProfile(input) {
  if (!input || !input.files || !input.files.length) return;
  var file = input.files[0];
  if (file.size > 65536) {
    setProfileStatus("err", "Файл слишком большой (максимум 64 КБ для профиля STORM Center).");
    input.value = "";
    return;
  }
  var reader = new FileReader();
  reader.onload = function (ev) {
    try {
      var parsed = JSON.parse(String(ev.target.result || ""));
      applyImportedProfileObject(parsed);
    } catch (e) {
      setProfileStatus("err", "Не удалось разобрать JSON-файл: " + (e && e.message ? e.message : "ошибка синтаксиса"));
    }
    input.value = "";
  };
  reader.onerror = function () {
    setProfileStatus("err", "Ошибка чтения выбранного файла.");
    input.value = "";
  };
  reader.readAsText(file, "utf-8");
}

window.STORM_PROFILE_IO = {
  keys: STORM_PROFILE_KEYS,
  exportProfile: exportStormProfile,
  buildProfileObject: buildStormProfileObject,
  applyProfile: applyImportedProfileObject
};

function updateDashboard(data) {
  var t  = data.telemetry || {};
  var dw = data.dualwan || {};
  var ab = data.adblock || {};
  var sp = data.speedtest || {};
  var vd = data.vpndir || {};
  var gm = data.game || {};
  var cl = data.clients || [];
  var dg = data.diag || {};
  var il = data.iot_led || {};
  var wd = data.vpn_wd || {};
  var al = data.alerts || {};
  var op = data.ops || {};

  var warn = t.warn_temp || 82;
  var crit = t.crit_temp || 88;

  setGauge("g_cpu", t.cpu_temp, 105, warn, crit);
  setGauge("g_w24", t.wifi24_temp, 105, t.w24_warn || 90, t.w24_crit || 96);
  var w5t = (t.wifi5_temp > 0) ? t.wifi5_temp : (data.qtn_temp > 0 ? data.qtn_temp : 0);
  setGauge("g_w5",  w5t, 110, t.qtn_warn || (warn + 8), t.qtn_crit || (crit + 8));

  document.getElementById("pk_cpu").textContent = "Пик: " + (t.peak_cpu || 0) + "°C";
  document.getElementById("pk_w24").textContent = "Пик: " + (t.peak_24 || 0) + "°C";
  document.getElementById("pk_w5").textContent  = "Пик: " + (t.peak_5 || 0) + "°C";

  var stBadge = document.getElementById("guard_state_badge");
  var st = t.guard_state || "NORMAL";
  var stMap = {
    "NORMAL":    { text: "ЗАЩИТА: НОРМА", cls: "ok" },
    "MONITOR":   { text: "ЗАЩИТА: МОНИТОРИНГ", cls: "info" },
    "COOLING":   { text: "ЗАЩИТА: ОХЛАЖДЕНИЕ", cls: "warn" },
    "THROTTLE":  { text: "ЗАЩИТА: СНИЖЕНИЕ", cls: "crit" },
    "EMERGENCY": { text: "ЗАЩИТА: АВАРИЙНЫЙ СБРОС", cls: "crit" }
  };
  var stInfo = stMap[st] || { text: "ЗАЩИТА: " + st, cls: "info" };
  stBadge.textContent = stInfo.text + " (" + (t.tx_scale || 100) + "%)";
  stBadge.className = "storm-badge " + stInfo.cls;

  function setTxt(id, val, cls) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = val;
    if (cls !== undefined) el.className = cls;
  }
  var clkStr = String(t.clkfreq || curClkFreq).replace(",", " / ");
  setTxt("kv_clk", clkStr + " МГц");
  var actMhz = t.actual_mhz || t.est_mhz || 0;
  setTxt("kv_bogo", actMhz ? ("~" + actMhz + " МГц" + (t.oc_pending_reboot ? " (требуется перезагрузка)" : "")) : "--");
  setTxt("kv_bmips", t.bogomips ? (String(t.bogomips) + " единиц") : "--");
  setTxt("kv_load", t.cpu_load !== undefined ? (t.cpu_load + "%") : "--");
  if (window.StormMonolith && window.StormMonolith.updateLevelMeter) window.StormMonolith.updateLevelMeter(document.getElementById("kv_cpu_load_meter"), t.cpu_load || 0);

  var memT = Math.round((t.mem_total_kb || 262144) / 1024);
  var memU = Math.round((t.mem_used_kb || 0) / 1024);
  setTxt("kv_ram", memU + " / " + memT + " МБ");
  var nvUsed = Number(t.nvram_used_bytes || op.nvram_used_bytes || 0);
  var nvFree = Number(t.nvram_free_bytes || op.nvram_free_bytes || 0);
  if (nvUsed > 0 || nvFree > 0) {
    var nvTot = nvUsed + nvFree;
    var nvCls = (nvFree > 0 && nvFree < 6144) ? "storm-kv-v storm-c-err" : "storm-kv-v";
    setTxt("kv_nvram", (nvUsed / 1024).toFixed(1) + " / " + (nvTot / 1024).toFixed(0) + " КБ (свободно " + (nvFree / 1024).toFixed(1) + " КБ)", nvCls);
  }
  setTxt("kv_ctf", (t.ctf_disable === "1") ? "Отключено" : (t.ctf_fa_mode === "2" ? "Активно (CTF + FA)" : "Активно (CTF)"));

  var rbBox = document.getElementById("rollback_alert");
  if (t.rollback_reason && t.rollback_reason.length > 2) {
    rbBox.style.display = "block";
    rbBox.textContent = "Автооткат STORM: " + t.rollback_reason;
  } else {
    rbBox.style.display = "none";
  }

  renderHistoryChart(data.history || []);

  /* Dual WAN */
  var w0 = dw.wan0 || {}, w1 = dw.wan1 || {};
  var modeRu = String(dw.wans_mode || "lb").toLowerCase() === "lb" ? "БАЛАНС" : "РЕЗЕРВ";
  document.getElementById("dw_mode_badge").textContent =
    dw.dualwan_enabled ? ("ДВОЙНОЙ WAN: " + modeRu + (modeRu === "БАЛАНС" ? (" (" + (dw.lb_ratio || "3:1") + ")") : "")) : "ОДИН КАНАЛ";
  document.getElementById("dw_mode_badge").className = "storm-badge " + (dw.dualwan_enabled ? "ok" : "");
  var w0Type = (w0.type === "usb") ? "Модем 4G" : "Порт WAN";
  var w1Type = (w1.type === "usb") ? "Модем 4G" : (w1.type === "lan" ? "Порт LAN" : "Канал 2");
  document.getElementById("w0_meta").textContent = w0Type + " (" + (w0.ifname || "-") + ") " + (w0.ip || "0.0.0.0");
  document.getElementById("w0_stat").textContent = w0.online ? ("В СЕТИ | " + w0.rtt_ms + " мс | " + w0.loss_pct + "%") : "НЕТ СВЯЗИ";
  document.getElementById("w0_stat").className = "storm-kv-v " + (w0.online ? "storm-c-ok" : "storm-c-err");
  document.getElementById("w0_spd").textContent  = fmtSpeed(w0.rx_kbps) + " / " + fmtSpeed(w0.tx_kbps);
  document.getElementById("w1_meta").textContent = w1Type + " (" + (w1.ifname || "-") + ") " + (w1.ip || "0.0.0.0");
  document.getElementById("w1_stat").textContent = dw.dualwan_enabled ? (w1.online ? ("В СЕТИ | " + w1.rtt_ms + " мс | " + w1.loss_pct + "%") : "НЕТ СВЯЗИ") : "Отключен";
  document.getElementById("w1_stat").className = "storm-kv-v " + (w1.online ? "storm-c-ok" : "storm-c-muted");
  document.getElementById("w1_spd").textContent  = fmtSpeed(w1.rx_kbps) + " / " + fmtSpeed(w1.tx_kbps);

  /* Unified OpenVPN Tunnels & Watchdog status strip (deduplicated single source of truth) */
  var wdByIface = {};
  if (Array.isArray(wd.tunnels)) {
    for (var wi = 0; wi < wd.tunnels.length; wi++) {
      var wti = wd.tunnels[wi] || {};
      var wKey = String(wti.iface || ("tun1" + (wti.unit || ""))).toUpperCase();
      wdByIface[wKey] = wti;
      if (wti.unit) wdByIface["OVPN" + wti.unit] = wti;
    }
  }
  var wdStatMap = {
    "ok":         { txt: "Watchdog: норма", cls: "ok" },
    "warn":       { txt: "Watchdog: ошибки", cls: "warn" },
    "degraded":   { txt: "Watchdog: пауза", cls: "warn" },
    "restarting": { txt: "Watchdog: перезапуск", cls: "crit" }
  };
  var tunBox = document.getElementById("vpndir_tunnels");
  if (tunBox && vd) {
    if (vd.tunnels && vd.tunnels.length) {
      var thtml = "";
      for (var ti = 0; ti < vd.tunnels.length; ti++) {
        var tu = vd.tunnels[ti];
        var wt = wdByIface[String(tu.iface || "").toUpperCase()] || wdByIface["OVPN" + (ti + 1)];
        var cls = tu.up ? "ok" : "off";
        var extra = "";
        if (wt && wd.enabled) {
          var ws = wdStatMap[wt.status] || { txt: String(wt.status || ""), cls: cls };
          if (ws.cls === "warn" || ws.cls === "crit") cls = ws.cls;
          extra = " | " + ws.txt + (Number(wt.fails || 0) > 0 ? (" (" + Number(wt.fails) + ")") : "");
        }
        thtml += '<span class="storm-pill-status ' + cls + '" style="margin-right:5px;margin-bottom:4px;">' +
                 escHtml(tu.iface) + (tu.up ? (" | " + escHtml(tu.ip)) : " | Отключен") + escHtml(extra) + '</span>';
      }
      tunBox.innerHTML = thtml;
    } else {
      tunBox.innerHTML = '<span style="font-size:11px;color:var(--storm-text-muted);">Нет активных клиентов OpenVPN</span>';
    }
  }
  var vdBadge = document.getElementById("vpndir_badge");
  if (vdBadge) {
    vdBadge.textContent = vd.enabled ? ("АКТИВЕН | ПРАВИЛ: " + (vd.active_rules || 0)) : "ОТКЛЮЧЕН";
    vdBadge.className = "storm-badge " + (vd.enabled ? "ok" : "");
  }
  var wdBadge = document.getElementById("vpn_wd_badge");
  if (wdBadge) {
    wdBadge.textContent = wd.enabled ? "АКТИВЕН" : "ОТКЛЮЧЕН";
    wdBadge.className = "storm-badge " + (wd.enabled ? "ok" : "");
  }
  var wdMeta = document.getElementById("vpn_wd_meta");
  if (wdMeta) {
    var wdLastChk = normDt(wd.last_check);
    var wdLastRec = normDt(wd.last_recovery);
    var wdRecCnt = Number(wd.recoveries || 0);
    wdMeta.textContent = "Последняя проверка: " + wdLastChk + " | Восстановлений: " + wdRecCnt +
      (wdLastRec !== "--" ? (" (" + wdLastRec + ")") : "");
  }

  /* AdBlock live status */
  var abBadge = document.getElementById("adblock_badge");
  if (abBadge) {
    if (ab.updating) {
      abBadge.textContent = "ОБНОВЛЕНИЕ БАЗЫ...";
      abBadge.className = "storm-badge warn";
    } else if (ab.enabled) {
      abBadge.textContent = "АКТИВЕН | " + Number(ab.domains || 0).toLocaleString("ru-RU") + " ДОМЕНОВ";
      abBadge.className = "storm-badge ok";
    } else {
      abBadge.textContent = "ОТКЛЮЧЕН";
      abBadge.className = "storm-badge";
    }
  }
  var abMeta = document.getElementById("adblock_meta");
  if (abMeta) {
    var normAbTs = ab.last_update ? normDt(ab.last_update) : "--";
    var abWlN = (typeof ab.wl_count !== "undefined") ? Number(ab.wl_count) : abWlList.length;
    var abBlN = (typeof ab.bl_count !== "undefined") ? Number(ab.bl_count) : abBlList.length;
    var abHitsTxt = ab.stats_enabled ? (" | Заблокировано запросов: " + Number(ab.blocked_hits || 0).toLocaleString("ru-RU")) : "";
    abMeta.textContent = "Заблокировано доменов: " + Number(ab.domains || 0).toLocaleString("ru-RU") +
      " | Исключений: " + abWlN + " | Ручных: " + abBlN + abHitsTxt +
      " | Обновлено: " + normAbTs +
      " | Шифрованный DNS: " + (ab.dot_active ? "Активен" : "Отключен");
  }
  renderAdblockTopTable(ab);

  /* Speedtest live metrics */
  if (sp && typeof sp.download_mbps !== "undefined") {
    document.getElementById("sp_dl").textContent  = Number(sp.download_mbps || 0).toFixed(1) + " Мбит/с";
    document.getElementById("sp_ul").textContent  = Number(sp.upload_mbps || 0).toFixed(1) + " Мбит/с";
    document.getElementById("sp_png").textContent = Number(sp.ping_ms || 0).toFixed(1) + " мс";
    document.getElementById("sp_jit").textContent = Number(sp.jitter_ms || 0).toFixed(1) + " мс";
    var spBadge = document.getElementById("speed_badge");
    var spTsRaw = sp.ts || sp.last_ts || sp.timestamp || "";
    var spTsNorm = (spTsRaw && spTsRaw !== "--")
      ? ((window.STORM_UI && window.STORM_UI.normalizeDateTimeText) ? window.STORM_UI.normalizeDateTimeText(spTsRaw) : spTsRaw)
      : "";
    var spMsg = sp.message
      ? ((window.STORM_UI && window.STORM_UI.normalizeDateTimeText) ? window.STORM_UI.normalizeDateTimeText(sp.message) : sp.message)
      : "ГОТОВ";
    spBadge.textContent = sp.running ? "ИДЕТ ЗАМЕР..." : (spMsg + (spTsNorm && spMsg.indexOf(spTsNorm) === -1 ? " | " + spTsNorm : ""));
    spBadge.className = "storm-badge " + (sp.running ? "warn" : "ok");
    renderSpeedChart(sp.history || []);
  }

  /* Game Boost live badge */
  var gmBadge = document.getElementById("game_badge");
  if (gmBadge && gm) {
    gmBadge.textContent = gm.fq_codel ? ("ANTI-BUFFERBLOAT: " + (gm.qdisc || "fq_codel")) : (gm.enabled ? "ПРИОРИТЕТ DSCP АКТИВЕН" : "ШТАТНЫЙ РЕЖИМ");
    gmBadge.className = "storm-badge " + ((gm.fq_codel || gm.enabled) ? "ok" : "");
  }

  /* Stealth LED & IoT live badges */
  var ledBadge = document.getElementById("led_badge");
  if (ledBadge && il) {
    ledBadge.textContent = il.led_off ? "ДИОДЫ ВЫКЛЮЧЕНЫ (ТИХИЙ РЕЖИМ)" : "ДИОДЫ ВКЛЮЧЕНЫ";
    ledBadge.className = "storm-badge " + (il.led_off ? "warn" : "ok");
  }
  var iotBadge = document.getElementById("iot_badge");
  if (iotBadge && il) {
    iotBadge.textContent = il.iot_active ? ("АКТИВНА | " + (il.iot_ssid || "IoT")) : "ОТКЛЮЧЕНА";
    iotBadge.className = "storm-badge " + (il.iot_active ? "ok" : "");
  }

  /* Live Client Control Table */
  var clBody = document.getElementById("clients_tbody");
  if (clBody && Array.isArray(cl)) {
    if (!cl.length) {
      clBody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--storm-text-muted);padding:10px;">Нажмите Обновить список для сканирования сети</td></tr>';
    } else {
      var chtml = "";
      for (var ci = 0; ci < cl.length; ci++) {
        var c = cl[ci];
        var stCls = "off", stLbl = "Ожидание", ctrlHtml = "";
        if (c.paused) {
          var pUntil = normDt(c.pause_until);
          stCls = "warn";
          stLbl = "Пауза до " + pUntil;
          ctrlHtml = '<button type="button" class="storm-btn-sm" data-cmd="client_unpause" data-arg="' + escHtml(c.mac) + '" data-msg="Пауза снята для ' + escHtml(c.name) + '" onclick="sendStormBtnCmd(this)">Снять паузу</button>';
        } else if (c.blocked) {
          stCls = "crit";
          stLbl = "Заблокирован";
          ctrlHtml = '<button type="button" class="storm-btn-sm" data-cmd="client_unpause" data-arg="' + escHtml(c.mac) + '" data-msg="Доступ восстановлен для ' + escHtml(c.name) + '" onclick="sendStormBtnCmd(this)">Разблокировать</button>';
        } else {
          stCls = c.online ? "ok" : "off";
          stLbl = c.online ? "В сети" : "Ожидание";
          ctrlHtml =
            '<select class="storm-pause-sel" aria-label="Длительность паузы для ' + escHtml(c.name) + '">' +
              '<option value="15m">15 минут</option>' +
              '<option value="60m">1 час</option>' +
              '<option value="morning">До 08:00</option>' +
              '<option value="perm">Навсегда</option>' +
            '</select>' +
            '<button type="button" class="storm-btn-sm danger" onclick="sendStormBtnPause(this, \'' + escHtml(String(c.mac || "").replace(/[^0-9A-Fa-f:]/g, "")) + '\')">Пауза</button>';
        }
        chtml += '<tr>' +
          '<td class="col-name" data-col="name" data-label="Устройство"><b>' + escHtml(c.name) + '</b><div style="font-size:10px;color:var(--storm-text-muted);font-family:var(--storm-mono);">' + escHtml(c.mac) + '</div></td>' +
          '<td data-label="IP-адрес" style="font-family:var(--storm-mono);">' + escHtml(c.ip) + '</td>' +
          '<td data-label="Диапазон"><span class="storm-pill-status off">' + escHtml(c.band || "LAN") + '</span></td>' +
          '<td data-label="Статус"><span class="storm-pill-status ' + stCls + '">' + escHtml(stLbl) + '</span></td>' +
          '<td data-label="Управление" style="white-space:nowrap;">' +
            '<div class="storm-clients-actions">' +
              '<button type="button" class="storm-btn-sm" data-cmd="wol" data-arg="' + escHtml(c.mac) + '" data-msg="Отправлен сигнал Wake-on-LAN на ' + escHtml(c.name) + '" onclick="sendStormBtnCmd(this)">Разбудить</button>' +
              '<button type="button" class="storm-btn-sm" data-name="' + escHtml(c.name) + '" data-mac="' + escHtml(c.mac) + '" onclick="addWolFromBtn(this)">+ WoL</button>' +
              ctrlHtml +
            '</div>' +
          '</td></tr>';
      }
      clBody.innerHTML = chtml;
    }
  }

  /* Saved Wake-on-LAN last signal badge */
  var wolBadge = document.getElementById("wol_last_badge");
  if (wolBadge) {
    var wolTs = normDt(op.last_wol_ts);
    wolBadge.textContent = (wolTs !== "--") ? ("ПОСЛЕДНИЙ СИГНАЛ: " + wolTs) : "СИГНАЛОВ НЕ БЫЛО";
    wolBadge.className = "storm-badge " + ((wolTs !== "--") ? "ok" : "");
  }

  /* Telegram Alerts live status */
  var tgBadge = document.getElementById("tg_badge");
  if (tgBadge) {
    tgBadge.textContent = al.enabled ? "АКТИВНЫ" : "ОТКЛЮЧЕНЫ";
    tgBadge.className = "storm-badge " + (al.enabled ? "ok" : "");
  }
  var tgMeta = document.getElementById("tg_meta");
  if (tgMeta) {
    var evMap = {
      "boot": "Запуск", "rollback": "Автооткат", "reboot": "Перезагрузка",
      "wan": "Dual WAN", "thermal": "Термозащита", "vpn": "VPN Watchdog",
      "new_mac": "Новое устройство", "test": "Тест"
    };
    var alEv = al.last_event ? (evMap[al.last_event] || String(al.last_event)) : "--";
    var alTs = normDt(al.last_ts);
    var alTok = al.token_set ? "Задан" : "Не задан";
    var alStat = al.last_ts ? (al.last_ok ? "Доставлено" : "Ошибка") : "Ожидание";
    var alMsg = al.last_msg ? (" | " + normDt(al.last_msg)) : "";
    var alQ = (al.queued && al.queued > 0) ? (" | В очереди: " + al.queued) : "";
    tgMeta.textContent = "Токен: " + alTok + " | Последнее событие: " + alEv + " (" + alTs + ") | Статус: " + alStat + alQ + alMsg;
  }
  curTgTokenSet = !!al.token_set;
  var tgInp = document.getElementById("f_tg_token");
  if (tgInp && !tgInp.value) {
    tgInp.placeholder = curTgTokenSet ? "Задан в NVRAM (оставьте пустым, чтобы не менять)" : "Токен бота (123456:ABC...)";
  }
  if (typeof il.iot_key_set === "boolean") {
    curIotKeySet = il.iot_key_set;
  }
  var iotKeyInp = document.getElementById("f_iot_key");
  if (iotKeyInp && !iotKeyInp.value) {
    iotKeyInp.placeholder = curIotKeySet ? "Задан в NVRAM (оставьте пустым, чтобы не менять)" : "Минимум 8 символов";
  }
  var rmaDl = document.getElementById("rma_bundle_dl");
  if (rmaDl) {
    rmaDl.style.display = op.rma_bundle_ready ? "inline-flex" : "none";
  }

  /* Smart Nightly Reboot live status */
  var rbBadge = document.getElementById("reboot_badge");
  if (rbBadge) {
    rbBadge.textContent = op.reboot_enabled ? ("АКТИВНА | " + String(op.reboot_time || "04:30")) : "ОТКЛЮЧЕНА";
    rbBadge.className = "storm-badge " + (op.reboot_enabled ? "ok" : "");
  }
  var rbMeta = document.getElementById("reboot_meta");
  if (rbMeta) {
    var rbChk = normDt(op.last_reboot_check);
    var rbStat = op.last_reboot_status ? normDt(op.last_reboot_status) : "Ожидание";
    rbMeta.textContent = "Последняя проверка: " + rbChk + " | Статус: " + rbStat;
  }

  /* Diagnostics live panel */
  if (dg && dg.host) {
    document.getElementById("dg_ping").textContent = (dg.ping_avg ? (dg.ping_avg + " мс") : "--");
    document.getElementById("dg_loss").textContent = (typeof dg.loss_pct !== "undefined" ? (dg.loss_pct + "%") : "--");
    document.getElementById("dg_mtu").textContent  = (dg.mtu ? (dg.mtu + " байт") : "--");
    document.getElementById("dg_wan").innerHTML = "DNS: " + (dg.dns_ok ? "ОК" : "СБОЙ") + "<br>WAN 1: " + (dg.wan0_ok ? "ОК" : "-") + " | WAN 2: " + (dg.wan1_ok ? "ОК" : "-");
    var dgLog = dg.log ? ((window.STORM_UI && window.STORM_UI.normalizeDateTimeText) ? window.STORM_UI.normalizeDateTimeText(dg.log) : dg.log) : "Ожидание запуска диагностики...";
    document.getElementById("dg_console").textContent = dgLog;
    var dgTsRaw = dg.ts || dg.timestamp || "";
    var dgTsNorm = (dgTsRaw && dgTsRaw !== "--")
      ? ((window.STORM_UI && window.STORM_UI.normalizeDateTimeText) ? window.STORM_UI.normalizeDateTimeText(dgTsRaw) : dgTsRaw)
      : "";
    var dgBadge = document.getElementById("diag_badge");
    dgBadge.textContent = dg.running ? "ПРОВЕРКА..." : ("ЦЕЛЬ: " + dg.host + (dgTsNorm ? " | " + dgTsNorm : ""));
    dgBadge.className = "storm-badge " + (dg.running ? "warn" : "ok");
  }
}

function syncDualWanPresetActive() {
  var cfg = document.form ? (document.form.wans_dualwan.value || "wan none") : "wan none";
  var mode = document.form ? (document.form.wans_mode.value || "fo") : "fo";
  var ratio = document.form ? (document.form.wans_lb_ratio.value || "3:1") : "3:1";
  var parts = cfg.trim().split(/\s+/);
  var sec = parts.length > 1 ? parts[1] : "none";
  var btns = document.querySelectorAll(".storm-preset-btn[data-dw-type]");
  for (var i = 0; i < btns.length; i++) {
    var bType = btns[i].getAttribute("data-dw-type");
    var bMode = btns[i].getAttribute("data-dw-mode");
    var bRatio = btns[i].getAttribute("data-dw-ratio");
    var match = false;
    if (bType === "none") {
      match = (sec === "none");
    } else if (bMode === "fb") {
      match = (sec === bType && mode !== "lb");
    } else {
      match = (sec === bType && mode === bMode && ratio === bRatio);
    }
    btns[i].classList.toggle("active", match);
    btns[i].setAttribute("aria-pressed", match ? "true" : "false");
  }
}

function applyDualWanPreset(mode, ratio, secondType) {
  if (secondType === "none" || mode === "none") {
    document.form.wans_dualwan.value  = "wan none";
    document.form.wans_mode.value     = "fo";
    document.form.wans_lb_ratio.value = "3:1";
    document.form.wan1_enable.value   = "0";
    document.getElementById("dw_preset_note").textContent =
      "Пресет подготовлен: Один WAN (Dual WAN отключен) - нажмите Сохранить изменения (потребуется перезагрузка).";
    syncDualWanPresetActive();
    updateDirtyBar();
    if (window.STORM_UI) window.STORM_UI.showToast("Выбран режим одного WAN (Dual WAN отключен)");
    return;
  }
  document.form.wans_dualwan.value  = "wan " + secondType;
  document.form.wans_mode.value     = mode;
  document.form.wans_lb_ratio.value = ratio;
  document.form.wan1_enable.value   = "1";
  var mTxt = (mode === "lb") ? ("Балансировка (" + ratio + ")") : "Резервирование";
  var sTxt = (secondType === "usb") ? "USB 4G модем" : "второй провайдер";
  document.getElementById("dw_preset_note").textContent =
    "Пресет подготовлен: Основной WAN + " + sTxt + " | Режим: " + mTxt + " - нажмите Сохранить изменения.";
  syncDualWanPresetActive();
  updateDirtyBar();
  if (window.STORM_UI) window.STORM_UI.showToast("Выбран режим Двойного WAN: " + mTxt);
}

function openStormThemeDrawer() {
  if (window.STORM_UI && typeof window.STORM_UI.openThemeDrawer === "function") {
    window.STORM_UI.openThemeDrawer();
    var c = document.getElementById("storm-drawer-close");
    if (c) c.focus();
  } else {
    var btn = document.getElementById("sp-theme-btn");
    if (btn) btn.click();
  }
}

function applyStormCenterI18n() {
  var isEn = (String(curPrefLang || "").toUpperCase() === "EN");
  document.documentElement.setAttribute("lang", isEn ? "en" : "ru");
  if (!isEn) return;
  var enMap = {
    "tab_overview": "Overview & Overclock",
    "tab_vpn_adblock": "VPN & AdBlock",
    "tab_game_speed": "Gaming & Speedtest",
    "tab_iot_led": "Network, IoT & LED",
    "tab_diagnostics": "Diagnostics & System"
  };
  Object.keys(enMap).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.textContent = enMap[id];
  });
  var h1 = document.querySelector(".storm-page-h1");
  if (h1) h1.textContent = "STORM Control Center";
  var titleDict = {
    "Живая телеметрия температур (3 датчика)": "Live Temperature Telemetry (3 Sensors)",
    "Состояние оборудования": "Hardware Status",
    "Разгон процессора и термозащита STORM": "CPU Overclock & STORM Thermal Guard",
    "Сетевая оптимизация и Dual WAN Guard": "Network Optimization & Dual WAN Guard",
    "Wi-Fi Unlocker (Каналы 2.4 и 5 ГГц)": "Wi-Fi Unlocker (2.4 & 5 GHz Channels)",
    "Оформление STORM PRISM": "STORM PRISM Appearance",
    "Маршрутизация VPN и защита от утечек (VPN Director / Kill Switch)": "VPN Routing & Leak Protection (VPN Director / Kill Switch)",
    "VPN Watchdog (Автовосстановление OpenVPN)": "VPN Watchdog (OpenVPN Auto-Recovery)",
    "Блокировщик рекламы и DNS-over-TLS (STORM AdBlock)": "Ad Blocker & DNS-over-TLS (STORM AdBlock)",
    "Встроенный Speedtest (прямой замер каналов WAN1 и WAN2)": "Built-in Speedtest (Direct WAN1 & WAN2 Benchmark)",
    "Игровой ускоритель и снижение задержек (DSCP + fq_codel)": "Game Boost & Low-Latency QoS (DSCP + fq_codel)",
    "Мастер открытого NAT для игровых консолей и ПК (Open NAT)": "Open NAT Wizard for Consoles & PC",
    "Мастер изолированной IoT-сети (Guest Pro)": "Isolated IoT Network Wizard (Guest Pro)",
    "Ночной режим светодиодов (Stealth LED)": "Night LED Schedule (Stealth LED)",
    "Устройства сети - Wake-on-LAN, пауза и мгновенная блокировка": "Network Devices - Wake-on-LAN, Pause & Instant Block",
    "Wake-on-LAN - Сохранённые офлайн-устройства": "Wake-on-LAN - Saved Offline Devices",
    "Диагностика сети нового поколения (Ping / Потери / MTU / Dual WAN)": "Next-Gen Network Diagnostics (Ping / Loss / MTU / Dual WAN)",
    "Telegram-уведомления (STORM Alerts)": "Telegram Notifications (STORM Alerts)",
    "Умная ночная перезагрузка": "Smart Scheduled Reboot",
    "Быстрые разделы маршрутизатора": "Router Quick Sections",
    "О прошивке STORM ASUS RT-87U": "About STORM ASUS RT-87U Firmware"
  };
  var titles = document.querySelectorAll(".storm-card-title");
  for (var i = 0; i < titles.length; i++) {
    var k = (titles[i].textContent || "").trim();
    if (titleDict[k]) titles[i].textContent = titleDict[k];
  }
  var dirtyLbl = document.querySelector("#storm_dirty_bar .storm-dirty-title");
  if (dirtyLbl) dirtyLbl.textContent = "Unsaved changes pending";
  var saveBtn = document.getElementById("btn_storm_apply_all");
  if (saveBtn) saveBtn.textContent = "Apply All Settings";
}

function renderAppearanceSummary() {
  var html = document.documentElement;
  var tId = html.getAttribute("data-storm-theme") || curUiTheme || "midnight";
  var aId = html.getAttribute("data-storm-accent") || curUiAccent || "violet";
  var sId = html.getAttribute("data-storm-struct") || "s1";
  var vId = html.getAttribute("data-storm-view") || "flagship";
  var fNm = html.getAttribute("data-storm-font") || "Century Gothic";
  var tLbl = tId, aLbl = aId, aHex = "#8b5cf6";
  if (window.STORM_UI) {
    (window.STORM_UI.themes || []).forEach(function (t) { if (t.id === tId) tLbl = t.label; });
    (window.STORM_UI.accents || []).forEach(function (a) { if (a.id === aId) { aLbl = a.label || a.id; aHex = a.hex || aHex; } });
  }
  var el = document.getElementById("studio_cur_summary");
  if (el) {
    el.innerHTML =
      'Тема: <b>' + escHtml(tLbl) + '</b> | Акцент: <span class="storm-accent-swatch" style="display:inline-block;width:10px;height:10px;border-radius:3px;vertical-align:middle;margin-right:3px;background:' + escHtml(aHex) + ';"></span><b>' + escHtml(aLbl) + '</b>' +
      ' | Структура: <b>' + escHtml(sId.toUpperCase()) + '</b> | Вид: <b>' + escHtml(vId) + '</b> | Шрифт: <b>' + escHtml(fNm) + '</b>';
  }
  if (document.form) {
    document.form.storm_ui_theme.value = tId;
    document.form.storm_ui_accent.value = aId;
  }
}

function syncStormQuickGrid() {
  var g = document.getElementById("storm_quick_grid");
  if (g && window.StormUniformIconGrid && window.StormUniformIconGrid.sync) {
    window.StormUniformIconGrid.sync(g, { maxLines: 3 });
  }
}

function observeThemeSummary() {
  var qg = document.getElementById("storm_quick_grid");
  if (qg && window.StormUniformIconGrid && window.StormUniformIconGrid.observe) {
    window.__stormIconGridRo = window.StormUniformIconGrid.observe(qg, { maxLines: 3 });
  }
  if (typeof MutationObserver === "undefined") return;
  try {
    var mo = new MutationObserver(function () {
      renderAppearanceSummary();
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-storm-theme", "data-storm-accent", "data-storm-anim", "data-storm-struct", "data-storm-iconpack", "data-storm-view", "data-storm-font"]
    });
  } catch (e) { stormCenterNoteErr('c7', e); }
}

function buildDirtySnapshot() {
  var f = document.form;
  var g = function (id) {
    var el = document.getElementById(id);
    if (!el) return "";
    return el.type === "checkbox" ? (el.checked ? "1" : "0") : String(el.value || "");
  };
  return JSON.stringify({
    oc: curOcProfile,
    guard: g("f_guard"), warn: g("f_warn"), crit: g("f_crit"), emerg: g("f_emerg"),
    nettune: g("f_nettune"), dwguard: g("f_dwguard"), dwflush: g("f_dwflush"), probes: g("f_probes").trim(),
    wans: f ? f.wans_dualwan.value : "", wmode: f ? f.wans_mode.value : "", lbr: f ? f.wans_lb_ratio.value : "",
    wreg: g("f_wifi_region"), wf40: g("f_wifi_force40"),
    anim: (document.documentElement.getAttribute("data-storm-anim") || curUiAnim || "full"),
    vpnen: g("f_vpndir_en"), vpnks: g("f_vpndir_ks"), vpnr: serializeVpnRules(),
    vpnwden: g("f_vpn_wd_en"), vpnwdh: g("f_vpn_wd_host").trim(), vpnwdm: g("f_vpn_wd_max").trim(),
    aben: g("f_adblock_en"), abp: g("f_adblock_prof"), abwl: abWlList.join(", "), abbl: abBlList.join(", "), abstat: g("f_adblock_stats"), dot: curDotPreset,
    gmen: g("f_game_en"), gmfq: g("f_game_fq"), gmup: g("f_game_up"), gmdv: g("f_game_devs").trim(), nat: serializeOpenNat(),
    led: g("f_led_sched"), loff: g("f_led_off"), lon: g("f_led_on"),
    ioten: g("f_iot_en"), iots: g("f_iot_ssid"), iotk: g("f_iot_key"), iotb: g("f_iot_bw"),
    wol: serializeWolHosts(),
    tgen: g("f_tg_en"), tgtok: g("f_tg_token").trim(), tgchat: g("f_tg_chat").trim(),
    tgb: g("f_tg_ev_boot"), tgw: g("f_tg_ev_wan"), tgm: g("f_tg_ev_mac"), tgt: g("f_tg_ev_temp"), tgv: g("f_tg_ev_vpn"),
    rben: g("f_reboot_en"), rbd: g("f_reboot_days"), rbh: g("f_reboot_hour").trim(), rbm: g("f_reboot_min").trim(), rbi: g("f_reboot_idle").trim()
  });
}

function hasNonIotDirtyChanges() {
  var f = document.form;
  var g = function (id) {
    var el = document.getElementById(id);
    if (!el) return "";
    return el.type === "checkbox" ? (el.checked ? "1" : "0") : String(el.value || "");
  };
  var norm = function (s) { return String(s || "").trim().replace(/[\s,;]+/g, ", "); };
  if (curOcProfile !== (String(curClkFreq || "1200,800").split(",")[0] || "1200")) return true;
  if (g("f_guard") !== (curGuardEn !== "0" ? "1" : "0")) return true;
  if (g("f_warn") !== String(curWarnT) || g("f_crit") !== String(curCritT) || g("f_emerg") !== String(curEmergT)) return true;
  if (g("f_nettune") !== (curNetTune !== "0" ? "1" : "0")) return true;
  if (g("f_dwguard") !== (curDwGuard !== "0" ? "1" : "0")) return true;
  if (g("f_dwflush") !== (curDwFlush !== "0" ? "1" : "0")) return true;
  if (norm(g("f_probes")) !== norm(curDwProbes)) return true;
  if (f && (f.wans_dualwan.value !== curWansCfg || f.wans_mode.value !== curWansMode || f.wans_lb_ratio.value !== curLbRatio)) return true;
  if (g("f_wifi_region") !== (curWifiRegion || "all") || g("f_wifi_force40") !== (curWifiForce40 === "1" ? "1" : "0")) return true;
  if (g("f_vpndir_en") !== (curVpnDirEn === "1" ? "1" : "0") || g("f_vpndir_ks") !== (curVpnDirKs !== "0" ? "1" : "0")) return true;
  if (serializeVpnRules() !== curVpnDirRules) return true;
  if (g("f_vpn_wd_en") !== (curVpnWdEn === "1" ? "1" : "0") || g("f_vpn_wd_host").trim() !== String(curVpnWdHost || "1.1.1.1") || g("f_vpn_wd_max").trim() !== String(curVpnWdMax || "3")) return true;
  if (g("f_adblock_en") !== (curAdblockEn === "1" ? "1" : "0") || g("f_adblock_prof") !== (curAdblockProf || "balanced")) return true;
  if (abWlList.join(", ") !== parseDomainList(curAdblockWl).join(", ") || abBlList.join(", ") !== parseDomainList(curAdblockBl).join(", ")) return true;
  if (g("f_adblock_stats") !== (curAdblockStats === "1" ? "1" : "0") || curDotPreset !== (curDotPresetSaved || "off")) return true;
  if (g("f_game_en") !== (curGameEn === "1" ? "1" : "0") || g("f_game_fq") !== (curGameFq === "1" ? "1" : "0")) return true;
  if (g("f_game_up") !== String(curGameUp || "0") || norm(g("f_game_devs")) !== norm(curGameDevs) || serializeOpenNat() !== curOpenNat) return true;
  if (g("f_led_sched") !== (curLedSched === "1" ? "1" : "0") || g("f_led_off") !== String(curLedOffHr || "23") || g("f_led_on") !== String(curLedOnHr || "7")) return true;
  if (serializeWolHosts() !== serializeWolHostsFromRaw(curWolHosts)) return true;
  if (g("f_tg_en") !== (curTgEn === "1" ? "1" : "0") || g("f_tg_token").trim() !== String(curTgToken || "") || g("f_tg_chat").trim() !== String(curTgChat || "")) return true;
  if (g("f_tg_ev_boot") !== (curTgEvBoot !== "0" ? "1" : "0") || g("f_tg_ev_wan") !== (curTgEvWan !== "0" ? "1" : "0") || g("f_tg_ev_mac") !== (curTgEvMac === "1" ? "1" : "0") || g("f_tg_ev_temp") !== (curTgEvTemp !== "0" ? "1" : "0") || g("f_tg_ev_vpn") !== (curTgEvVpn !== "0" ? "1" : "0")) return true;
  if (g("f_reboot_en") !== (curRebootEn === "1" ? "1" : "0") || g("f_reboot_days") !== String(curRebootDays || "0") || g("f_reboot_hour").trim() !== String(curRebootHour !== "" ? curRebootHour : "4") || g("f_reboot_min").trim() !== String(curRebootMin !== "" ? curRebootMin : "30") || g("f_reboot_idle").trim() !== String(curRebootIdle !== "" ? curRebootIdle : "150")) return true;
  return false;
}

function serializeWolHostsFromRaw(raw) {
  var list = parseWolHosts(raw);
  return list.map(function (h) { return h.name + ">" + h.mac; }).join("<");
}

function getChangeImpact() {
  var f = document.form;
  var targetClk = curOcProfile + ",800";
  var reasons = [];
  if (targetClk !== curClkFreq) reasons.push("частота процессора");
  var wr = (document.getElementById("f_wifi_region") || {}).value || "all";
  if (wr !== ORIG_WIFI_REGION) reasons.push("регион Wi-Fi");
  var fq = (document.getElementById("f_game_fq") || {}).checked ? "1" : "0";
  if (fq !== curGameFq) reasons.push("fq_codel/CTF");
  if (f && (f.wans_dualwan.value !== ORIG_WANS_DUALWAN || f.wans_mode.value !== ORIG_WANS_MODE)) reasons.push("порты Dual WAN");
  if (reasons.length) {
    return { reboot: true, text: "Потребуется перезагрузка (" + reasons.join(", ") + ")", cls: "warn" };
  }
  return { reboot: false, text: "Применится без перезагрузки", cls: "ok" };
}

function updateDirtyBar() {
  if (!stormInitSnap) return;
  stormIsDirty = (buildDirtySnapshot() !== stormInitSnap);
  var bar = document.getElementById("storm_dirty_bar");
  if (!bar) return;
  bar.hidden = !stormIsDirty;
  bar.classList.toggle("visible", stormIsDirty);
  if (stormIsDirty) {
    var badge = document.getElementById("storm_dirty_badge");
    if (badge) {
      var imp = getChangeImpact();
      badge.textContent = imp.text;
      badge.className = "storm-badge " + imp.cls;
    }
  }
}

function discardStormChanges() {
  var f = document.form;
  if (f) {
    f.wans_dualwan.value  = curWansCfg;
    f.wans_mode.value     = curWansMode;
    f.wans_lb_ratio.value = curLbRatio;
    f.wan1_enable.value   = curWan1Enable;
  }
  curOcProfile = String(curClkFreq || "1200,800").split(",")[0] || "1200";
  selectOcProfile(curOcProfile, true);
  document.getElementById("f_guard").checked      = (curGuardEn !== "0");
  document.getElementById("f_warn").value         = curWarnT;
  document.getElementById("f_crit").value         = curCritT;
  document.getElementById("f_emerg").value        = curEmergT;
  document.getElementById("f_nettune").checked    = (curNetTune !== "0");
  document.getElementById("f_dwguard").checked    = (curDwGuard !== "0");
  document.getElementById("f_dwflush").checked    = (curDwFlush !== "0");
  document.getElementById("f_probes").value       = curDwProbes.trim().replace(/[\s,;]+/g, ", ");
  document.getElementById("f_wifi_region").value  = curWifiRegion || "all";
  document.getElementById("f_wifi_force40").checked = (curWifiForce40 === "1");
  updateWifiRegionBadge(curWifiRegion || "all");
  document.getElementById("f_vpn_wd_en").checked    = (curVpnWdEn === "1");
  document.getElementById("f_vpn_wd_host").value    = curVpnWdHost || "1.1.1.1";
  document.getElementById("f_vpn_wd_max").value     = curVpnWdMax || "3";
  document.getElementById("f_vpndir_en").checked    = (curVpnDirEn === "1");
  document.getElementById("f_vpndir_ks").checked    = (curVpnDirKs !== "0");
  vpnRulesList = parseVpnRules(curVpnDirRules);
  renderVpnRules();
  document.getElementById("f_adblock_en").checked    = (curAdblockEn === "1");
  document.getElementById("f_adblock_prof").value    = curAdblockProf || "balanced";
  document.getElementById("f_adblock_stats").checked = (curAdblockStats === "1");
  abWlList = parseDomainList(curAdblockWl);
  abBlList = parseDomainList(curAdblockBl);
  renderAdblockChips("wl");
  renderAdblockChips("bl");
  syncAdblockHidden();
  curDotPreset = curDotPresetSaved;
  renderDotGrid();
  document.getElementById("f_game_en").checked    = (curGameEn === "1");
  document.getElementById("f_game_fq").checked    = (curGameFq === "1");
  document.getElementById("f_game_up").value      = curGameUp || "0";
  document.getElementById("f_game_devs").value    = curGameDevs;
  openNatList = parseOpenNat(curOpenNat);
  renderOpenNatGrid();
  renderOpenNatTable();
  document.getElementById("f_led_sched").checked  = (curLedSched === "1");
  document.getElementById("f_led_off").value      = curLedOffHr || "23";
  document.getElementById("f_led_on").value       = curLedOnHr || "7";
  document.getElementById("f_iot_en").checked     = (curIotEn === "1");
  document.getElementById("f_iot_ssid").value     = curIotSsid || "STORM_IoT_2.4G";
  document.getElementById("f_iot_key").value      = curIotKey;
  document.getElementById("f_iot_bw").value       = curIotBw || "20";
  wolHostsList = parseWolHosts(curWolHosts);
  renderWolTable();
  if (document.form) document.form.storm_wol_hosts.value = serializeWolHosts();
  document.getElementById("f_tg_en").checked      = (curTgEn === "1");
  document.getElementById("f_tg_token").value     = curTgToken;
  document.getElementById("f_tg_chat").value      = curTgChat;
  document.getElementById("f_tg_ev_boot").checked = (curTgEvBoot !== "0");
  document.getElementById("f_tg_ev_wan").checked  = (curTgEvWan !== "0");
  document.getElementById("f_tg_ev_mac").checked  = (curTgEvMac === "1");
  document.getElementById("f_tg_ev_temp").checked = (curTgEvTemp !== "0");
  document.getElementById("f_tg_ev_vpn").checked  = (curTgEvVpn !== "0");
  document.getElementById("f_reboot_en").checked  = (curRebootEn === "1");
  var rbSelD = document.getElementById("f_reboot_days");
  ensureSelectOption(rbSelD, curRebootDays || "0");
  rbSelD.value = curRebootDays || "0";
  document.getElementById("f_reboot_hour").value  = curRebootHour !== "" ? curRebootHour : "4";
  document.getElementById("f_reboot_min").value   = curRebootMin !== "" ? curRebootMin : "30";
  document.getElementById("f_reboot_idle").value  = curRebootIdle !== "" ? curRebootIdle : "150";
  var dwNote = document.getElementById("dw_preset_note");
  if (dwNote) dwNote.textContent = "";
  var restoreAnim = (JSON.parse(stormInitSnap || "{}")).anim || curUiAnim || "full";
  /* unified anim in appearance drawer */
  if (window.STORM_UI) window.STORM_UI.applyTheme(null, null, restoreAnim);
  syncDualWanPresetActive();
  updateDirtyBar();
  if (window.STORM_UI) window.STORM_UI.showToast("Несохраненные изменения отменены");
}

function initDirtyTracking() {
  stormInitSnap = buildDirtySnapshot();
  var skipIds = { vpn_add_name: 1, vpn_add_src: 1, vpn_add_dst: 1, vpn_add_iface: 1, nat_target_ip: 1, sp_target: 1, dg_host: 1, ab_wl_input: 1, ab_bl_input: 1, wol_add_name: 1, wol_add_mac: 1, f_profile_import: 1 };
  var panes = document.querySelectorAll(".storm-tab-pane");
  for (var p = 0; p < panes.length; p++) {
    panes[p].addEventListener("input", function (ev) {
      if (ev.target && skipIds[ev.target.id]) return;
      updateDirtyBar();
    });
    panes[p].addEventListener("change", function (ev) {
      if (ev.target && skipIds[ev.target.id]) return;
      updateDirtyBar();
    });
  }
  window.addEventListener("beforeunload", function (ev) {
    if (stormIsDirty && !stormSubmitting) {
      var msg = "Есть несохраненные изменения в Центре управления STORM.";
      ev.preventDefault();
      ev.returnValue = msg;
      return msg;
    }
  });
}

function initTooltipA11y() {
  function closeTips(except) {
    var open = document.querySelectorAll(".storm-tip-btn.open");
    for (var i = 0; i < open.length; i++) {
      if (open[i] !== except) {
        open[i].classList.remove("open");
        open[i].setAttribute("aria-expanded", "false");
      }
    }
  }
  document.addEventListener("click", function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest(".storm-tip-btn") : null;
    if (btn) {
      ev.preventDefault();
      ev.stopPropagation();
      var next = !btn.classList.contains("open");
      closeTips(btn);
      btn.classList.toggle("open", next);
      btn.setAttribute("aria-expanded", next ? "true" : "false");
      return;
    }
    closeTips(null);
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      closeTips(null);
      return;
    }
    if ((ev.key === "Enter" || ev.key === " ") && ev.target && ev.target.classList && ev.target.classList.contains("storm-tip-btn")) {
      ev.preventDefault();
      ev.target.click();
    }
  });
}

function initTabKeyboardNav() {
  var bar = document.querySelector(".storm-tabs-bar[role='tablist']");
  if (!bar) return;
  bar.addEventListener("keydown", function (ev) {
    var tabs = Array.prototype.slice.call(bar.querySelectorAll('[role="tab"]'));
    var idx = tabs.indexOf(document.activeElement);
    if (idx < 0) return;
    var next = -1;
    if (ev.key === "ArrowRight") next = (idx + 1) % tabs.length;
    else if (ev.key === "ArrowLeft") next = (idx - 1 + tabs.length) % tabs.length;
    else if (ev.key === "Home") next = 0;
    else if (ev.key === "End") next = tabs.length - 1;
    if (next >= 0) {
      ev.preventDefault();
      var id = tabs[next].getAttribute("data-tab");
      switchStormTab(id);
      tabs[next].focus();
    }
  });
}

function saveIotWifiOnly() {
  var f = document.form;
  var ssid = (document.getElementById("f_iot_ssid").value || "STORM_IoT_2.4G").trim();
  var key  = document.getElementById("f_iot_key").value || "";
  var en   = document.getElementById("f_iot_en").checked ? "1" : "0";
  var bw   = document.getElementById("f_iot_bw").value || "20";
  if (ssid.length < 1 || ssid.length > 32) {
    stormUiAlert("Имя сети IoT (SSID) должно содержать от 1 до 32 символов.");
    switchStormTab("iot_led");
    document.getElementById("f_iot_ssid").focus();
    return;
  }
  if (key.length > 63 || (key.length > 0 && key.length < 8)) {
    stormUiAlert("Пароль сети IoT должен содержать от 8 до 63 символов (WPA2-AES).");
    switchStormTab("iot_led");
    document.getElementById("f_iot_key").focus();
    return;
  }
  if (en === "1" && key.length < 8 && !curIotKeySet) {
    stormUiAlert("Для включения гостевой сети IoT введите пароль длиной от 8 до 63 символов (WPA2-AES).");
    switchStormTab("iot_led");
    document.getElementById("f_iot_key").focus();
    return;
  }
  function finalizeIotApply() {
  /* Preserve saved NVRAM values for all non-IoT fields */
  f.storm_oc_profile.value      = String(curClkFreq || "1200,800").split(",")[0] || "1200";
  f.storm_thermal_guard.value   = curGuardEn;
  f.storm_thermal_warn.value    = curWarnT;
  f.storm_thermal_crit.value    = curCritT;
  f.storm_thermal_emerg.value   = curEmergT;
  f.storm_net_tune.value        = curNetTune;
  f.storm_dw_guard.value        = curDwGuard;
  f.storm_dw_flush.value        = curDwFlush;
  f.storm_dw_probes.value       = curDwProbes;
  f.wans_dualwan.value          = curWansCfg;
  f.wans_mode.value             = curWansMode;
  f.wans_lb_ratio.value         = curLbRatio;
  f.wan1_enable.value           = curWan1Enable;
  f.storm_ui_theme.value        = document.documentElement.getAttribute("data-storm-theme") || curUiTheme || "midnight";
  f.storm_ui_accent.value       = document.documentElement.getAttribute("data-storm-accent") || curUiAccent || "violet";
  f.storm_ui_anim.value         = (document.documentElement.getAttribute("data-storm-anim") || curUiAnim || "full");
  f.storm_vpndir_en.value       = curVpnDirEn;
  f.storm_vpndir_ks.value       = curVpnDirKs;
  f.storm_vpndir_rules.value    = curVpnDirRules;
  f.storm_adblock_en.value      = curAdblockEn;
  f.storm_adblock_profile.value = curAdblockProf;
  f.storm_adblock_wl.value      = curAdblockWl;
  f.storm_dot_preset.value      = curDotPresetSaved;
  f.storm_game_en.value         = curGameEn;
  f.storm_game_fqcodel.value    = curGameFq;
  f.storm_game_up_mbps.value    = curGameUp;
  f.storm_game_devices.value    = curGameDevs;
  f.storm_opennat_rules.value   = curOpenNat;
  f.storm_led_sched.value       = curLedSched;
  f.storm_led_off_hr.value      = curLedOffHr;
  f.storm_led_on_hr.value       = curLedOnHr;
  f.storm_wifi_region.value     = curWifiRegion;
  f.storm_wifi_force40.value    = curWifiForce40;
  f.storm_adblock_bl.value      = curAdblockBl;
  f.storm_adblock_stats.value   = curAdblockStats;
  f.storm_vpn_wd_en.value       = curVpnWdEn;
  f.storm_vpn_wd_host.value     = curVpnWdHost;
  f.storm_vpn_wd_max.value      = curVpnWdMax;
  f.storm_tg_en.value           = curTgEn;
  f.storm_tg_token.value        = '';
  f.storm_tg_token.disabled     = true;
  f.storm_tg_chat.value         = curTgChat;
  f.storm_tg_ev_boot.value      = curTgEvBoot;
  f.storm_tg_ev_wan.value       = curTgEvWan;
  f.storm_tg_ev_mac.value       = curTgEvMac;
  f.storm_tg_ev_temp.value      = curTgEvTemp;
  f.storm_tg_ev_vpn.value       = curTgEvVpn;
  f.storm_wol_hosts.value       = curWolHosts;
  f.storm_reboot_en.value       = curRebootEn;
  f.storm_reboot_days.value     = curRebootDays;
  f.storm_reboot_hour.value     = curRebootHour;
  f.storm_reboot_min.value      = curRebootMin;
  f.storm_reboot_idle.value     = curRebootIdle;
  f.storm_iot_en.value          = en;
  f.storm_iot_ssid.value        = ssid;
  if (key.length > 0) {
    f.storm_iot_key.disabled = false;
    f.storm_iot_key.value = key;
  } else {
    f.storm_iot_key.value = '';
    f.storm_iot_key.disabled = true;
  }
  f.storm_iot_bw.value          = bw;
  var ch0 = document.getElementById("wl0_chanspec");
  var ch1 = document.getElementById("wl1_chanspec");
  if (ch0 && ch1) { ch0.disabled = true; ch1.disabled = true; }
  f.action_script.value = "restart_storm_all;restart_wireless;restart_firewall";
  f.action_wait.value = "15";
  stormSubmitting = true;
  stormIsDirty = false;
  var dBar = document.getElementById("storm_dirty_bar");
  if (dBar) { dBar.hidden = true; dBar.classList.remove("visible"); }
  showLoading();
  f.submit();
  }
  if (hasNonIotDirtyChanges()) {
    stormUiConfirm("На других вкладках есть несохраненные изменения. Применить сейчас только настройки Wi-Fi IoT? (Страница перезагрузится, правки на других вкладках не сохранятся.)", finalizeIotApply);
    return;
  }
  finalizeIotApply();
}

function updateWifiRegionBadge(reg) {
  var b = document.getElementById("wifi_unlock_badge");
  if (!b) return;
  var map = {
    "all":   { txt: "ALL: 1-13 + 36-165 БЕЗ DFS", cls: "storm-badge ok" },
    "us":    { txt: "US: 1-11 + 36-48 / 149-165", cls: "storm-badge" },
    "eu":    { txt: "EU: 1-13 + 36-64 / 100-136", cls: "storm-badge" },
    "ru":    { txt: "RU: 1-13 + 36-64 / 149-165", cls: "storm-badge" },
    "stock": { txt: "ШТАТНЫЙ РЕГИОН CFE",         cls: "storm-badge warn" }
  };
  var m = map[reg] || map.all;
  b.textContent = m.txt;
  b.className = m.cls;
}

function saveStormSettings(rebootForOc, applyIotWifi) {
  var f = document.form;
  f.storm_thermal_guard.value = document.getElementById("f_guard").checked ? "1" : "0";
  f.storm_thermal_warn.value  = document.getElementById("f_warn").value || "82";
  f.storm_thermal_crit.value  = document.getElementById("f_crit").value || "88";
  f.storm_thermal_emerg.value = document.getElementById("f_emerg").value || "93";
  f.storm_net_tune.value      = document.getElementById("f_nettune").checked ? "1" : "0";
  f.storm_dw_guard.value      = document.getElementById("f_dwguard").checked ? "1" : "0";
  f.storm_dw_flush.value      = document.getElementById("f_dwflush").checked ? "1" : "0";
  f.storm_dw_probes.value     = (document.getElementById("f_probes").value || "1.1.1.1, 8.8.8.8, 77.88.8.8").trim().replace(/[\s,;]+/g, ", ");
  f.storm_ui_theme.value      = document.documentElement.getAttribute("data-storm-theme") || "midnight";
  f.storm_ui_accent.value     = document.documentElement.getAttribute("data-storm-accent") || "violet";
  f.storm_ui_anim.value       = (document.documentElement.getAttribute("data-storm-anim") || curUiAnim || "full");

  /* Thermal Guard validation: 70 <= warn < crit < emerg <= 100 */
  var tWarn = parseInt(f.storm_thermal_warn.value, 10);
  var tCrit = parseInt(f.storm_thermal_crit.value, 10);
  var tEmerg = parseInt(f.storm_thermal_emerg.value, 10);
  if (isNaN(tWarn) || isNaN(tCrit) || isNaN(tEmerg) || tWarn < 70 || tWarn >= tCrit || tCrit >= tEmerg || tEmerg > 100) {
    stormUiAlert("Некорректные пороги Thermal Guard! Требуется: 70 <= Предупреждение < Ограничение < Аварийный сброс <= 100 °C.");
    switchStormTab("overview");
    document.getElementById("f_warn").focus();
    return;
  }
  f.storm_thermal_warn.value  = String(tWarn);
  f.storm_thermal_crit.value  = String(tCrit);
  f.storm_thermal_emerg.value = String(tEmerg);

  /* Feature Pack 1.0.28 NVRAM fields */
  f.storm_vpndir_en.value       = document.getElementById("f_vpndir_en").checked ? "1" : "0";
  f.storm_vpndir_ks.value       = document.getElementById("f_vpndir_ks").checked ? "1" : "0";
  f.storm_vpndir_rules.value    = serializeVpnRules();
  f.storm_adblock_en.value      = document.getElementById("f_adblock_en").checked ? "1" : "0";
  f.storm_adblock_profile.value = document.getElementById("f_adblock_prof").value || "balanced";
  f.storm_adblock_wl.value      = abWlList.join(", ");
  f.storm_adblock_bl.value      = abBlList.join(", ");
  f.storm_adblock_stats.value   = document.getElementById("f_adblock_stats").checked ? "1" : "0";
  f.storm_dot_preset.value      = curDotPreset || "off";
  f.storm_vpn_wd_en.value       = document.getElementById("f_vpn_wd_en").checked ? "1" : "0";
  f.storm_vpn_wd_host.value     = (document.getElementById("f_vpn_wd_host").value || "").trim() || "1.1.1.1";
  f.storm_vpn_wd_max.value      = (document.getElementById("f_vpn_wd_max").value || "").trim() || "3";
  f.storm_game_en.value         = document.getElementById("f_game_en").checked ? "1" : "0";
  f.storm_game_fqcodel.value    = document.getElementById("f_game_fq").checked ? "1" : "0";
  f.storm_game_up_mbps.value    = document.getElementById("f_game_up").value || "0";
  f.storm_game_devices.value    = (document.getElementById("f_game_devs").value || "").trim().replace(/[\s,;]+/g, ", ");
  f.storm_opennat_rules.value   = serializeOpenNat();
  f.storm_led_sched.value       = document.getElementById("f_led_sched").checked ? "1" : "0";
  f.storm_led_off_hr.value      = document.getElementById("f_led_off").value || "23";
  f.storm_led_on_hr.value       = document.getElementById("f_led_on").value || "7";
  f.storm_iot_en.value          = document.getElementById("f_iot_en").checked ? "1" : "0";
  f.storm_iot_ssid.value        = (document.getElementById("f_iot_ssid").value || "STORM_IoT_2.4G").trim();
  var newIotKey = document.getElementById("f_iot_key").value || "";
  f.storm_iot_key.value         = newIotKey;
  f.storm_iot_key.disabled      = (newIotKey.length === 0);
  f.storm_iot_bw.value          = document.getElementById("f_iot_bw").value || "20";
  f.storm_wifi_region.value     = document.getElementById("f_wifi_region").value || "all";
  f.storm_wifi_force40.value    = document.getElementById("f_wifi_force40").checked ? "1" : "0";
  f.storm_wol_hosts.value       = serializeWolHosts();
  f.storm_tg_en.value           = document.getElementById("f_tg_en").checked ? "1" : "0";
  var newTgTok = (document.getElementById("f_tg_token").value || "").trim();
  f.storm_tg_token.value        = newTgTok;
  f.storm_tg_token.disabled     = (newTgTok.length === 0);
  f.storm_tg_chat.value         = (document.getElementById("f_tg_chat").value || "").trim();
  f.storm_tg_ev_boot.value      = document.getElementById("f_tg_ev_boot").checked ? "1" : "0";
  f.storm_tg_ev_wan.value       = document.getElementById("f_tg_ev_wan").checked ? "1" : "0";
  f.storm_tg_ev_mac.value       = document.getElementById("f_tg_ev_mac").checked ? "1" : "0";
  f.storm_tg_ev_temp.value      = document.getElementById("f_tg_ev_temp").checked ? "1" : "0";
  f.storm_tg_ev_vpn.value       = document.getElementById("f_tg_ev_vpn").checked ? "1" : "0";
  f.storm_reboot_en.value       = document.getElementById("f_reboot_en").checked ? "1" : "0";
  f.storm_reboot_days.value     = document.getElementById("f_reboot_days").value || "0";
  f.storm_reboot_hour.value     = (document.getElementById("f_reboot_hour").value || "").trim();
  f.storm_reboot_min.value      = (document.getElementById("f_reboot_min").value || "").trim();
  f.storm_reboot_idle.value     = (document.getElementById("f_reboot_idle").value || "").trim();
  f.wan1_enable.value           = (f.wans_dualwan.value === "wan none") ? "0" : "1";

  /* Feature Pack 1.0.31 validation */
  if (!isValidHostOrIp(f.storm_vpn_wd_host.value)) {
    stormUiAlert("Некорректный адрес проверки VPN Watchdog. Укажите IPv4 или домен (например 1.1.1.1).");
    switchStormTab("vpn_adblock");
    document.getElementById("f_vpn_wd_host").focus();
    return;
  }
  if (!/^[0-9]+$/.test(f.storm_vpn_wd_max.value) || parseInt(f.storm_vpn_wd_max.value, 10) < 2 || parseInt(f.storm_vpn_wd_max.value, 10) > 10) {
    stormUiAlert("Порог сбоев VPN Watchdog должен быть целым числом от 2 до 10.");
    switchStormTab("vpn_adblock");
    document.getElementById("f_vpn_wd_max").focus();
    return;
  }
  f.storm_vpn_wd_max.value = String(parseInt(f.storm_vpn_wd_max.value, 10));

  if (f.storm_tg_token.value && !/^[0-9]{6,15}:[A-Za-z0-9_-]{20,64}$/.test(f.storm_tg_token.value)) {
    stormUiAlert("Некорректный формат токена Telegram-бота. Пример: 123456789:AAH...");
    switchStormTab("diagnostics");
    document.getElementById("f_tg_token").focus();
    return;
  }
  if (f.storm_tg_chat.value && !/^-?[0-9]{5,20}$/.test(f.storm_tg_chat.value)) {
    stormUiAlert("Некорректный Chat ID Telegram. Укажите целое число (для групп начинается с минуса).");
    switchStormTab("diagnostics");
    document.getElementById("f_tg_chat").focus();
    return;
  }
  if (!/^(\*|[0-6](,[0-6])*)$/.test(f.storm_reboot_days.value)) {
    f.storm_reboot_days.value = "0";
  }
  if (!/^[0-9]+$/.test(f.storm_reboot_hour.value) || parseInt(f.storm_reboot_hour.value, 10) < 0 || parseInt(f.storm_reboot_hour.value, 10) > 23) {
    stormUiAlert("Час плановой перезагрузки должен быть целым числом от 0 до 23.");
    switchStormTab("diagnostics");
    document.getElementById("f_reboot_hour").focus();
    return;
  }
  f.storm_reboot_hour.value = String(parseInt(f.storm_reboot_hour.value, 10));
  if (!/^[0-9]+$/.test(f.storm_reboot_min.value) || parseInt(f.storm_reboot_min.value, 10) < 0 || parseInt(f.storm_reboot_min.value, 10) > 59) {
    stormUiAlert("Минуты плановой перезагрузки должны быть целым числом от 0 до 59.");
    switchStormTab("diagnostics");
    document.getElementById("f_reboot_min").focus();
    return;
  }
  f.storm_reboot_min.value = String(parseInt(f.storm_reboot_min.value, 10));
  if (!/^[0-9]+$/.test(f.storm_reboot_idle.value) || parseInt(f.storm_reboot_idle.value, 10) < 0 || parseInt(f.storm_reboot_idle.value, 10) > 50000) {
    stormUiAlert("Порог простоя для плановой перезагрузки должен быть от 0 до 50000 КБ/с.");
    switchStormTab("diagnostics");
    document.getElementById("f_reboot_idle").focus();
    return;
  }
  f.storm_reboot_idle.value = String(parseInt(f.storm_reboot_idle.value, 10));

  if (f.storm_vpndir_rules.value.length > 3900) {
    stormUiAlert("Слишком много правил VPN Director (превышен лимит NVRAM 3900 байт). Удалите лишние строки.");
    switchStormTab("vpn_adblock");
    return;
  }
  if (f.storm_opennat_rules.value.length > 1950 || f.storm_game_devices.value.length > 1950) {
    stormUiAlert("Превышен лимит NVRAM (1950 байт) для правил Open NAT или списка игровых устройств.");
    switchStormTab("game_speed");
    return;
  }
  if (f.storm_adblock_wl.value.length > 1950 || f.storm_adblock_bl.value.length > 1950) {
    stormUiAlert("Слишком длинный белый или черный список AdBlock (лимит 1950 байт).");
    switchStormTab("vpn_adblock");
    return;
  }
  if (wolHostsList.length > 20 || f.storm_wol_hosts.value.length > 1950) {
    stormUiAlert("Превышен лимит списка Wake-on-LAN (максимум 20 устройств и 1950 байт).");
    switchStormTab("iot_led");
    return;
  }
  if (f.storm_dw_probes.value.length > 120) {
    stormUiAlert("Слишком длинный список адресов проверки Dual WAN (лимит 120 символов).");
    switchStormTab("overview");
    return;
  }
  if (f.storm_iot_ssid.value.length < 1 || f.storm_iot_ssid.value.length > 32) {
    stormUiAlert("Имя сети IoT (SSID) должно содержать от 1 до 32 символов.");
    switchStormTab("iot_led");
    document.getElementById("f_iot_ssid").focus();
    return;
  }
  if (f.storm_iot_key.value.length > 63 || (f.storm_iot_key.value.length > 0 && f.storm_iot_key.value.length < 8)) {
    stormUiAlert("Пароль сети IoT должен содержать от 8 до 63 символов (WPA2-AES).");
    switchStormTab("iot_led");
    document.getElementById("f_iot_key").focus();
    return;
  }
  if (f.storm_iot_en.value === "1" && f.storm_iot_key.value.length < 8 && !curIotKeySet) {
    stormUiAlert("Для включения гостевой сети IoT введите пароль длиной от 8 до 63 символов (WPA2-AES).");
    switchStormTab("iot_led");
    document.getElementById("f_iot_key").focus();
    return;
  }

  /* Reset fixed channels to Auto only when Wi-Fi region changed */
  var ch0 = document.getElementById("wl0_chanspec");
  var ch1 = document.getElementById("wl1_chanspec");
  var regionChanged = (f.storm_wifi_region.value !== ORIG_WIFI_REGION);
  if (ch0 && ch1) {
    ch0.value = "0";
    ch1.value = "0";
    ch0.disabled = !regionChanged;
    ch1.disabled = !regionChanged;
  }

  if (window.STORM_UI) window.STORM_UI.applyTheme(f.storm_ui_theme.value, f.storm_ui_accent.value, f.storm_ui_anim.value);

  var targetClk = f.storm_oc_profile.value + ",800";
  var iotChanged = (
    f.storm_iot_en.value !== curIotEn ||
    f.storm_iot_ssid.value !== curIotSsid ||
    (!f.storm_iot_key.disabled && f.storm_iot_key.value.length > 0) ||
    f.storm_iot_bw.value !== curIotBw
  );
  var wanChanged = (f.wans_dualwan.value !== curWansCfg || f.wans_mode.value !== curWansMode || f.wans_lb_ratio.value !== curLbRatio);
  var wanRebootNeeded = (f.wans_dualwan.value !== ORIG_WANS_DUALWAN || f.wans_mode.value !== ORIG_WANS_MODE);

  function doSubmitStorm(script, waitSec) {
    f.action_script.value = script;
    f.action_wait.value = String(waitSec);
    stormSubmitting = true;
    stormIsDirty = false;
    var dBar = document.getElementById("storm_dirty_bar");
    if (dBar) { dBar.hidden = true; dBar.classList.remove("visible"); }
    showLoading();
    f.submit();
  }

  if (rebootForOc || targetClk !== curClkFreq) {
    stormUiConfirm("Применить частоту процессора " + f.storm_oc_profile.value + " МГц (ОЗУ строго 800 МГц) и перезагрузить роутер? При сбое сторожевой таймер STORM автоматически вернет частоту 1000 МГц.", function () { doSubmitStorm("restart_storm_oc_reboot;reboot", 75); });
    return;
  } else if (regionChanged) {
    stormUiConfirm("Смена региона Wi-Fi (" + ORIG_WIFI_REGION.toUpperCase() + " -> " + f.storm_wifi_region.value.toUpperCase() + ") требует перезагрузки роутера для переинициализации модулей 2.4 ГГц и Quantenna 5 ГГц. Перезагрузить сейчас?", function () { doSubmitStorm("reboot", 95); });
    return;
  } else if (f.storm_game_fqcodel.value !== curGameFq) {
    stormUiConfirm("Переключение Анти-Bufferbloat (fq_codel) изменяет режим аппаратного NAT (CTF) и требует перезагрузки роутера. Перезагрузить сейчас?", function () { doSubmitStorm("reboot", 95); });
    return;
  } else if (wanRebootNeeded) {
    stormUiConfirm("Переключение конфигурации портов Dual WAN требует перезагрузки роутера. Перезагрузить сейчас?", function () { doSubmitStorm("reboot", 65); });
    return;
  } else {
    var cmds = ["restart_storm_all"];
    var waitSec = 8;
    if (applyIotWifi || iotChanged || f.storm_wifi_force40.value !== curWifiForce40) {
      cmds.push("restart_wireless");
      waitSec = Math.max(waitSec, 15);
    }
    if (wanChanged) {
      cmds.push("restart_wan");
      waitSec = Math.max(waitSec, 15);
    }
    if (applyIotWifi || iotChanged || f.storm_opennat_rules.value !== curOpenNat) {
      cmds.push("restart_firewall");
      waitSec = Math.max(waitSec, 10);
    }
    doSubmitStorm(cmds.join(";"), waitSec);
  }
}
</script>
</head>
<body onload="initial();" onpagehide="if(typeof unload_body==='function')unload_body();">
<a href="#storm_main_content" class="storm-skip-link">Перейти к основному содержимому</a>
<div id="TopBanner"></div>
<div id="Loading" class="popup_bg"></div>
<iframe name="hidden_frame" id="hidden_frame" src="" width="0" height="0" frameborder="0"></iframe>

<form method="post" name="form" action="/start_apply.htm" target="hidden_frame">
<input type="hidden" name="current_page" value="STORM_Center.asp">
<input type="hidden" name="next_page" value="STORM_Center.asp">
<input type="hidden" name="action_mode" value="apply">
<input type="hidden" name="action_script" value="restart_storm_all">
<input type="hidden" name="action_wait" value="6">
<input type="hidden" name="preferred_lang" id="preferred_lang" value="">
<input type="hidden" name="firmver" value="">

<input type="hidden" name="storm_oc_profile" value="">
<input type="hidden" name="storm_thermal_guard" value="">
<input type="hidden" name="storm_thermal_warn" value="">
<input type="hidden" name="storm_thermal_crit" value="">
<input type="hidden" name="storm_thermal_emerg" value="">
<input type="hidden" name="storm_net_tune" value="">
<input type="hidden" name="storm_dw_guard" value="">
<input type="hidden" name="storm_dw_flush" value="">
<input type="hidden" name="storm_dw_probes" value="">
<input type="hidden" name="storm_ui_theme" value="">
<input type="hidden" name="storm_ui_accent" value="">
<input type="hidden" name="storm_ui_anim" value="">
<input type="hidden" name="wans_dualwan" value="">
<input type="hidden" name="wans_mode" value="">
<input type="hidden" name="wans_lb_ratio" value="">
<input type="hidden" name="wan1_enable" value="">

<input type="hidden" name="storm_vpndir_en" value="">
<input type="hidden" name="storm_vpndir_ks" value="">
<input type="hidden" name="storm_vpndir_rules" value="">
<input type="hidden" name="storm_adblock_en" value="">
<input type="hidden" name="storm_adblock_profile" value="">
<input type="hidden" name="storm_adblock_wl" value="">
<input type="hidden" name="storm_dot_preset" value="">
<input type="hidden" name="storm_game_en" value="">
<input type="hidden" name="storm_game_fqcodel" value="">
<input type="hidden" name="storm_game_up_mbps" value="">
<input type="hidden" name="storm_game_devices" value="">
<input type="hidden" name="storm_opennat_rules" value="">
<input type="hidden" name="storm_led_sched" value="">
<input type="hidden" name="storm_led_off_hr" value="">
<input type="hidden" name="storm_led_on_hr" value="">
<input type="hidden" name="storm_iot_en" value="">
<input type="hidden" name="storm_iot_ssid" value="">
<input type="hidden" name="storm_iot_key" value="">
<input type="hidden" name="storm_iot_bw" value="">
<input type="hidden" name="storm_wifi_region" value="">
<input type="hidden" name="storm_wifi_force40" value="">
<input type="hidden" name="storm_adblock_bl" value="">
<input type="hidden" name="storm_adblock_stats" value="">
<input type="hidden" name="storm_vpn_wd_en" value="">
<input type="hidden" name="storm_vpn_wd_host" value="">
<input type="hidden" name="storm_vpn_wd_max" value="">
<input type="hidden" name="storm_tg_en" value="">
<input type="hidden" name="storm_tg_token" value="">
<input type="hidden" name="storm_tg_chat" value="">
<input type="hidden" name="storm_tg_ev_boot" value="">
<input type="hidden" name="storm_tg_ev_wan" value="">
<input type="hidden" name="storm_tg_ev_mac" value="">
<input type="hidden" name="storm_tg_ev_temp" value="">
<input type="hidden" name="storm_tg_ev_vpn" value="">
<input type="hidden" name="storm_wol_hosts" value="">
<input type="hidden" name="storm_reboot_en" value="">
<input type="hidden" name="storm_reboot_days" value="">
<input type="hidden" name="storm_reboot_hour" value="">
<input type="hidden" name="storm_reboot_min" value="">
<input type="hidden" name="storm_reboot_idle" value="">
<input type="hidden" name="wl0_chanspec" id="wl0_chanspec" value="0" disabled>
<input type="hidden" name="wl1_chanspec" id="wl1_chanspec" value="0" disabled>

<table class="content" role="presentation" align="center" cellpadding="0" cellspacing="0">
  <tr>
    <td width="17">&nbsp;</td>
    <td valign="top" width="202" class="storm-sidebar-col">
      <div id="mainMenu" class="sidebar"></div>
      <div id="subMenu"></div>
    </td>
    <td valign="top">
      <div id="tabMenu" class="submenuBlock"></div>
      <table width="98%" role="presentation" border="0" align="left" cellpadding="0" cellspacing="0">
        <tr>
          <td valign="top" class="FormTitle" id="storm_main_content" role="main">
            <div class="storm-page-hdr">
              <div>
                <h1 class="storm-page-h1">Центр управления STORM</h1>
                <div class="storm-page-meta">Прошивка 1.0.39 | STORM PRISM | Драйверы 382.52545 | Wi-Fi Unlocker ALL</div>
              </div>
              <span id="guard_state_badge" class="storm-badge ok">ЗАЩИТА: НОРМА</span>
            </div>

            <div class="storm-tabs-bar" role="tablist" aria-label="Разделы центра управления STORM">
              <button type="button" role="tab" id="tab_overview" aria-controls="pane_overview" aria-selected="true" class="storm-tab-btn active" data-tab="overview" onclick="switchStormTab('overview')"><span class="storm-tab-ico" data-storm-ico-slot="cpu" data-storm-ico-sz="16"></span><span>Обзор и Разгон</span></button>
              <button type="button" role="tab" id="tab_vpn_adblock" aria-controls="pane_vpn_adblock" aria-selected="false" tabindex="-1" class="storm-tab-btn" data-tab="vpn_adblock" onclick="switchStormTab('vpn_adblock')"><span class="storm-tab-ico" data-storm-ico-slot="shield" data-storm-ico-sz="16"></span><span>VPN и AdBlock</span></button>
              <button type="button" role="tab" id="tab_game_speed" aria-controls="pane_game_speed" aria-selected="false" tabindex="-1" class="storm-tab-btn" data-tab="game_speed" onclick="switchStormTab('game_speed')"><span class="storm-tab-ico" data-storm-ico-slot="speed" data-storm-ico-sz="16"></span><span>Игры и Скорость</span></button>
              <button type="button" role="tab" id="tab_iot_led" aria-controls="pane_iot_led" aria-selected="false" tabindex="-1" class="storm-tab-btn" data-tab="iot_led" onclick="switchStormTab('iot_led')"><span class="storm-tab-ico" data-storm-ico-slot="wifi" data-storm-ico-sz="16"></span><span>Сеть, IoT и LED</span></button>
              <button type="button" role="tab" id="tab_diagnostics" aria-controls="pane_diagnostics" aria-selected="false" tabindex="-1" class="storm-tab-btn" data-tab="diagnostics" onclick="switchStormTab('diagnostics')"><span class="storm-tab-ico" data-storm-ico-slot="terminal" data-storm-ico-sz="16"></span><span>Диагностика и Система</span></button>
            </div>

            <div id="rollback_alert" class="storm-rollback-alert" style="display:none;" role="alert"></div>

            <!-- ==================== TAB 1: OVERVIEW & OVERCLOCK ==================== -->
            <div id="pane_overview" class="storm-tab-pane active" role="tabpanel" aria-labelledby="tab_overview">
              <div class="storm-grid">
                <div class="storm-card storm-col-7">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Живая телеметрия температур (3 датчика)</div>
                    <span class="storm-badge">Обновление 10 с</span>
                  </div>
                  <div class="storm-gauges">
                    <div class="storm-gauge-box">
                      <svg class="storm-gauge-svg" viewBox="0 0 96 96">
                        <circle class="storm-gauge-bg" cx="48" cy="48" r="38"/>
                        <circle id="g_cpu_fg" class="storm-gauge-fg" cx="48" cy="48" r="38" transform="rotate(-90 48 48)" stroke="var(--ico-cyan, #06b6d4)"/>
                        <text id="g_cpu_val" class="storm-gauge-val" x="48" y="53" text-anchor="middle">--</text>
                      </svg>
                      <div class="storm-gauge-lbl">Процессор BCM4709</div>
                      <div id="pk_cpu" class="storm-gauge-sub">Пик: --</div>
                    </div>
                    <div class="storm-gauge-box">
                      <svg class="storm-gauge-svg" viewBox="0 0 96 96">
                        <circle class="storm-gauge-bg" cx="48" cy="48" r="38"/>
                        <circle id="g_w24_fg" class="storm-gauge-fg" cx="48" cy="48" r="38" transform="rotate(-90 48 48)" stroke="var(--ico-cyan, #06b6d4)"/>
                        <text id="g_w24_val" class="storm-gauge-val" x="48" y="53" text-anchor="middle">--</text>
                      </svg>
                      <div class="storm-gauge-lbl">Модуль 2.4 ГГц</div>
                      <div id="pk_w24" class="storm-gauge-sub">Пик: --</div>
                    </div>
                    <div class="storm-gauge-box">
                      <svg class="storm-gauge-svg" viewBox="0 0 96 96">
                        <circle class="storm-gauge-bg" cx="48" cy="48" r="38"/>
                        <circle id="g_w5_fg" class="storm-gauge-fg" cx="48" cy="48" r="38" transform="rotate(-90 48 48)" stroke="var(--ico-pink, #ec4899)"/>
                        <text id="g_w5_val" class="storm-gauge-val" x="48" y="53" text-anchor="middle">--</text>
                      </svg>
                      <div class="storm-gauge-lbl">Модуль 5 ГГц</div>
                      <div id="pk_w5" class="storm-gauge-sub">Пик: --</div>
                    </div>
                  </div>
                  <div class="storm-chart-wrap">
                    <svg id="storm_hist_svg" viewBox="0 0 560 135" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="История температур процессора и Wi-Fi модулей"></svg>
                  </div>
                  <div style="display:flex;gap:14px;margin-top:6px;font-size:10.5px;color:var(--storm-text-muted);font-family:var(--storm-mono);">
                    <span><b style="color:var(--ico-violet, #a78bfa);">&#9679;</b> Процессор BCM4709</span>
                    <span><b style="color:var(--ico-cyan, #06b6d4);">&#9679;</b> 2.4 ГГц BCM4360</span>
                    <span><b style="color:var(--ico-pink, #ec4899);">&#9679;</b> 5 ГГц Quantenna</span>
                  </div>
                </div>

                <div class="storm-card storm-col-5">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Состояние оборудования</div>
                    <span class="storm-badge ok">ОЗУ 800 МГц</span>
                  </div>
                  <div class="storm-kv-row"><span class="storm-kv-k">Профиль частот</span><span class="storm-kv-v" id="kv_clk">--</span></div>
                  <div class="storm-kv-row"><span class="storm-kv-k">Частота процессора</span><span class="storm-kv-v" id="kv_bogo">--</span></div>
                  <div class="storm-kv-row"><span class="storm-kv-k">Производительность <span class="storm-tip-btn" tabindex="0" role="button" aria-expanded="false" aria-label="Справка: BogoMIPS (единиц)" title="Условный индекс BogoMIPS из ядра Linux (не прямое измерение производительности). Помогает сравнить текущий профиль разгона 1000/1200/1400 МГц между собой." data-storm-tip="Условный индекс BogoMIPS из ядра Linux (не прямое измерение производительности). Помогает сравнить текущий профиль разгона 1000/1200/1400 МГц между собой.">?</span></span><span class="storm-kv-v" id="kv_bmips">--</span></div>
                  <div class="storm-kv-row"><span class="storm-kv-k">Нагрузка процессора</span><span style="display:inline-flex;align-items:center;gap:8px;"><span class="st-meter" id="kv_cpu_load_meter" aria-hidden="true"><span class="st-meter-seg"></span><span class="st-meter-seg"></span><span class="st-meter-seg"></span><span class="st-meter-seg"></span><span class="st-meter-seg"></span><span class="st-meter-seg"></span><span class="st-meter-seg"></span><span class="st-meter-seg is-mid"></span><span class="st-meter-seg is-mid"></span><span class="st-meter-seg is-mid"></span><span class="st-meter-seg is-peak"></span><span class="st-meter-seg is-peak"></span></span><span class="storm-kv-v" id="kv_load">--</span></span></div>
                  <div class="storm-kv-row"><span class="storm-kv-k">Оперативная память</span><span class="storm-kv-v" id="kv_ram">--</span></div>
                  <div class="storm-kv-row"><span class="storm-kv-k">Память NVRAM (64 КБ)</span><span class="storm-kv-v" id="kv_nvram">--</span></div>
                  <div class="storm-kv-row"><span class="storm-kv-k">Аппаратный NAT <span class="storm-tip-btn" tabindex="0" role="button" aria-expanded="false" aria-label="Справка: CTF+FA и fq_codel" title="Broadcom CTF+FA ускоряет маршрутизацию до 900+ Мбит/с в обход ядра. Включение fq_codel во вкладке Игры отключает CTF+FA (снижает задержки, но потолок скорости ~350-450 Мбит/с на процессоре)." data-storm-tip="Broadcom CTF+FA ускоряет маршрутизацию до 900+ Мбит/с в обход ядра. Включение fq_codel во вкладке Игры отключает CTF+FA (снижает задержки, но потолок скорости ~350-450 Мбит/с на процессоре).">?</span></span><span class="storm-kv-v" id="kv_ctf">--</span></div>
                  <div class="storm-kv-row"><span class="storm-kv-k">Автооткат разгона</span><span class="storm-kv-v storm-c-ok">Активен (90 с)</span></div>
                </div>

                <div class="storm-card storm-col-12">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Разгон процессора и термозащита STORM</div>
                    <span class="storm-badge">Память DDR3 зафиксирована на 800 МГц</span>
                  </div>
                  <div class="storm-oc-grid">
                    <button type="button" class="storm-oc-card" data-mhz="1000" aria-pressed="false" onclick="selectOcProfile('1000', false)" style="text-align:left;font-family:inherit;">
                      <span class="storm-oc-mhz" style="display:block;">1000 МГц</span>
                      <span class="storm-oc-tag" style="display:block;">ШТАТНЫЙ (1000 / 800)</span>
                      <span class="storm-oc-desc" style="display:block;">Минимальный нагрев для пассивного охлаждения в жарком помещении.</span>
                    </button>
                    <button type="button" class="storm-oc-card" data-mhz="1200" aria-pressed="false" onclick="selectOcProfile('1200', false)" style="text-align:left;font-family:inherit;">
                      <span class="storm-oc-mhz" style="display:block;">1200 МГц</span>
                      <span class="storm-oc-tag" style="display:block;">ОПТИМАЛЬНЫЙ (ПО УМОЛЧАНИЮ)</span>
                      <span class="storm-oc-desc" style="display:block;">+20% к скорости VPN, Двойного WAN и USB-дисков. Баланс мощности и нагрева.</span>
                    </button>
                    <button type="button" class="storm-oc-card" data-mhz="1400" aria-pressed="false" onclick="selectOcProfile('1400', false)" style="text-align:left;font-family:inherit;">
                      <span class="storm-oc-mhz" style="display:block;">1400 МГц</span>
                      <span class="storm-oc-tag" style="display:block;">МАКСИМУМ (1400 / 800)</span>
                      <span class="storm-oc-desc" style="display:block;">Только с внешним USB-обдувом. Автооткат на 1000 МГц при перегреве или сбое.</span>
                    </button>
                  </div>
                  <label class="hyp-switch-card" for="f_guard" style="margin:6px 0;">
                    <span class="hyp-switch-copy">
                      <span class="hyp-switch-title">Активная термозащита STORM <span class="storm-tip-btn" tabindex="0" role="button" aria-expanded="false" aria-label="Справка: Ступени термозащиты" title="Требуется 70 <= Охлаждение < Снижение < Сброс <= 100 °C. Ступень 1 (Охлаждение): снижает мощность Wi-Fi до 17 дБм. Ступень 2 (Снижение): до 14 дБм. Ступень 3 (Сброс): откат процессора на 1000 МГц." data-storm-tip="Требуется 70 <= Охлаждение < Снижение < Сброс <= 100 °C. Ступень 1 (Охлаждение): снижает мощность Wi-Fi до 17 дБм. Ступень 2 (Снижение): до 14 дБм. Ступень 3 (Сброс): откат процессора на 1000 МГц.">?</span></span>
                      <span class="hyp-switch-desc">3-ступенчатое снижение TX и безопасный откат частоты на 1000 МГц при перегреве.</span>
                    </span>
                    <input type="checkbox" class="hv-switch-input" id="f_guard" checked>
                  </label>
                  <div class="storm-thresh-grid">
                    <label class="storm-thresh-cell"><span>Охлаждение (°C)</span><input type="number" id="f_warn" min="70" max="90"></label>
                    <label class="storm-thresh-cell"><span>Снижение мощности (°C)</span><input type="number" id="f_crit" min="78" max="95"></label>
                    <label class="storm-thresh-cell"><span>Сброс разгона (°C)</span><input type="number" id="f_emerg" min="85" max="100"></label>
                  </div>
                  <div class="storm-oc-footer" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px solid var(--storm-border);">
                    <span style="font-size:11px;color:var(--storm-text-muted);">Смена частоты процессора применяется только после перезагрузки роутера.</span>
                    <button type="button" class="storm-btn storm-btn-secondary" onclick="saveStormSettings(true, false)">Сохранить и перезагрузить (Разгон)</button>
                  </div>
                </div>

                <div class="storm-card storm-col-12">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Агрегация Двойного WAN (2 провайдера / WAN + 4G модем) <span class="storm-tip-btn" tabindex="0" role="button" aria-expanded="false" aria-label="Справка: Пропорции Dual WAN" title="Балансировка 3:1 отправляет 3 из 4 новых сессий через основной WAN и 1 через второй канал (удобно для быстрого кабеля + лимитного 4G). 1:1 делит сессии поровну. Резерв включает второй канал только при падении первого." data-storm-tip="Балансировка 3:1 отправляет 3 из 4 новых сессий через основной WAN и 1 через второй канал (удобно для быстрого кабеля + лимитного 4G). 1:1 делит сессии поровну. Резерв включает второй канал только при падении первого.">?</span></div>
                    <span id="dw_mode_badge" class="storm-badge">ДВОЙНОЙ WAN</span>
                  </div>
                  <div class="storm-wan-pair">
                    <div class="storm-wan-box">
                      <div class="storm-dw-hdr" style="font-size:10.5px;font-weight:800;color:var(--storm-accent-2);letter-spacing:0.6px;margin-bottom:4px;">ОСНОВНОЙ КАНАЛ (ЛИНИЯ 1)</div>
                      <div class="storm-kv-row"><span class="storm-kv-k">Порт и адрес</span><span class="storm-kv-v" id="w0_meta">--</span></div>
                      <div class="storm-kv-row"><span class="storm-kv-k">Связь и пинг</span><span class="storm-kv-v" id="w0_stat">--</span></div>
                      <div class="storm-kv-row"><span class="storm-kv-k">Загрузка / Отдача</span><span class="storm-kv-v" id="w0_spd">--</span></div>
                    </div>
                    <div class="storm-wan-box">
                      <div class="storm-dw-hdr" style="font-size:10.5px;font-weight:800;color:var(--storm-accent);letter-spacing:0.6px;margin-bottom:4px;">ВТОРОЙ КАНАЛ (ЛИНИЯ 2 / 4G)</div>
                      <div class="storm-kv-row"><span class="storm-kv-k">Порт и адрес</span><span class="storm-kv-v" id="w1_meta">--</span></div>
                      <div class="storm-kv-row"><span class="storm-kv-k">Связь и пинг</span><span class="storm-kv-v" id="w1_stat">--</span></div>
                      <div class="storm-kv-row"><span class="storm-kv-k">Загрузка / Отдача</span><span class="storm-kv-v" id="w1_spd">--</span></div>
                    </div>
                  </div>
                  <div class="storm-preset-bar hyp-option-grid">
                    <button type="button" class="storm-preset-btn" data-dw-mode="lb" data-dw-ratio="1:1" data-dw-type="lan" aria-pressed="false" onclick="applyDualWanPreset('lb','1:1','lan')">2 провайдера 1:1</button>
                    <button type="button" class="storm-preset-btn" data-dw-mode="lb" data-dw-ratio="3:1" data-dw-type="usb" aria-pressed="false" onclick="applyDualWanPreset('lb','3:1','usb')">WAN + 4G модем (3:1)</button>
                    <button type="button" class="storm-preset-btn" data-dw-mode="lb" data-dw-ratio="1:1" data-dw-type="usb" aria-pressed="false" onclick="applyDualWanPreset('lb','1:1','usb')">WAN + 4G модем (1:1)</button>
                    <button type="button" class="storm-preset-btn" data-dw-mode="fb" data-dw-ratio="3:1" data-dw-type="usb" aria-pressed="false" onclick="applyDualWanPreset('fb','3:1','usb')">Резерв WAN + 4G</button>
                    <button type="button" class="storm-preset-btn" data-dw-mode="fb" data-dw-ratio="3:1" data-dw-type="lan" aria-pressed="false" onclick="applyDualWanPreset('fb','3:1','lan')">Резерв 2 провайдера</button>
                    <button type="button" class="storm-preset-btn" data-dw-mode="fo" data-dw-ratio="3:1" data-dw-type="none" aria-pressed="false" onclick="applyDualWanPreset('fo','3:1','none')">Один канал WAN</button>
                    <a href="/Advanced_WANPort_Content.asp" class="storm-preset-btn" style="text-decoration:none;">Тонкие правила</a>
                  </div>
                  <div id="dw_preset_note" style="font-size:11px;color:var(--storm-accent-2);margin-bottom:6px;"></div>
                  <div class="hyp-switch-grid">
                    <label class="hyp-switch-card" for="f_dwguard">
                      <span class="hyp-switch-copy"><span class="hyp-switch-title">Автоперезапуск USB 4G модема</span><span class="hyp-switch-desc">Мягкий сброс драйвера модема при потере связи.</span></span>
                      <input type="checkbox" class="hv-switch-input" id="f_dwguard" checked>
                    </label>
                    <label class="hyp-switch-card" for="f_dwflush">
                      <span class="hyp-switch-copy"><span class="hyp-switch-title">Сброс сессий NAT при переключении</span><span class="hyp-switch-desc">Точечная очистка зависших соединений только по упавшему WAN IP.</span></span>
                      <input type="checkbox" class="hv-switch-input" id="f_dwflush" checked>
                    </label>
                  </div>
                  <div class="storm-kv-row" style="border-bottom:none;padding-bottom:0;">
                    <label for="f_probes" class="storm-kv-k hv-field-label">Адреса проверки связи (пинг, через запятую)</label>
                    <input type="text" id="f_probes" style="width:240px;text-align:right;font-family:var(--storm-mono);">
                  </div>
                </div>

                <div class="storm-card storm-col-12">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">STORM Wi-Fi Unlocker - Каналы 2.4 ГГц / 5 ГГц и ширина</div>
                    <span id="wifi_unlock_badge" class="storm-badge ok">ALL: 1-13 + 36-165 БЕЗ DFS</span>
                  </div>
                  <div class="storm-kv-row" style="gap:12px;">
                    <label for="f_wifi_region" class="storm-kv-k hv-field-label">Режим каналов и мощности (без записи CFE) <span class="storm-tip-btn" tabindex="0" role="button" aria-expanded="false" aria-label="Справка: Регионы Wi-Fi Unlocker" title="ALL открывает каналы 1-13 (2.4 ГГц) и 36-165 (5 ГГц) без задержек DFS/CAC. US ограничивает 2.4 ГГц до 1-11. EU включает радар-контроль DFS на 100-136. RU открывает 36-64 и 149-165. Штатный CFE возвращает заводской регион и сбрасывает ручные каналы." data-storm-tip="ALL открывает каналы 1-13 (2.4 ГГц) и 36-165 (5 ГГц) без задержек DFS/CAC. US ограничивает 2.4 ГГц до 1-11. EU включает радар-контроль DFS на 100-136. RU открывает 36-64 и 149-165. Штатный CFE возвращает заводской регион и сбрасывает ручные каналы.">?</span></label>
                    <select id="f_wifi_region" style="max-width:460px;width:100%;" onchange="updateWifiRegionBadge(this.value)">
                      <option value="all">ALL - Все каналы (2.4 ГГц: 1-13 | 5 ГГц: 36-165, без DFS)</option>
                      <option value="us">US - Америка (2.4 ГГц: 1-11 | 5 ГГц: 36-48, 149-165)</option>
                      <option value="eu">EU - Европа (2.4 ГГц: 1-13 | 5 ГГц: 36-64, 100-136 DFS)</option>
                      <option value="ru">RU - Россия (2.4 ГГц: 1-13 | 5 ГГц: 36-64, 149-165)</option>
                      <option value="stock">Штатный CFE (заводской регион роутера)</option>
                    </select>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:8px;">
                    <label class="hyp-switch-card" for="f_wifi_force40" style="flex:1 1 320px;">
                      <span class="hyp-switch-copy">
                        <span class="hyp-switch-title">Принудительные 40 МГц на 2.4 ГГц <span class="storm-tip-btn" tabindex="0" role="button" aria-expanded="false" aria-label="Справка: OBSS и принудительные 40 МГц" title="По стандарту OBSS Coexistence роутер сужает канал 2.4 ГГц до 20 МГц при обнаружении соседних сетей. Отключение принудительно держит 40 МГц." data-storm-tip="По стандарту OBSS Coexistence роутер сужает канал 2.4 ГГц до 20 МГц при обнаружении соседних сетей. Отключение принудительно держит 40 МГц.">?</span></span>
                        <span class="hyp-switch-desc">Отключить сужение OBSS Coexistence до 20 МГц.</span>
                      </span>
                      <input type="checkbox" class="hv-switch-input" id="f_wifi_force40">
                    </label>
                    <a href="/Advanced_Wireless_Content.asp" class="hv-btn" style="text-decoration:none;">Выбрать каналы Wi-Fi</a>
                  </div>
                  <div style="font-size:11px;color:var(--storm-text-muted);line-height:1.45;margin-top:8px;">
                    В режиме ALL на 2.4 ГГц открыты каналы 1-13 (до 40 МГц + TurboQAM 256-QAM), на 5 ГГц открыты все 24 канала 80 МГц (36-64, 100-144, 149-161) и 25 каналов 20 МГц (+165) без задержек DFS/CAC <span class="storm-tip-btn" tabindex="0" role="button" aria-expanded="false" aria-label="Справка: Что такое DFS/CAC" title="DFS (Dynamic Frequency Selection) и CAC (Channel Availability Check) - обязательная 60-секундная (до 10 минут) проверка канала на метеорадары в 5 ГГц. В режиме ALL задержка отключена, автовыбор берет чистые блоки 36-48 и 149-161." data-storm-tip="DFS (Dynamic Frequency Selection) и CAC (Channel Availability Check) - обязательная 60-секундная (до 10 минут) проверка канала на метеорадары в 5 ГГц. В режиме ALL задержка отключена, автовыбор берет чистые блоки 36-48 и 149-161.">?</span>; автовыбор безопасно берет 80 МГц блоки 36-48 и 149-161. <b>Примечание:</b> ответственность за соблюдение локальных норм RF/EIRP/DFS в режиме ALL лежит на пользователе.
                  </div>
                </div>

                <div class="storm-card storm-col-6 storm-studio-compact">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Оформление STORM PRISM</div>
                    <span class="storm-badge ok">13 тем | 5 структур | 8 иконок</span>
                  </div>
                  <div id="studio_cur_summary" style="font-size:11.5px;color:var(--t-fg);margin-bottom:8px;">Тема: <b>STORM MIDNIGHT</b></div>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                    <button type="button" class="hv-btn hv-btn-primary" onclick="openStormThemeDrawer()">Настроить оформление (Ctrl+,)</button>
                    <button type="button" class="hv-btn" onclick="window.STORM_UI && window.STORM_UI.openHotkeysMap()">Горячие клавиши (F1)</button>
                  </div>
                  <div id="appearancePreview" class="hv-facet-field" aria-label="Живой предпросмотр оформления STORM PRISM">
                    <div class="storm-preview-row">
                      <span class="hv-field-label" style="font-size:11px;">Предпросмотр оформления</span>
                    </div>
                    <div class="storm-preview-btns">
                      <span class="hv-btn hv-btn-primary" style="pointer-events:none;height:26px;font-size:11px;">Основная</span>
                      <span class="hv-btn hv-btn-emerald" style="pointer-events:none;height:26px;font-size:11px;">Применить</span>
                      <span class="hv-btn hv-btn-amber" style="pointer-events:none;height:26px;font-size:11px;">Внимание</span>
                      <span class="hv-btn hv-btn-danger" style="pointer-events:none;height:26px;font-size:11px;">Сброс</span>
                    </div>
                  </div>
                </div>

                <div class="storm-card storm-col-6">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Оптимизация производительности</div>
                    <span class="storm-badge ok">2 ЯДРА ARM</span>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:8px;font-size:11px;">
                    <label class="hyp-switch-card" for="f_nettune">
                      <span class="hyp-switch-copy">
                        <span class="hyp-switch-title">Ускорение сети STORM</span>
                        <span class="hyp-switch-desc">Буферы 2 МБ, таблица conntrack 24K для 256 МБ ОЗУ, баланс IRQ/RPS по 2 ядрам ARM.</span>
                      </span>
                      <input type="checkbox" class="hv-switch-input" id="f_nettune" checked>
                    </label>
                    <div style="color:var(--storm-text-muted);line-height:1.45;">
                      Активированы скрипты JFFS, шифрованный DNS, планировщик fq_codel, VPN Director, блокировка рекламы STORM AdBlock, родные драйверы Broadcom/Quantenna 5 ГГц и модули ФС/DPI из 382.52545.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- ==================== TAB 2: VPN DIRECTOR & ADBLOCK ==================== -->
            <div id="pane_vpn_adblock" class="storm-tab-pane" role="tabpanel" aria-labelledby="tab_vpn_adblock" hidden>
              <div class="storm-grid">
                <div class="storm-card storm-col-12">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Маршрутизация VPN и защита от утечек (VPN Director / Kill Switch)</div>
                    <span id="vpndir_badge" class="storm-badge">ОТКЛЮЧЕН</span>
                  </div>
                  <div id="vpndir_tunnels" style="margin-bottom:8px;"></div>
                  <div class="hyp-switch-grid">
                    <label class="hyp-switch-card" for="f_vpndir_en">
                      <span class="hyp-switch-copy"><span class="hyp-switch-title">Включить маршрутизацию VPN Director</span><span class="hyp-switch-desc">Выборочный вывод устройств через OpenVPN 1-5, WAN или BLOCK.</span></span>
                      <input type="checkbox" class="hv-switch-input" id="f_vpndir_en">
                    </label>
                    <label class="hyp-switch-card" for="f_vpndir_ks">
                      <span class="hyp-switch-copy"><span class="hyp-switch-title">Kill Switch при обрыве VPN <span class="storm-tip-btn" tabindex="0" role="button" aria-expanded="false" aria-label="Справка: Область действия Kill Switch" title="Блокирует интернет (IPv4, IPv6, DNS 53 и DoT/DoQ 853) для клиентов из правил VPN Director при обрыве туннеля или канале BLOCK." data-storm-tip="Блокирует интернет (IPv4, IPv6, DNS 53 и DoT/DoQ 853) для клиентов из правил VPN Director при обрыве туннеля или канале BLOCK.">?</span></span><span class="hyp-switch-desc">Блокирует утечки IPv4, IPv6, DNS и DoT/DoQ без перезапуска сети.</span></span>
                      <input type="checkbox" class="hv-switch-input" id="f_vpndir_ks" checked>
                    </label>
                  </div>
                  <table class="storm-mini-table">
                    <thead>
                      <tr><th>Устройство / Правило</th><th>Источник (IP / CIDR)</th><th>Назначение</th><th>Канал</th><th>Действие</th></tr>
                    </thead>
                    <tbody id="vpndir_tbody"></tbody>
                  </table>
                  <div class="storm-inline-form">
                    <input type="text" id="vpn_add_name" placeholder="Имя устройства">
                    <input type="text" id="vpn_add_src" placeholder="192.168.1.50">
                    <input type="text" id="vpn_add_dst" placeholder="Цель (любая)" style="min-width:130px;">
                    <select id="vpn_add_iface">
                      <option value="OVPN1">OpenVPN 1</option>
                      <option value="OVPN2">OpenVPN 2</option>
                      <option value="OVPN3">OpenVPN 3</option>
                      <option value="OVPN4">OpenVPN 4</option>
                      <option value="OVPN5">OpenVPN 5</option>
                      <option value="WAN">Прямой WAN</option>
                      <option value="WAN1">Только WAN 1</option>
                      <option value="WAN2">Только WAN 2</option>
                      <option value="BLOCK">Блокировать (BLOCK)</option>
                    </select>
                    <button type="button" class="storm-btn-sm" onclick="addVpnRule()">Добавить правило</button>
                    <a href="/Advanced_OpenVPNClient_Content.asp" class="storm-btn-sm" style="text-decoration:none;">Клиенты OpenVPN</a>
                  </div>
                </div>

                <div class="storm-card storm-col-12">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">VPN Watchdog (Автовосстановление OpenVPN)</div>
                    <span id="vpn_wd_badge" class="storm-badge">ОТКЛЮЧЕН</span>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:6px;">
                    <label class="hyp-switch-card" for="f_vpn_wd_en" style="flex:1 1 320px;">
                      <span class="hyp-switch-copy"><span class="hyp-switch-title">Автовосстановление туннелей OpenVPN</span><span class="hyp-switch-desc">Статус всех активных туннелей и сбоев отображается в единой полосе выше.</span></span>
                      <input type="checkbox" class="hv-switch-input" id="f_vpn_wd_en">
                    </label>
                    <button type="button" class="storm-btn-sm" onclick="sendStormCmd('vpn_wd_check','','Запущена проверка туннелей VPN Watchdog...')">Проверить туннели</button>
                  </div>
                  <div class="storm-kv-row" style="flex-wrap:wrap;gap:10px;">
                    <label class="storm-kv-k" for="f_vpn_wd_host">Контрольный узел проверки (IP или домен)</label>
                    <input type="text" id="f_vpn_wd_host" placeholder="1.1.1.1" style="width:180px;font-family:var(--storm-mono);">
                  </div>
                  <div class="storm-kv-row" style="flex-wrap:wrap;gap:10px;">
                    <label class="storm-kv-k" for="f_vpn_wd_max">Подряд ошибок до перезапуска туннеля (2-10)</label>
                    <input type="number" id="f_vpn_wd_max" class="storm-num-center" min="2" max="10" style="width:80px !important;">
                  </div>
                  <div id="vpn_wd_meta" class="storm-meta-line">Последняя проверка: -- | Восстановлений: 0</div>
                </div>

                <div class="storm-card storm-col-12">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">STORM AdBlock - сетевая блокировка рекламы и трекеров</div>
                    <span id="adblock_badge" class="storm-badge">ОТКЛЮЧЕН</span>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
                    <label class="hyp-switch-card" for="f_adblock_en" style="flex:1 1 320px;">
                      <span class="hyp-switch-copy"><span class="hyp-switch-title">Включить блокировку рекламы STORM AdBlock</span><span class="hyp-switch-desc">DNS-фильтрация IPv4 и IPv6 (0.0.0.0 и ::) для всей сети.</span></span>
                      <input type="checkbox" class="hv-switch-input" id="f_adblock_en">
                    </label>
                    <button type="button" class="storm-btn-sm" onclick="sendStormCmd('adblock_update','','Запущено обновление базы STORM AdBlock...')">Обновить базу сейчас</button>
                  </div>
                  <div class="storm-kv-row">
                    <label class="storm-kv-k" for="f_adblock_prof">Уровень фильтрации (с учетом 256 МБ ОЗУ)</label>
                    <select id="f_adblock_prof" style="max-width:290px;">
                      <option value="lite">Легкий (до 25 000 доменов)</option>
                      <option value="balanced">Сбалансированный (до 55 000 доменов)</option>
                      <option value="strict">Строгий (до 85 000 доменов)</option>
                    </select>
                  </div>
                  <div class="storm-chip-editor">
                    <div class="storm-chip-editor-hdr">
                      <span class="storm-kv-k" style="font-weight:700;">Белый список (исключения)</span>
                    </div>
                    <div id="ab_wl_chips" class="storm-chip-list"></div>
                    <div class="storm-inline-form" style="margin-top:0;">
                      <input type="text" id="ab_wl_input" placeholder="например ya.ru или partner.example.com" style="font-family:var(--storm-mono);" onkeydown="if(event.key==='Enter'){event.preventDefault();addAdblockDomain('wl');}">
                      <button type="button" class="storm-btn-sm" onclick="addAdblockDomain('wl')">Добавить</button>
                    </div>
                  </div>
                  <div class="storm-chip-editor">
                    <div class="storm-chip-editor-hdr">
                      <span class="storm-kv-k" style="font-weight:700;">Черный список (ручная блокировка)</span>
                    </div>
                    <div id="ab_bl_chips" class="storm-chip-list"></div>
                    <div class="storm-inline-form" style="margin-top:0;">
                      <input type="text" id="ab_bl_input" placeholder="например tracker.example.com" style="font-family:var(--storm-mono);" onkeydown="if(event.key==='Enter'){event.preventDefault();addAdblockDomain('bl');}">
                      <button type="button" class="storm-btn-sm" onclick="addAdblockDomain('bl')">Добавить</button>
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:6px 0;">
                    <label class="hyp-switch-card" for="f_adblock_stats" style="flex:1 1 320px;">
                      <span class="hyp-switch-copy"><span class="hyp-switch-title">Статистика заблокированных доменов (только ОЗУ)</span><span class="hyp-switch-desc">Ограниченный журнал в /tmp до 256 КБ без износа флеш-памяти.</span></span>
                      <input type="checkbox" class="hv-switch-input" id="f_adblock_stats">
                    </label>
                    <button type="button" class="storm-btn-sm" onclick="sendStormCmd('adblock_stats','','Обновление статистики блокировок...')">Обновить статистику</button>
                  </div>
                  <div id="adblock_meta" class="storm-meta-line"></div>
                  <div class="storm-ab-top-wrap">
                    <div class="storm-ab-top-title">Топ заблокированных доменов</div>
                    <div class="storm-table-scroll">
                      <table class="storm-mini-table">
                        <thead>
                          <tr><th>Домен</th><th>Блокировок</th><th>Действие</th></tr>
                        </thead>
                        <tbody id="adblock_top_tbody"></tbody>
                      </table>
                    </div>
                  </div>
                </div>

                <div class="storm-card storm-col-12">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Шифрованный DNS (DNS-over-TLS / Stubby) в 1 клик <span class="storm-tip-btn" tabindex="0" role="button" aria-expanded="false" aria-label="Справка: Профили DoT (DNS-over-TLS)" title="Шифрует DNS-запросы по TLS порт 853, скрывая историю открываемых сайтов от провайдера. Cloudflare - минимальный пинг, AdGuard - фильтрация рекламы, Quad9 - защита от вредоносных доменов, NextDNS/Google - облачные профили." data-storm-tip="Шифрует DNS-запросы по TLS порт 853, скрывая историю открываемых сайтов от провайдера. Cloudflare - минимальный пинг, AdGuard - фильтрация рекламы, Quad9 - защита от вредоносных доменов, NextDNS/Google - облачные профили.">?</span></div>
                    <span class="storm-badge ok">TLS 1.3 / ПОРТ 853</span>
                  </div>
                  <div id="dot_preset_grid" class="storm-dot-grid"></div>
                </div>
              </div>
            </div>

            <!-- ==================== TAB 3: GAME BOOST & SPEEDTEST ==================== -->
            <div id="pane_game_speed" class="storm-tab-pane" role="tabpanel" aria-labelledby="tab_game_speed" hidden>
              <div class="storm-grid">
                <div class="storm-card storm-col-12">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Встроенный Speedtest (прямой замер каналов WAN1 и WAN2)</div>
                    <span id="speed_badge" class="storm-badge ok">ГОТОВ</span>
                  </div>
                  <div class="storm-speed-grid">
                    <div class="storm-speed-metric"><div class="storm-speed-val storm-c-cyan" id="sp_dl">--</div><div class="storm-speed-lbl">Загрузка</div></div>
                    <div class="storm-speed-metric"><div class="storm-speed-val storm-c-violet" id="sp_ul">--</div><div class="storm-speed-lbl">Отдача</div></div>
                    <div class="storm-speed-metric"><div class="storm-speed-val storm-c-ok" id="sp_png">--</div><div class="storm-speed-lbl">Пинг</div></div>
                    <div class="storm-speed-metric"><div class="storm-speed-val storm-c-warn" id="sp_jit">--</div><div class="storm-speed-lbl">Джиттер</div></div>
                  </div>
                  <div class="storm-chart-wrap" style="height:105px;">
                    <svg id="speed_hist_svg" viewBox="0 0 560 100" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="История замеров скорости интернета"></svg>
                  </div>
                  <div style="display:flex;gap:14px;margin-top:5px;font-size:10.5px;color:var(--storm-text-muted);font-family:var(--storm-mono);"><span><b style="color:var(--ico-cyan, #06b6d4);">&#9679;</b> Загрузка (Download)</span><span><b style="color:var(--ico-violet, #a78bfa);">&#9679;</b> Отдача (Upload)</span></div>
                  <div class="storm-inline-form">
                    <select id="sp_target" style="max-width:210px;">
                      <option value="auto">Авто (активный канал)</option>
                      <option value="wan0">Только Основной WAN (Линия 1)</option>
                      <option value="wan1">Только Второй WAN / 4G (Линия 2)</option>
                    </select>
                    <button type="button" class="storm-btn-sm" onclick="sendStormCmd('speedtest', document.getElementById('sp_target').value, 'Запущен тест скорости канала...')">Запустить тест скорости</button>
                  </div>
                </div>

                <div class="storm-card storm-col-12">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Игровой ускоритель и снижение задержек (DSCP + fq_codel)</div>
                    <span id="game_badge" class="storm-badge">ШТАТНЫЙ РЕЖИМ</span>
                  </div>
                  <div class="hyp-switch-grid">
                    <label class="hyp-switch-card" for="f_game_en">
                      <span class="hyp-switch-copy"><span class="hyp-switch-title">Игровой приоритет DSCP EF/CS4 <span class="storm-tip-btn" tabindex="0" role="button" aria-expanded="false" aria-label="Справка: Маркировка DSCP EF/CS4" title="EF назначается трафику указанных игровых IP/MAC, CS4 - игровым UDP-портам (3074, 3478-3480, 27015-27050, 7777-7784)." data-storm-tip="EF назначается трафику указанных игровых IP/MAC, CS4 - игровым UDP-портам (3074, 3478-3480, 27015-27050, 7777-7784).">?</span></span><span class="hyp-switch-desc">Приоритезация пакетов игровых ПК и консолей.</span></span>
                      <input type="checkbox" class="hv-switch-input" id="f_game_en">
                    </label>
                    <label class="hyp-switch-card" for="f_game_fq">
                      <span class="hyp-switch-copy"><span class="hyp-switch-title">Anti-Bufferbloat (fq_codel) <span class="storm-tip-btn" tabindex="0" role="button" aria-expanded="false" aria-label="Справка: Компромисс CTF+FA и fq_codel" title="Устраняет скачки пинга под нагрузкой, но отключает аппаратный NAT CTF+FA и требует перезагрузки." data-storm-tip="Устраняет скачки пинга под нагрузкой, но отключает аппаратный NAT CTF+FA и требует перезагрузки.">?</span></span><span class="hyp-switch-desc">Стабильный пинг под нагрузкой (потолок ~350-450 Мбит/с).</span></span>
                      <input type="checkbox" class="hv-switch-input" id="f_game_fq">
                    </label>
                  </div>
                  <div class="storm-inline-warn" role="note" style="margin:6px 0 8px 0;padding:8px 11px;border-radius:6px;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.42);font-size:11px;line-height:1.45;">
                    <b>Важно о скорости и пинге:</b> включение <b>fq_codel</b> отключает аппаратное ускорение NAT (<b>CTF+FA</b>) и требует перезагрузки роутера - это убирает скачки пинга под загрузкой, но снижает потолок скорости по проводу до возможностей процессора (~350-450 Мбит/с). При активном CTF+FA маркировка <b>DSCP EF/CS4</b> обходится для ускоренных соединений.
                  </div>
                  <div class="storm-kv-row">
                    <label class="storm-kv-k" for="f_game_devs">IP или MAC игровых ПК и консолей (через запятую)</label>
                    <input type="text" id="f_game_devs" placeholder="192.168.1.50, 192.168.1.55" style="width:260px;font-family:var(--storm-mono);">
                  </div>
                  <div class="storm-kv-row" style="border-bottom:none;padding-bottom:0;">
                    <label class="storm-kv-k" for="f_game_up">Ограничение отдачи для Anti-Bufferbloat (Мбит/с, 0 = авто)</label>
                    <input type="number" id="f_game_up" class="storm-num-center" min="0" max="1000" style="width:90px !important;">
                  </div>
                </div>

                <div class="storm-card storm-col-12">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Open NAT - готовые профили игровых портов в 1 клик <span class="storm-tip-btn" tabindex="0" role="button" aria-expanded="false" aria-label="Справка: Open NAT (игровой проброс портов)" title="Автоматически добавляет DNAT-правила в цепочку STORM_OPENNAT для выбранного локального IPv4 (PS5, Xbox, Steam, CS2, Dota 2 и др.), обеспечивая NAT Type Open / Type 2. Работает независимо от переключателя DSCP и полностью совместим с аппаратным ускорением CTF+FA." data-storm-tip="Автоматически добавляет DNAT-правила в цепочку STORM_OPENNAT для выбранного локального IPv4 (PS5, Xbox, Steam, CS2, Dota 2 и др.), обеспечивая NAT Type Open / Type 2. Работает независимо от переключателя DSCP и полностью совместим с аппаратным ускорением CTF+FA.">?</span></div>
                    <span class="storm-badge ok">ROG / ASUS 388</span>
                  </div>
                  <div class="storm-inline-form" style="margin-top:0;margin-bottom:8px;">
                    <span style="font-size:11px;font-weight:700;color:var(--storm-text-muted);">IP устройства для проброса:</span>
                    <input type="text" id="nat_target_ip" value="192.168.1.50" placeholder="192.168.1.50" style="max-width:170px;font-family:var(--storm-mono);">
                    <span style="font-size:10.5px;color:var(--storm-text-muted);">Работает независимо от DSCP/fq_codel (аппаратный NAT CTF+FA остаётся активным).</span>
                  </div>
                  <div id="opennat_grid" class="storm-nat-grid"></div>
                  <table class="storm-mini-table">
                    <thead><tr><th>Профиль Open NAT</th><th>Локальный IP</th><th>Действие</th></tr></thead>
                    <tbody id="opennat_tbody"></tbody>
                  </table>
                </div>
              </div>
            </div>

            <!-- ==================== TAB 4: IOT, STEALTH LED & CLIENTS ==================== -->
            <div id="pane_iot_led" class="storm-tab-pane" role="tabpanel" aria-labelledby="tab_iot_led" hidden>
              <div class="storm-grid">
                <div class="storm-card storm-col-6">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Мастер изолированной IoT-сети (Guest Pro)</div>
                    <span id="iot_badge" class="storm-badge">ОТКЛЮЧЕНА</span>
                  </div>
                  <label class="hyp-switch-card" for="f_iot_en" style="margin-bottom:6px;">
                    <span class="hyp-switch-copy"><span class="hyp-switch-title">Изолированная сеть IoT (2.4 ГГц)</span><span class="hyp-switch-desc">Изоляция умного дома и камер от LAN (L2/L3 + IPv6).</span></span>
                    <input type="checkbox" class="hv-switch-input" id="f_iot_en">
                  </label>
                  <div class="storm-kv-row"><label class="storm-kv-k" for="f_iot_ssid">Имя сети (SSID)</label><input type="text" id="f_iot_ssid" style="width:170px;"></div>
                  <div class="storm-kv-row"><label class="storm-kv-k" for="f_iot_key">Пароль Wi-Fi (WPA2)</label><input type="password" id="f_iot_key" autocomplete="off" placeholder="Минимум 8 символов" style="width:170px;"></div>
                  <div class="storm-kv-row"><label class="storm-kv-k" for="f_iot_bw">Лимит скорости (Мбит/с, 0 = без лимита) <span class="storm-tip-btn" tabindex="0" role="button" aria-expanded="false" aria-label="Справка: Лимит скорости IoT" title="Ограничивает суммарную пропускную способность гостевой сети IoT (2.4 ГГц) через HTB qdisc. Значение 0 полностью отключает ограничение скорости." data-storm-tip="Ограничивает суммарную пропускную способность гостевой сети IoT (2.4 ГГц) через HTB qdisc. Значение 0 полностью отключает ограничение скорости.">?</span></label><input type="number" id="f_iot_bw" class="storm-num-center" min="0" max="300" style="width:80px !important;"></div>
                  <div style="font-size:10.5px;color:var(--storm-text-muted);margin:6px 0;">Полная изоляция умных устройств и камер от основной локальной сети и друг от друга. Кнопка ниже сохраняет только параметры этой карточки IoT.</div>
                  <button type="button" class="storm-btn-sm" onclick="saveIotWifiOnly()">Применить только Wi-Fi IoT</button>
                </div>

                <div class="storm-card storm-col-6">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Ночной режим светодиодов (Stealth LED)</div>
                    <span id="led_badge" class="storm-badge ok">ДИОДЫ ВКЛЮЧЕНЫ</span>
                  </div>
                  <label class="hyp-switch-card" for="f_led_sched" style="margin-bottom:6px;">
                    <span class="hyp-switch-copy"><span class="hyp-switch-title">Ночное отключение светодиодов по расписанию</span><span class="hyp-switch-desc">Управляет индикаторами Broadcom и 5 ГГц Quantenna.</span></span>
                    <input type="checkbox" class="hv-switch-input" id="f_led_sched">
                  </label>
                  <div class="storm-kv-row"><label class="storm-kv-k" for="f_led_off">Выключать в (час 0-23)</label><input type="number" id="f_led_off" class="storm-num-center" min="0" max="23" style="width:72px !important;"></div>
                  <div class="storm-kv-row"><label class="storm-kv-k" for="f_led_on">Включать в (час 0-23)</label><input type="number" id="f_led_on" class="storm-num-center" min="0" max="23" style="width:72px !important;"></div>
                  <div class="storm-preset-bar hyp-option-grid hyp-option-grid-3" style="margin-top:8px;">
                    <button type="button" class="storm-btn-sm" onclick="sendStormCmd('led_toggle','off','Все светодиоды RT-AC87U выключены')">Выключить сейчас</button>
                    <button type="button" class="storm-btn-sm" onclick="sendStormCmd('led_toggle','on','Светодиоды RT-AC87U включены')">Включить сейчас</button>
                    <button type="button" class="storm-btn-sm" onclick="sendStormCmd('led_toggle','auto','Режим LED возвращен к расписанию')">По расписанию</button>
                  </div>
                </div>

                <div class="storm-card storm-col-12">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Устройства сети - Wake-on-LAN, пауза и мгновенная блокировка</div>
                    <button type="button" class="storm-btn-sm" onclick="sendStormCmd('clients_refresh','','Обновляем список устройств...')">Обновить список</button>
                  </div>
                  <div class="storm-table-scroll">
                    <table class="storm-mini-table">
                      <thead>
                        <tr><th>Устройство / MAC</th><th>IP-адрес</th><th>Диапазон</th><th>Статус</th><th>Управление</th></tr>
                      </thead>
                      <tbody id="clients_tbody"></tbody>
                    </table>
                  </div>
                </div>

                <div class="storm-card storm-col-12">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Wake-on-LAN - Сохранённые офлайн-устройства</div>
                    <span id="wol_last_badge" class="storm-badge">СИГНАЛОВ НЕ БЫЛО</span>
                  </div>
                  <div class="storm-inline-form" style="margin-top:0;margin-bottom:8px;">
                    <input type="text" id="wol_add_name" aria-label="Название ПК или NAS для Wake-on-LAN" placeholder="Название ПК или NAS">
                    <input type="text" id="wol_add_mac" aria-label="MAC-адрес устройства для Wake-on-LAN" placeholder="AA:BB:CC:DD:EE:FF" style="font-family:var(--storm-mono);" onkeydown="if(event.key==='Enter'){event.preventDefault();addWolHost();}">
                    <button type="button" class="storm-btn-sm" onclick="addWolHost()">Добавить ПК</button>
                  </div>
                  <div class="storm-table-scroll">
                    <table class="storm-mini-table">
                      <thead>
                        <tr><th>Название ПК</th><th>MAC-адрес</th><th>Действие</th></tr>
                      </thead>
                      <tbody id="wol_tbody"></tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            <!-- ==================== TAB 5: DIAGNOSTICS ==================== -->
            <div id="pane_diagnostics" class="storm-tab-pane" role="tabpanel" aria-labelledby="tab_diagnostics" hidden>
              <div class="storm-grid">
                <div class="storm-card storm-col-12">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Диагностика сети нового поколения (Ping / Потери / MTU / Dual WAN)</div>
                    <span id="diag_badge" class="storm-badge ok">ГОТОВ</span>
                  </div>
                  <div class="storm-inline-form" style="margin-top:0;">
                    <input type="text" id="dg_host" aria-label="Адрес или домен для диагностики сети" value="1.1.1.1" placeholder="Адрес или домен (1.1.1.1, ya.ru)" style="font-family:var(--storm-mono);">
                    <button type="button" class="storm-btn-sm" onclick="document.getElementById('dg_host').value='1.1.1.1'">1.1.1.1</button>
                    <button type="button" class="storm-btn-sm" onclick="document.getElementById('dg_host').value='8.8.8.8'">8.8.8.8</button>
                    <button type="button" class="storm-btn-sm" onclick="document.getElementById('dg_host').value='ya.ru'">ya.ru</button>
                    <button type="button" class="storm-btn-sm" onclick="sendStormCmd('diag', document.getElementById('dg_host').value, 'Запущена полная диагностика канала...')">Запустить проверку</button>
                    <button type="button" class="storm-btn-sm" onclick="sendStormCmd('diag_bundle', '', 'Собираем обезличенный RMA-архив диагностики...')">Собрать RMA-архив</button>
                    <a id="rma_bundle_dl" href="/storm_rma_bundle.tar.gz" class="storm-btn-sm" style="display:none;text-decoration:none;" download="storm_rma_bundle.tar.gz">Скачать RMA (.tar.gz)</a>
                  </div>
                  <div class="storm-speed-grid" style="margin-top:10px;">
                    <div class="storm-speed-metric"><div class="storm-speed-val storm-c-ok" id="dg_ping">--</div><div class="storm-speed-lbl">Средний пинг</div></div>
                    <div class="storm-speed-metric"><div class="storm-speed-val storm-c-warn" id="dg_loss">--</div><div class="storm-speed-lbl">Потери пакетов</div></div>
                    <div class="storm-speed-metric"><div class="storm-speed-val storm-c-cyan" id="dg_mtu">--</div><div class="storm-speed-lbl">Оптимальный MTU</div></div>
                    <div class="storm-speed-metric"><div class="storm-speed-val" id="dg_wan" style="font-size:12px;line-height:1.4;color:var(--storm-text);">--</div><div class="storm-speed-lbl">DNS и каналы WAN</div></div>
                  </div>
                  <div id="dg_console" class="storm-console-box">Нажмите Запустить проверку для анализа задержек, потерь, оптимального MTU и состояния каналов WAN1/WAN2.</div>
                </div>

                <div class="storm-card storm-col-6">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Telegram-уведомления (STORM Alerts)</div>
                    <span id="tg_badge" class="storm-badge">ОТКЛЮЧЕНЫ</span>
                  </div>
                  <label class="hyp-switch-card" for="f_tg_en" style="margin-bottom:6px;">
                    <span class="hyp-switch-copy"><span class="hyp-switch-title">Уведомления в Telegram</span><span class="hyp-switch-desc">Защищённая отправка через TLS и временный конфиг 0600.</span></span>
                    <input type="checkbox" class="hv-switch-input" id="f_tg_en">
                  </label>
                  <div class="storm-field-stack" style="margin-top:8px;">
                    <label class="storm-kv-k" for="f_tg_token">Токен бота Telegram (хранится локально в NVRAM)</label>
                    <input type="password" id="f_tg_token" autocomplete="off" placeholder="Токен бота (123456:ABC...)" style="font-family:var(--storm-mono);">
                  </div>
                  <div class="storm-field-stack">
                    <label class="storm-kv-k" for="f_tg_chat">Идентификатор чата (Chat ID)</label>
                    <input type="text" id="f_tg_chat" placeholder="Chat ID (например 123456789)" style="font-family:var(--storm-mono);">
                  </div>
                  <div class="storm-alert-events">
                    <label><input type="checkbox" id="f_tg_ev_boot" checked> Запуск роутера, автооткат и плановая перезагрузка</label>
                    <label><input type="checkbox" id="f_tg_ev_wan" checked> Переключение и обрыв каналов Dual WAN</label>
                    <label><input type="checkbox" id="f_tg_ev_temp" checked> Предупреждение и троттлинг Thermal Guard</label>
                    <label><input type="checkbox" id="f_tg_ev_vpn" checked> Перезапуск туннеля VPN Watchdog</label>
                    <label><input type="checkbox" id="f_tg_ev_mac"> Подключение нового неизвестного устройства</label>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="storm-btn-sm" onclick="sendStormCmd('alert_test','','Отправка тестового уведомления в Telegram...')">Отправить тест</button>
                  </div>
                  <div id="tg_meta" class="storm-meta-line">Токен: Не задан | Последнее событие: -- | Статус: Ожидание</div>
                </div>

                <div class="storm-card storm-col-6">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Умная ночная перезагрузка</div>
                    <span id="reboot_badge" class="storm-badge">ОТКЛЮЧЕНА</span>
                  </div>
                  <label class="hyp-switch-card" for="f_reboot_en" style="margin-bottom:6px;">
                    <span class="hyp-switch-copy"><span class="hyp-switch-title">Умная плановая перезагрузка</span><span class="hyp-switch-desc">Откладывается, если трафик WAN превышает порог простоя.</span></span>
                    <input type="checkbox" class="hv-switch-input" id="f_reboot_en">
                  </label>
                  <div class="storm-kv-row" style="flex-wrap:wrap;gap:8px;">
                    <label class="storm-kv-k" for="f_reboot_days">Дни недели</label>
                    <select id="f_reboot_days" style="max-width:210px;">
                      <option value="*">Ежедневно</option>
                      <option value="0">Воскресенье</option>
                      <option value="1">Понедельник</option>
                      <option value="3">Среда</option>
                      <option value="6">Суббота</option>
                      <option value="1,4">Понедельник и четверг</option>
                      <option value="0,3">Воскресенье и среда</option>
                    </select>
                  </div>
                  <div class="storm-kv-row" style="flex-wrap:wrap;gap:8px;">
                    <label class="storm-kv-k" for="f_reboot_hour">Время запуска (Часы : Минуты)</label>
                    <div class="storm-time-pair">
                      <input type="number" id="f_reboot_hour" class="storm-num-center" min="0" max="23" aria-label="Час перезагрузки" style="width:62px !important;">
                      <span style="font-weight:800;color:var(--storm-text);">:</span>
                      <input type="number" id="f_reboot_min" class="storm-num-center" min="0" max="59" aria-label="Минуты перезагрузки" style="width:62px !important;">
                    </div>
                  </div>
                  <div class="storm-kv-row" style="flex-wrap:wrap;gap:8px;border-bottom:none;padding-bottom:2px;">
                    <label class="storm-kv-k" for="f_reboot_idle">Порог простоя (КБ/с, 0 = перезагружать всегда)</label>
                    <input type="number" id="f_reboot_idle" class="storm-num-center" min="0" max="50000" style="width:94px !important;">
                  </div>
                  <div style="font-size:11px;color:var(--storm-text-muted);line-height:1.45;margin-top:8px;">
                    Перед перезагрузкой роутер измеряет трафик WAN в течение 5 секунд. Если идет активная загрузка выше порога, перезагрузка безопасно откладывается.
                  </div>
                  <div id="reboot_meta" class="storm-meta-line">Последняя проверка: -- | Статус: Ожидание</div>
                </div>

                <div class="storm-card storm-col-12">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Экспорт и импорт профиля STORM (JSON)</div>
                    <span class="storm-badge ok">50 ПАРАМЕТРОВ</span>
                  </div>
                  <div style="font-size:11px;color:var(--storm-text-muted);line-height:1.45;">
                    Сохраняет все настройки STORM Center в компактный JSON-файл. Секретные ключи (токен Telegram и пароль Wi-Fi IoT) не включаются в экспорт ради безопасности.
                  </div>
                  <div class="storm-profile-actions">
                    <button type="button" class="storm-btn-sm" onclick="exportStormProfile()">Экспортировать профиль (.json)</button>
                    <button type="button" class="storm-btn-sm" onclick="document.getElementById('f_profile_import').click()">Импортировать профиль (.json)</button>
                    <input type="file" id="f_profile_import" accept=".json,application/json" style="display:none;" onchange="importStormProfile(this)">
                  </div>
                  <div id="profile_io_status" class="storm-profile-status">Готово к экспорту или импорту конфигурации STORM Center (формат storm-rt87u-profile/1 или ecosystem_profile.json).</div>
                </div>

                <div class="storm-card storm-col-12">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Быстрые переходы по разделам маршрутизатора</div>
                    <span class="storm-badge">3-СТРОЧНАЯ СЕТКА ИКОНОК</span>
                  </div>
                  <div id="storm_quick_grid" class="hv-icon-grid" role="navigation" aria-label="Быстрые переходы по разделам маршрутизатора">
                    <a class="hv-facet-field hv-icon-tile" href="/index.asp" style="text-decoration:none;">
                      <span class="hv-icon-well"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="var(--ico-sky, #38bdf8)"/><path d="M3.5 9h17M3.5 15h17" stroke="var(--ico-cyan, #22d3ee)"/><ellipse cx="12" cy="12" rx="4" ry="9" stroke="var(--ico-indigo, #818cf8)"/></svg></span>
                      <span class="hv-icon-label-slot"><span class="hv-icon-label">Карта сети маршрутизатора</span></span>
                    </a>
                    <a class="hv-facet-field hv-icon-tile" href="/TrafficAnalyzer_Statistic.asp" style="text-decoration:none;">
                      <span class="hv-icon-well"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19h16" stroke="var(--ico-violet, #c084fc)"/><rect x="5" y="11" width="3" height="8" rx="1" fill="var(--ico-cyan, #22d3ee)" stroke="var(--ico-cyan, #22d3ee)"/><rect x="10.5" y="7" width="3" height="12" rx="1" fill="var(--ico-violet, #c084fc)" stroke="var(--ico-violet, #c084fc)"/><rect x="16" y="4" width="3" height="15" rx="1" fill="var(--ico-pink, #f472b6)" stroke="var(--ico-pink, #f472b6)"/></svg></span>
                      <span class="hv-icon-label-slot"><span class="hv-icon-label">Анализатор сетевого трафика</span></span>
                    </a>
                    <a class="hv-facet-field hv-icon-tile" href="/Advanced_Wireless_Content.asp" style="text-decoration:none;">
                      <span class="hv-icon-well"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9.5a13 13 0 0 1 18 0" stroke="var(--ico-emerald, #34d399)"/><path d="M6.5 13a8.5 8.5 0 0 1 11 0" stroke="var(--ico-cyan, #22d3ee)"/><path d="M10 16.5a4 4 0 0 1 4 0" stroke="var(--ico-sky, #38bdf8)"/><circle cx="12" cy="19.5" r="1.4" fill="var(--ico-amber, #fbbf24)"/></svg></span>
                      <span class="hv-icon-label-slot"><span class="hv-icon-label">Настройки Wi-Fi 2.4 и 5 ГГц</span></span>
                    </a>
                    <a class="hv-facet-field hv-icon-tile" href="/Main_LogStatus_Content.asp" style="text-decoration:none;">
                      <span class="hv-icon-well"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2" stroke="var(--ico-amber, #fbbf24)"/><line x1="8" y1="8" x2="16" y2="8" stroke="var(--ico-orange, #fb923c)"/><line x1="8" y1="12" x2="16" y2="12" stroke="var(--ico-cyan, #22d3ee)"/><line x1="8" y1="16" x2="13" y2="16" stroke="var(--ico-emerald, #34d399)"/></svg></span>
                      <span class="hv-icon-label-slot"><span class="hv-icon-label">Журнал событий системы</span></span>
                    </a>
                    <a class="hv-facet-field hv-icon-tile" href="/Advanced_WANPort_Content.asp" style="text-decoration:none;">
                      <span class="hv-icon-well"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7" stroke="var(--ico-teal, #2dd4bf)"/><polyline points="11 7 17 7 17 13" stroke="var(--ico-emerald, #34d399)"/><path d="M17 17H7V7" stroke="var(--ico-sky, #38bdf8)"/></svg></span>
                      <span class="hv-icon-label-slot"><span class="hv-icon-label">Параметры Dual WAN</span></span>
                    </a>
                    <a class="hv-facet-field hv-icon-tile" href="/Advanced_OpenVPNClient_Content.asp" style="text-decoration:none;">
                      <span class="hv-icon-well"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2L4 5v6c0 5.2 3.4 9.8 8 11 4.6-1.2 8-5.8 8-11V5l-8-3z" fill="var(--ico-teal, #2dd4bf)" fill-opacity="0.18" stroke="var(--ico-teal, #2dd4bf)"/><rect x="9.5" y="11" width="5" height="4.5" rx="1" stroke="var(--ico-amber, #fbbf24)"/><path d="M10.5 11V9.5a1.5 1.5 0 0 1 3 0V11" stroke="var(--ico-cyan, #22d3ee)"/></svg></span>
                      <span class="hv-icon-label-slot"><span class="hv-icon-label">Клиенты OpenVPN</span></span>
                    </a>
                  </div>
                </div>

                <div class="storm-card storm-col-6">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">Инструкция по настройке и восстановлению</div>
                    <span class="storm-badge">СПРАВКА STORM</span>
                  </div>
                  <div class="guide-shell">
                    <div class="hv-facet-field guide-item">
                      <span class="guide-pin">1</span>
                      <div class="guide-box"><span class="hv-field-label">Безопасный разгон:</span> DDR3 всегда зафиксирована на 800 МГц. Профиль 1400 МГц требует внешнего USB-охлаждения; при зависании за 90 секунд роутер автоматически откатится на 1000 МГц.</div>
                    </div>
                    <div class="hv-facet-field guide-item">
                      <span class="guide-pin">2</span>
                      <div class="guide-box"><span class="hv-field-label">VPN Director и Kill Switch:</span> Защищает выбранные устройства от утечек IPv4, IPv6, DNS и DoT/DoQ (TCP/UDP 853) при разрыве OpenVPN без перезапуска межсетевого экрана.</div>
                    </div>
                    <div class="hv-facet-field guide-item">
                      <span class="guide-pin">3</span>
                      <div class="guide-box"><span class="hv-field-label">Откат и RMA-диагностика:</span> Перед переходом на стоковую прошивку ASUS выберите профиль 1000 МГц. Архив диагностики автоматически вырезает все пароли, токены и закрытые ключи PEM.</div>
                    </div>
                  </div>
                </div>

                <div class="storm-card storm-col-6">
                  <div class="storm-card-hdr">
                    <div class="storm-card-title">О программе STORM ASUS RT-87U</div>
                    <span class="storm-version-badge">1.0.38</span>
                  </div>
                  <div style="font-size:11.5px;color:var(--muted);line-height:1.45;">
                    Кастомная прошивка для маршрутизатора ASUS RT-AC87U на ядре Linux 2.6.36.4brcmarm (STORM OS 384.13_10 + проверенные блобы 382.52545 + дизайн-система STORM PRISM).
                  </div>
                  <div class="storm-about-kpi-grid">
                    <div class="hv-facet-field storm-about-kpi"><span class="hv-field-label" style="font-size:10.5px;">Процессор</span><span class="storm-about-kpi-v">BCM4709 ARMv7</span></div>
                    <div class="hv-facet-field storm-about-kpi"><span class="hv-field-label" style="font-size:10.5px;">Память DDR3</span><span class="storm-about-kpi-v">256 МБ / 800 МГц</span></div>
                    <div class="hv-facet-field storm-about-kpi"><span class="hv-field-label" style="font-size:10.5px;">Радио 5 ГГц</span><span class="storm-about-kpi-v">Quantenna QSR1000</span></div>
                    <div class="hv-facet-field storm-about-kpi"><span class="hv-field-label" style="font-size:10.5px;">Дизайн</span><span class="storm-about-kpi-v">STORM PRISM</span></div>
                    <div class="hv-facet-field storm-about-kpi"><span class="hv-field-label" style="font-size:10.5px;">Темы и акценты</span><span class="storm-about-kpi-v">13 тем / 13 акцентов</span></div>
                    <div class="hv-facet-field storm-about-kpi"><span class="hv-field-label" style="font-size:10.5px;">Экосистема</span><span class="storm-about-kpi-v">STORM TEAM</span></div>
                  </div>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">
                    <a href="https://stormgamesworld.ru/programs?repo=STORM_ASUS_RT_87U" target="_blank" rel="noopener noreferrer" class="hv-btn hv-btn-primary" style="text-decoration:none;">STORM GAMES WORLD</a>
                    <a href="https://github.com/ReiKatari/STORM_ASUS_RT_87U" target="_blank" rel="noopener noreferrer" class="hv-btn" style="text-decoration:none;">GitHub</a>
                  </div>
                </div>
              </div>
            </div>

            <div id="storm_dirty_bar" class="storm-dirty-bar" role="region" aria-label="Несохраненные изменения" aria-live="polite" hidden>
              <div class="storm-dirty-info">
                <span class="storm-dirty-title">Есть несохраненные изменения</span>
                <span id="storm_dirty_badge" class="storm-badge ok">Применится без перезагрузки</span>
              </div>
              <div class="storm-dirty-actions">
                <button type="button" class="storm-btn-sm" onclick="discardStormChanges()">Отменить</button>
                <button type="button" id="btn_storm_apply_all" class="storm-btn" onclick="saveStormSettings(false, false)">Сохранить изменения</button>
              </div>
            </div>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</form>
<div id="footer"></div>
</body>
</html>
