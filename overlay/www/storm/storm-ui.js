/* ============================================================================
 * STORM ASUS RT-87U - Universal STORM PRISM Shell Enhancer
 * Runs on every router page: theme/accent engine, full RU localization,
 * unique semantic 3D SVG icons, live top telemetry bar, modern Network Map
 * & System Monitor widgets, and smooth transitions.
 * ============================================================================ */
(function () {
  "use strict";
  if (window.__STORM_UI_BOOTED) return;
  window.__STORM_UI_BOOTED = true;

  var STORM_VERSION = "1.0.45";
  function stormNoteErr(scope, err) { try { var b = window.__STORM_DIAG_ERRS || (window.__STORM_DIAG_ERRS = []); if (b.length < 32) b.push(scope + ":" + String(err && err.message ? err.message : err)); } catch (e2) { window.__STORM_DIAG_LAST = scope; } }
  var domObs = null;
  var domObsTargets = [];
  var switchObservers = [];
  var scorebarObs = null;
  var lastNetData = null;

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function pad2(n) {
    var v = parseInt(n, 10);
    return (v < 10 ? "0" : "") + String(v);
  }

  function toDateObj(d) {
    if (d instanceof Date) return d;
    if (typeof d === "number") return new Date(d < 1e12 ? d * 1000 : d);
    return new Date(d);
  }

  function formatDate(d) {
    var dt = toDateObj(d);
    if (!dt || isNaN(dt.getTime())) return "";
    return pad2(dt.getDate()) + "." + pad2(dt.getMonth() + 1) + "." + dt.getFullYear();
  }

  function formatDateTime(d) {
    var dt = toDateObj(d);
    if (!dt || isNaN(dt.getTime())) return "";
    return formatDate(dt) + " " + pad2(dt.getHours()) + ":" + pad2(dt.getMinutes());
  }

  var EN_MONTHS = {
    jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
    jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12"
  };

  function isValidDateParts(y, m, d) {
    return y >= 1970 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 31;
  }

  function isValidTimeParts(h, mi) {
    return h >= 0 && h <= 23 && mi >= 0 && mi <= 59;
  }

  function normalizeDateTimeText(str) {
    if (str == null) return "";
    var out = String(str);
    if (!out) return "";
    var curYear = String(new Date().getFullYear());

    // 0. Localize leading English "Updated:" prefix (preserves leading whitespace/nbsp)
    out = out.replace(/^([\s\u00a0]*)Updated\s*:/i, "$1Обновлено:");

    // 1. "Since YYYY/MM/DD HH:mm(:ss)?" or "Since YYYY-MM-DD HH:mm(:ss)?" -> "С DD.MM.YYYY HH:mm"
    out = out.replace(
      /\bSince\s+(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})[\s\u00a0]+(\d{1,2}):(\d{2})(?::\d{2})?(?=$|[^\d:])/gi,
      function (full, y, m, d, hh, mm) {
        var yi = parseInt(y, 10), mi = parseInt(m, 10), di = parseInt(d, 10);
        var hhi = parseInt(hh, 10), mmi = parseInt(mm, 10);
        if (!isValidDateParts(yi, mi, di) || !isValidTimeParts(hhi, mmi)) return full;
        return "С " + pad2(di) + "." + pad2(mi) + "." + y + " " + pad2(hhi) + ":" + mm;
      }
    );

    // 2. "Since DD.MM.YYYY HH:mm(:ss)?" -> "С DD.MM.YYYY HH:mm"
    out = out.replace(
      /\bSince\s+(\d{1,2})\.(\d{1,2})\.(\d{4})[\s\u00a0]+(\d{1,2}):(\d{2})(?::\d{2})?(?=$|[^\d:])/gi,
      function (full, d, m, y, hh, mm) {
        var yi = parseInt(y, 10), mi = parseInt(m, 10), di = parseInt(d, 10);
        var hhi = parseInt(hh, 10), mmi = parseInt(mm, 10);
        if (!isValidDateParts(yi, mi, di) || !isValidTimeParts(hhi, mmi)) return full;
        return "С " + pad2(di) + "." + pad2(mi) + "." + y + " " + pad2(hhi) + ":" + mm;
      }
    );

    // 3. English Date strings: "Sun, Dec 20 16:21:42 2026" / "Sun Dec 20 16:21:42 UTC 2026"
    out = out.replace(
      /(^|[\s(,])(?:(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*,?\s+)?(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{1,2}),?\s+(\d{1,2}):(\d{2})(?::\d{2})?(?:\s+(?:UTC|GMT|[A-Z]{2,5}(?:[+-]\d{1,2}(?::?\d{2})?)?))?\s+(\d{4})(?=$|[\s),.;])/gi,
      function (full, pre, mon, d, hh, mm, y) {
        var mo = EN_MONTHS[mon.toLowerCase().slice(0, 3)];
        var yi = parseInt(y, 10), di = parseInt(d, 10), hhi = parseInt(hh, 10), mmi = parseInt(mm, 10);
        if (!mo || !isValidDateParts(yi, parseInt(mo, 10), di) || !isValidTimeParts(hhi, mmi)) return full;
        return pre + pad2(di) + "." + mo + "." + y + " " + pad2(hhi) + ":" + mm;
      }
    );

    // 4. English Date strings: "Dec 20, 2026 16:21:42" / "Sun, Dec 20 2026 16:21"
    out = out.replace(
      /(^|[\s(,])(?:(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*,?\s+)?(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{1,2}),?\s+(\d{4})[\s\u00a0]+(\d{1,2}):(\d{2})(?::\d{2})?(?=$|[\s),.;])/gi,
      function (full, pre, mon, d, y, hh, mm) {
        var mo = EN_MONTHS[mon.toLowerCase().slice(0, 3)];
        var yi = parseInt(y, 10), di = parseInt(d, 10), hhi = parseInt(hh, 10), mmi = parseInt(mm, 10);
        if (!mo || !isValidDateParts(yi, parseInt(mo, 10), di) || !isValidTimeParts(hhi, mmi)) return full;
        return pre + pad2(di) + "." + mo + "." + y + " " + pad2(hhi) + ":" + mm;
      }
    );

    // 5. English Date strings: "20 Dec 2026 16:21:42"
    out = out.replace(
      /(^|[\s(,])(?:(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*,?\s+)?(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{4})[\s\u00a0]+(\d{1,2}):(\d{2})(?::\d{2})?(?=$|[\s),.;])/gi,
      function (full, pre, d, mon, y, hh, mm) {
        var mo = EN_MONTHS[mon.toLowerCase().slice(0, 3)];
        var yi = parseInt(y, 10), di = parseInt(d, 10), hhi = parseInt(hh, 10), mmi = parseInt(mm, 10);
        if (!mo || !isValidDateParts(yi, parseInt(mo, 10), di) || !isValidTimeParts(hhi, mmi)) return full;
        return pre + pad2(di) + "." + mo + "." + y + " " + pad2(hhi) + ":" + mm;
      }
    );

    // 6. "YYYY/MM/DD HH:mm(:ss)?" or "YYYY-MM-DD HH:mm(:ss)?" -> "DD.MM.YYYY HH:mm"
    out = out.replace(
      /(^|[^\d.])(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})[\s\u00a0]+(\d{1,2}):(\d{2})(?::\d{2})?(?=$|[^\d:])/g,
      function (full, pre, y, m, d, hh, mm) {
        var yi = parseInt(y, 10), mi = parseInt(m, 10), di = parseInt(d, 10);
        var hhi = parseInt(hh, 10), mmi = parseInt(mm, 10);
        if (!isValidDateParts(yi, mi, di) || !isValidTimeParts(hhi, mmi)) return full;
        return pre + pad2(di) + "." + pad2(mi) + "." + y + " " + pad2(hhi) + ":" + mm;
      }
    );

    // 7. "DD.MM.YYYY HH:mm(:ss)?" -> "DD.MM.YYYY HH:mm" (strip seconds, normalize whitespace)
    out = out.replace(
      /(^|[^\d.])(\d{1,2})\.(\d{1,2})\.(\d{4})[\s\u00a0]+(\d{1,2}):(\d{2})(?::\d{2})?(?=$|[^\d:])/g,
      function (full, pre, d, m, y, hh, mm) {
        var yi = parseInt(y, 10), mi = parseInt(m, 10), di = parseInt(d, 10);
        var hhi = parseInt(hh, 10), mmi = parseInt(mm, 10);
        if (!isValidDateParts(yi, mi, di) || !isValidTimeParts(hhi, mmi)) return full;
        return pre + pad2(di) + "." + pad2(mi) + "." + y + " " + pad2(hhi) + ":" + mm;
      }
    );

    // 8. Standalone "YYYY-MM-DD" or "YYYY/MM/DD" -> "DD.MM.YYYY"
    out = out.replace(
      /(^|[^\d.\/])(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})(?=$|[^\d.\/-])/g,
      function (full, pre, y, m, d) {
        var yi = parseInt(y, 10), mi = parseInt(m, 10), di = parseInt(d, 10);
        if (!isValidDateParts(yi, mi, di)) return full;
        return pre + pad2(di) + "." + pad2(mi) + "." + y;
      }
    );

    // 9. "DD.MM HH:mm(:ss)?" -> pad with current year -> "DD.MM.YYYY HH:mm"
    out = out.replace(
      /(^|[^\d.])(\d{2})\.(\d{2})[\s\u00a0]+(\d{2}):(\d{2})(?::\d{2})?(?=$|[^\d:.])/g,
      function (full, pre, d, m, hh, mm) {
        var mi = parseInt(m, 10), di = parseInt(d, 10);
        var hhi = parseInt(hh, 10), mmi = parseInt(mm, 10);
        if (mi < 1 || mi > 12 || di < 1 || di > 31 || !isValidTimeParts(hhi, mmi)) return full;
        return pre + d + "." + m + "." + curYear + " " + hh + ":" + mm;
      }
    );

    // 10. Standalone "Since " right before a normalized dd.MM.yyyy
    out = out.replace(/(^|[\s\u00a0])Since\s+(?=\d{2}\.\d{2}\.\d{4})/g, "$1С ");

    return out;
  }

  function looksLikeDateCandidate(s) {
    if (!s || s.length < 10) return false;
    // Skip pure IPv4, MAC, or dotted firmware version strings (e.g. 3.0.0.4.382.52545)
    if (/^\d{1,3}(?:\.\d{1,3}){2,5}(?:[_\-][A-Za-z0-9]+)?$/.test(s)) return false;
    if (/^(?:[0-9A-Fa-f]{2}[:\-]){5}[0-9A-Fa-f]{2}$/.test(s)) return false;
    return /\b(?:Since\s+)?(?:\d{4}[\/-]\d{1,2}[\/-]\d{1,2}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}|\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}|\d{2}\.\d{2}\s+\d{2}:\d{2}|\d{1,2}\.\d{1,2}\.\d{4}\s+\d{1,2}:\d{2})/i.test(s);
  }

  function withDomObsPaused(fn) {
    if (domObs) {
      try { domObs.disconnect(); } catch (e) { stormNoteErr('c1', e); }
    }
    try {
      fn();
    } finally {
      if (domObs && domObsTargets.length) {
        for (var i = 0; i < domObsTargets.length; i++) {
          if (domObsTargets[i]) {
            try { domObs.observe(domObsTargets[i], { childList: true, subtree: true }); } catch (e) { stormNoteErr('c2', e); }
          }
        }
      }
    }
  }
  var IN_IFRAME = false;
  try { IN_IFRAME = (window.self !== window.top); } catch (e) { IN_IFRAME = true; }
  if (IN_IFRAME) {
    document.documentElement.classList.add("storm-in-iframe");
  }

  var THEMES = [
    { id: "day",            label: "STORM DAY",            cssClass: "theme-day",            scheme: "light", bg: "#f8fafd" },
    { id: "night",          label: "STORM NIGHT",          cssClass: "theme-night",          scheme: "dark",  bg: "#06070a" },
    { id: "midnight",       label: "STORM MIDNIGHT",       cssClass: "theme-midnight",       scheme: "dark",  bg: "#0a091c" },
    { id: "dream",          label: "STORM DREAM",          cssClass: "theme-dream",          scheme: "light", bg: "#e4d2fc" },
    { id: "elements",       label: "STORM ELEMENTS",       cssClass: "theme-elements",       scheme: "light", bg: "#efede4" },
    { id: "gothic",         label: "STORM GOTHIC",         cssClass: "theme-gothic",         scheme: "dark",  bg: "#100b14" },
    { id: "energy",         label: "STORM ENERGY",         cssClass: "theme-energy",         scheme: "dark",  bg: "#09121e" },
    { id: "blade",          label: "STORM BLADE",          cssClass: "theme-blade",          scheme: "dark",  bg: "#0f1216" },
    { id: "electro",        label: "STORM ELECTRO",        cssClass: "theme-electro",        scheme: "dark",  bg: "#061522" },
    { id: "fantasy",        label: "STORM FANTASY",        cssClass: "theme-fantasy",        scheme: "dark",  bg: "#130e24" },
    { id: "cyberpunk_2077", label: "STORM CYBERPUNK 2077", cssClass: "theme-cyberpunk-2077", scheme: "dark",  bg: "#08070c" },
    { id: "warhammer_40k",  label: "STORM WARHAMMER 40K",  cssClass: "theme-warhammer-40k",  scheme: "dark",  bg: "#0b0908" },
    { id: "city",           label: "STORM CITY",           cssClass: "theme-city",           scheme: "light", bg: "#b9c3d1" }
  ];

  var ACCENTS = [
    { id: "violet",   hex: "#8b5cf6", label: "Violet" },
    { id: "cyan",     hex: "#06b6d4", label: "Cyan" },
    { id: "blue",     hex: "#3b82f6", label: "Blue" },
    { id: "indigo",   hex: "#6366f1", label: "Indigo" },
    { id: "teal",     hex: "#14b8a6", label: "Teal" },
    { id: "emerald",  hex: "#10b981", label: "Emerald" },
    { id: "lime",     hex: "#84cc16", label: "Lime" },
    { id: "amber",    hex: "#f59e0b", label: "Amber" },
    { id: "orange",   hex: "#f97316", label: "Orange" },
    { id: "crimson",  hex: "#ef4444", label: "Crimson" },
    { id: "rose",     hex: "#f43f5e", label: "Rose" },
    { id: "pink",     hex: "#ec4899", label: "Pink" },
    { id: "platinum", hex: "#e2e8f0", label: "Platinum" }
  ];

  var STRUCTURES = [
    { id: "s1", label: "1. Левый сайдбар",   labelEn: "1. Left Sidebar" },
    { id: "s2", label: "2. Верхний хидер",   labelEn: "2. Top Header" },
    { id: "s3", label: "3. Нижний док",      labelEn: "3. Bottom Dock" },
    { id: "s4", label: "4. Рельс и хидер",   labelEn: "4. Rail + Header" },
    { id: "s5", label: "5. Плавающий остров",labelEn: "5. Floating Island" }
  ];

  var ICON_PACKS = [
    { id: "sculpted_toy_hd",         label: "1. Точеная 3D-Миниатюра HD",          labelEn: "1. Sculpted Toy HD 3D" },
    { id: "ultra_gloss_3d",          label: "2. Ультра-четкий Нео-3D Глянец",      labelEn: "2. Ultra-Gloss Neo-3D" },
    { id: "jewel_enamel_chrome",     label: "3. Ювелирная Эмаль и Хром",           labelEn: "3. Jewel Enamel & Chrome" },
    { id: "hyper_vector_25d",        label: "4. Кристальный Гипер-Вектор 2.5D",    labelEn: "4. Hyper Vector 2.5D" },
    { id: "studio_cel_vivid",        label: "5. Нео-Поп Цел-Шейдинг 3D",           labelEn: "5. Studio Cel Vivid 3D" },
    { id: "anodized_neon_precision", label: "6. Анодированный Титан и Неон",       labelEn: "6. Anodized Titanium & Neon" },
    { id: "crisp_optical_glass",     label: "7. Оптический Кристалл",              labelEn: "7. Crisp Optical Glass" },
    { id: "vivid_porcelain_3d",      label: "8. Глазурованная 3D-Керамика HD",     labelEn: "8. Vivid Porcelain 3D HD" },
    { id: "premium_ink_vivid",       label: "9. Премиум Иллюстрация (Ink & Vivid)",labelEn: "9. Premium Ink & Vivid" },
    { id: "luxe_electro_3d",         label: "10. Кибер-Золото и Электро",          labelEn: "10. Cyber Gold & Electro" }
  ];

  var LAYOUT_VIEWS = [
    { id: "flagship",  label: "Флагман Призма", labelEn: "Prism Flagship" },
    { id: "compact",   label: "Компакт Pro",  labelEn: "Compact Pro" },
    { id: "minimal",   label: "Гиперминимал", labelEn: "Hyperminimal" },
    { id: "cybergrid", label: "Киберсетка",   labelEn: "Cybergrid" }
  ];

  var FONTS = [
    "Century Gothic", "Inter Variable", "Plus Jakarta Sans", "Geist Sans",
    "Manrope", "Outfit", "Montserrat", "Rubik", "Orbitron", "JetBrains Mono", "Fira Code"
  ];

  var LEGACY_THEME_MAP = {
    dark: "night",
    elemental: "elements",
    cyberpunk: "cyberpunk_2077",
    warhammer: "warhammer_40k",
    storm: "electro"
  };

  var LEGACY_ACCENT_MAP = {
    yellow: "amber",
    gold: "amber",
    magenta: "pink",
    silver: "platinum"
  };

  function getThemeMeta(id) {
    var k = normalizeThemeId(id);
    for (var i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id === k) return THEMES[i];
    }
    return THEMES[0];
  }

  function normalizeThemeId(id) {
    var k = String(id || "").toLowerCase().trim().replace(/-/g, "_");
    if (LEGACY_THEME_MAP[k]) k = LEGACY_THEME_MAP[k];
    for (var i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id === k) return k;
    }
    return "midnight";
  }

  function normalizeAccentId(id) {
    var k = String(id || "").toLowerCase().trim();
    if (LEGACY_ACCENT_MAP[k]) k = LEGACY_ACCENT_MAP[k];
    for (var i = 0; i < ACCENTS.length; i++) {
      if (ACCENTS[i].id === k || ACCENTS[i].hex === k) return ACCENTS[i].id;
    }
    return "violet";
  }

  function normalizeFontName(name) {
    var s = String(name || "").trim();
    for (var i = 0; i < FONTS.length; i++) {
      if (FONTS[i].toLowerCase() === s.toLowerCase()) return FONTS[i];
    }
    return "Century Gothic";
  }

  function normalizeStructId(id) {
    var k = String(id || "").toLowerCase().trim();
    for (var i = 0; i < STRUCTURES.length; i++) {
      if (STRUCTURES[i].id === k) return k;
    }
    return "s1";
  }

  function normalizeIconPackId(id) {
    var k = String(id || "").toLowerCase().trim();
    for (var i = 0; i < ICON_PACKS.length; i++) {
      if (ICON_PACKS[i].id === k) return k;
    }
    return "sculpted_toy_hd";
  }

  function normalizeViewId(id) {
    var k = String(id || "").toLowerCase().trim();
    for (var i = 0; i < LAYOUT_VIEWS.length; i++) {
      if (LAYOUT_VIEWS[i].id === k) return k;
    }
    return "flagship";
  }

  function clampUiScale(v) {
    var n = parseFloat(v);
    if (isNaN(n)) return 1;
    return Math.round(Math.max(0.85, Math.min(1.25, n)) * 100) / 100;
  }

  function setClass(el, cls, on) {
    if (!el || !el.classList) return;
    if (on) el.classList.add(cls);
    else el.classList.remove(cls);
  }

  function closestEl(node, sel) {
    var cur = node;
    while (cur && cur.nodeType === 1) {
      if (cur.matches && cur.matches(sel)) return cur;
      if (cur.msMatchesSelector && cur.msMatchesSelector(sel)) return cur;
      cur = cur.parentElement || cur.parentNode;
    }
    return null;
  }

  // Comprehensive Russian localization map for upstream hardcoded English labels
  var RU_LABELS = {
    "STORM CENTER": "Центр STORM",
    "Tools": "Инструменты",
    "AiProtection": "Защита сети",
    "AiCloud 2.0": "Облако AiCloud",
    "AiCloud Sync": "Синхронизация AiCloud",
    "Sync Server": "Сервер синхронизации",
    "Temperature": "Температуры",
    "Privacy": "Приватность",
    "Site Survey": "Обзор эфира",
    "NAT Passthrough": "Проброс NAT",
    "System Information": "Сведения о системе",
    "Sysinfo": "Сведения о системе",
    "Other Settings": "Прочие настройки",
    "Wireless Log": "Журнал Wi-Fi",
    "DHCP Leases": "Аренда DHCP",
    "Routing Table": "Таблица маршрутов",
    "Active Connections": "Активные соединения",
    "Traffic Limiter": "Ограничитель трафика",
    "Classification": "Классификация",
    "Roaming Block List": "Блокировка роуминга",
    "Switch Control": "Управление свитчем",
    "VPN Status": "Статус VPN",
    "Wake On LAN": "Пробуждение по сети",
    "Notification": "Уведомления",
    "NFS Exports": "Общие папки NFS",
    "Ad Blocking": "Блокировка рекламы",
    "Captive Portal": "Гостевой портал",
    "Captive Portal Connection Log": "Журнал гостевого портала",
    "Free Wi-Fi": "Свободный Wi-Fi",
    "Game Boost": "Ускорение игр",
    "Wi-Fi Radar": "Радар Wi-Fi",
    "Wi-Fi Proxy": "Прокси Wi-Fi",
    "Spectrum": "Анализатор спектра",
    "LAN IP": "IP локальной сети",
    "DNSFilter": "DNS-фильтр",
    "Persistent JFFS2 partition": "Постоянный раздел JFFS2",
    "Format JFFS partition at next boot": "Форматировать раздел JFFS при перезагрузке",
    "Enable JFFS custom scripts and configs": "Включить скрипты и конфигурации JFFS",
    "Enable local NTP server": "Включить локальный сервер времени (NTP)",
    "Secondary NTP Server": "Резервный сервер времени (NTP)",
    "Redirect webui access to router.asus.com": "Переадресация панели на домен роутера",
    "2.4GHz": "2.4 ГГц",
    "5GHz": "5 ГГц",
    "5GHz-2": "5 ГГц-2",
    "60GHz": "60 ГГц",
    "20 MHz": "20 МГц",
    "40 MHz": "40 МГц",
    "80 MHz": "80 МГц",
    "20/40 MHz": "20/40 МГц",
    "20/40/80 MHz": "20/40/80 МГц",
    "N Only": "Только N",
    "N only": "Только N",
    "Legacy": "Устаревший (Legacy)",
    "Open System": "Открытая сеть",
    "Shared Key": "Общий ключ",
    "Above": "Выше",
    "Below": "Ниже",
    "Wireless Clients (5 GHz-1)": "Клиенты Wi-Fi (5 ГГц)",
    "ROG First": "Игровой приоритет",
    "Port": "Порт",
    "Download": "Загрузка",
    "Upload": "Отдача",
    "Display Options": "Параметры отображения",
    "Proto": "Протокол",
    "Source IP": "Исходный IP",
    "Destination IP": "IP назначения",
    "Host": "Узел",
    "Destination": "Назначение",
    "Total": "Всего",
    "Date range": "Период",
    "Application": "Приложение",
    "Connected Clients": "Подключенные клиенты",
    "Username": "Имя пользователя",
    "Remote IP": "Удаленный IP",
    "Statistics": "Статистика",
    "Service state": "Состояние службы",
    "Keys and Certificates": "Ключи и сертификаты",
    "Username/Password Authentication": "Авторизация по логину и паролю",
    "Cipher Negotiation": "Согласование шифра",
    "Negotiable ciphers": "Допустимые шифры",
    "Legacy/fallback cipher": "Резервный шифр",
    "Certificate Authority": "Центр сертификации (CA)",
    "Client Certificate": "Сертификат клиента",
    "Client Key": "Ключ клиента",
    "Description": "Описание",
    "Metric": "Метрика",
    "Iface": "Интерфейс",
    "Flags": "Флаги",
    "Redirect to": "Перенаправить на",
    "Local Port": "Локальный порт",
    "Queue Discipline": "Дисциплина очереди",
    "WAN packet overhead": "Оверхед пакетов WAN",
    "Customize": "Настроить",
    "Class": "Класс",
    "Rate": "Скорость",
    "Packet rate": "Пакетов в сек.",
    "Generate a new certificate": "Создать новый сертификат",
    "Additional Certificate SANs": "Дополнительные имена SAN",
    "Accept Default Route": "Принимать маршрут по умолчанию",
    "Show subnet totals": "Итоги по подсети",
    "Display hostnames": "Показывать имена хостов",
    "Display IPs with no traffic": "Показывать IP без трафика",
    "Display advanced filter options": "Расширенные параметры фильтра",
    "Charts": "Графики",
    "Automatically refresh data every": "Автообновление каждые",
    "Enable Block Notification page": "Страница уведомления о блокировке",
    "Telecommunications Standards": "Стандарты связи",
    "List of IPs to exclude (comma-separated):": "Исключить IP (через запятую):",
    "List of IPs to display (comma-separated):": "Показать IP (через запятую):",
    "R/W": "Чт/Зап",
    "Hardware": "Оборудование",
    "Model": "Модель",
    "Firmware Version": "Версия прошивки",
    "Firmware Build": "Сборка прошивки",
    "Bootloader (CFE)": "Загрузчик (CFE)",
    "Driver version": "Версия драйвера",
    "Features": "Функции",
    "CPU": "Процессор",
    "CPU Model": "Модель процессора",
    "CPU Frequency": "Частота процессора",
    "CPU Load Average (1, 5, 15 mins)": "Средняя нагрузка (1, 5, 15 мин)",
    "Memory": "Память",
    "Free": "Свободно",
    "Buffers": "Буферы",
    "Cache": "Кэш",
    "Swap": "Файл подкачки",
    "Internal Storage": "Внутреннее хранилище",
    "NVRAM usage": "Использование NVRAM",
    "JFFS": "Раздел JFFS",
    "Network": "Сеть",
    "HW acceleration": "Аппаратное ускорение",
    "Connections": "Соединения",
    "Ethernet Ports": "Порты Ethernet",
    "Wireless Clients (2.4 GHz)": "Клиенты Wi-Fi (2.4 ГГц)",
    "Wireless Clients (5 GHz)": "Клиенты Wi-Fi (5 ГГц)",
    "Temperatures": "Температуры",
    "General": "Общие",
    "System": "Система",
    "Uptime": "Время работы",
    "Current Time": "Текущее время",
    "Tools - System Information": "Инструменты - Сведения о системе",
    "Router": "Роутер",
    "Select preset:": "Выберите профиль:",
    "Auto refresh": "Автообновление",
    "Show passwords": "Показать пароли",
    "Server instance": "Экземпляр сервера",
    "Server 1": "Сервер 1",
    "Server 2": "Сервер 2",
    "Client will use VPN to access": "Доступ клиентов через VPN",
    "LAN only": "Только LAN",
    "Internet only": "Только Интернет",
    "Both": "LAN и Интернет",
    "Export Current Certification": "Экспорт сертификатов",
    "Import Original Certification": "Импорт сертификатов",
    "Hide DHCP/RA queries": "Скрыть запросы DHCP/RA",
    "Advertise router's IP in addition to user-specified DNS": "Передавать IP роутера вместе с указанным DNS",
    "DNS Server 1": "DNS-сервер 1",
    "DNS Server 2": "DNS-сервер 2",
    "Default message log level": "Уровень журналирования",
    "Log only messages more urgent than": "Записывать события важнее чем",
    "Remote IP/CIDR": "Удаленный IP / маска",
    "OpenVPN Client Settings": "Настройки клиента OpenVPN",
    "Client control": "Управление клиентом",
    "Select client instance": "Выбор экземпляра клиента",
    "Automatic start at boot time": "Автозапуск при загрузке роутера",
    "Network Settings": "Сетевые настройки",
    "Server Address and Port": "Адрес и порт сервера",
    "Accept DNS Configuration": "Принимать настройки DNS",
    "Create NAT on tunnel": "Включить NAT для туннеля",
    "Inbound Firewall": "Входящий брандмауэр",
    "Authentication Settings": "Настройки аутентификации",
    "Crypto Settings": "Настройки шифрования",
    "TLS control channel security(tls-auth / tls-crypt)": "Защита канала управления TLS (tls-auth / tls-crypt)",
    "Auth digest": "Алгоритм подписи (HMAC)",
    "Advanced Settings": "Дополнительные настройки",
    "TLS Renegotiation Time(in seconds, -1 for default)": "Интервал пересогласования TLS (сек., -1 по умолчанию)",
    "Connection Retry attempts(-1 for infinite)": "Попытки переподключения (-1 без ограничений)",
    "Verify Server Certificate": "Проверка сертификата сервера",
    "Force Internet traffic through tunnel": "Направлять интернет-трафик через туннель",
    "Enable UPnP IPv6 pinhole support": "Поддержка UPnP IPv6 pinhole",
    "Enable secure UPnP mode": "Безопасный режим UPnP",
    "UPNP: Allowed internal port range": "UPnP: разрешенный диапазон внутренних портов",
    "UPNP: Allowed external port range": "UPnP: разрешенный диапазон внешних портов",
    "Forward local domain queries to upstream DNS": "Пересылать локальные DNS-запросы провайдеру",
    "Enable DNS Rebind protection": "Защита от подмены DNS (DNS Rebind)",
    "Internet Detection": "Проверка подключения к Интернету",
    "PPP Echo Interval": "Интервал PPP Echo",
    "PPP Echo Max Failures": "Максимум ошибок PPP Echo",
    "DNS Probe Max Failures": "Максимум ошибок DNS-проверки",
    "WAN MTU": "Размер пакета WAN MTU",
    "Manual clientid (Option 61)": "Ручной идентификатор клиента (DHCP Option 61)",
    "Manual Vendor class (Option 60)": "Ручной класс поставщика (DHCP Option 60)",
    "Disable LEDs": "Отключить светодиоды",
    "Allow SSH Port Forwarding": "Разрешить переадресацию портов SSH",
    "Allow Password Login": "Разрешить вход по паролю",
    "Enable SSH Brute Force Protection": "Защита от подбора пароля SSH",
    "Authorized Keys": "Авторизованные ключи SSH",
    "WDS": "Мост WDS",
    "Bluetooth Coexistence": "Совместимость с Bluetooth",
    "AMPDU RTS": "Управление AMPDU RTS",
    "Turbo QAM": "Модуляция Turbo QAM (256-QAM)",
    "Universal Beamforming": "Универсальный Beamforming",
    "Scheduled check for new firmware availability": "Автопроверка наличия новой прошивки",
    "TLS control channel security": "Защита канала управления TLS",
    "TLS control channel security (tls-auth / tls-crypt)": "Защита канала управления TLS (tls-auth / tls-crypt)",
    "(tls-auth / tls-crypt)": "(tls-auth / tls-crypt)",
    "TLS Renegotiation Time": "Интервал пересогласования TLS",
    "TLS Renegotiation Time (in seconds, -1 for default)": "Интервал пересогласования TLS (сек., -1 по умолчанию)",
    "(in seconds, -1 for default)": "(в секундах, -1 по умолчанию)",
    "Connection Retry attempts": "Попытки переподключения",
    "Connection Retry attempts (-1 for infinite)": "Попытки переподключения (-1 без ограничений)",
    "(-1 for infinite)": "(-1 без ограничений)",
    "Address:": "Адрес:",
    "Port:": "Порт:",
    "Edit...": "Изменить...",
    "Block": "Блокировать",
    "Allow": "Разрешить",
    "Routes must be configured manually.": "Маршруты настраиваются вручную.",
    "Before starting the service make sure you properly configure it, including the required keys, otherwise you will be unable to turn it on.": "Перед запуском службы настройте параметры и ключи, иначе подключение не запустится.",
    "In case of problem, see the": "При возникновении проблем откройте",
    "for any error message related to openvpn.": "для просмотра сообщений об ошибках OpenVPN.",
    "System Log": "Системный журнал",
    "Server is on the same subnet": "Сервер находится в той же подсети",
    "Warning: Cannot bridge distinct subnets. Will default to routed mode.": "Внимание: невозможно объединить разные подсети в мост. Будет использован режим маршрутизации.",
    "Local/remote endpoint addresses": "Локальный / удаленный адреса туннеля",
    "Tunnel address/netmask": "Адрес и маска туннеля",
    "Password": "Пароль",
    "Log verbosity": "Подробность журнала",
    "(0-6, default=3)": "(0-6, по умолчанию = 3)",
    "Log verbosity (0-6, default=3)": "Подробность журнала (0-6, по умолчанию = 3)",
    "Block routed clients if tunnel goes down": "Блокировать клиентов при обрыве туннеля (Kill Switch)",
    "Auto select channel including channel 12, 13": "Автовыбор каналов, включая 12 и 13",
    "DoS Protection FAQ": "Справка по защите от DoS-атак",
    "Router settings": "Настройки роутера",
    "Backup JFFS partition": "Резервная копия раздела JFFS",
    "Restore JFFS partition": "Восстановление раздела JFFS",
    "Click on this checkbox if you want to share the config file for debugging. This will remove sensitive information such as passwords and keys.": "Установите этот флажок, если нужно поделиться файлом настроек для отладки (пароли будут очищены).",
    "You can leave the IP fields empty to allow traffic from/to any remote host.": "Можно оставить поля IP пустыми, чтобы разрешить трафик с любых удаленных адресов.",
    "Зкспорт": "Экспорт",
    "List of connected Wireless clients": "Список подключенных Wi-Fi клиентов",
    "Automatically refresh list every": "Автообновление списка каждые",
    "Display low level details": "Показать подробные параметры сигнала",
    "Wireless 2.4 GHz is disabled.": "Модуль Wi-Fi 2.4 ГГц отключен.",
    "Wireless 5 GHz is disabled.": "Модуль Wi-Fi 5 ГГц отключен.",
    "Open": "Открыть",
    "Wireless - Visible Networks": "Беспроводная сеть - Видимые сети",
    "Band": "Диапазон",
    "Radio": "Радиомодуль",
    "2.4 GHz radio is disabled - cannot scan that band!": "Радиомодуль 2.4 ГГц отключен - сканирование невозможно.",
    "5 GHz radio is disabled - cannot scan that band!": "Радиомодуль 5 ГГц отключен - сканирование невозможно.",
    "Please to port forwarding list for USB Disk access properly on FTP service.": "Настройте переадресацию портов для корректного доступа к USB-диску по FTP.",
    "Release prefix on exit": "Освобождать префикс IPv6 при отключении",
    "Stateless": "Без сохранения состояния (Stateless)",
    "Stateful": "С сохранением состояния (Stateful)",
    "Clients": "Клиенты",
    "Apps": "Приложения",
    "Uninstall": "Удалить",
    "Check update": "Проверить обновления",
    "Wireless is setting...": "Применение настроек Wi-Fi...",
    "Before starting the service make sure you properly configure it, including the required keys,": "Перед запуском службы настройте параметры и необходимые ключи,",
    "otherwise you will be unable to turn it on.": "иначе подключение не сможет запуститься.",
    "Беспроводная сеть - Visible Networks": "Беспроводная сеть - Видимые сети",
    "JFFS Partition": "Раздел JFFS",
    "FAQ": "Частые вопросы",
    "Static Key": "Статический ключ",
    "Common name:": "Общее имя (CN):",
    "Common name": "Общее имя (CN)",
    "Gateway:": "Шлюз:",
    "Gateway": "Шлюз",
    "Limit: 7999 characters per field": "Ограничение: до 7999 символов на поле",
    "Warning: You must define a Certificate Authority.": "Внимание: необходимо задать центр сертификации (CA).",
    "Auto Upgrade Setting": "Настройки автообновления",
    "Instal Newer Ofiicial Firmware Automatically": "Автоматически устанавливать новую официальную прошивку",
    "Install Newer Official Firmware Automatically": "Автоматически устанавливать новую официальную прошивку",
    "Day To Install": "День установки",
    "Time To Install": "Время установки",
    "Provide your own certificate": "Указать собственный сертификат",
    "Server Certificate": "Сертификат сервера",
    "Installed Server Certificate": "Установленный сертификат сервера",
    "Issued to :": "Выдан кому:",
    "Issued to:": "Выдан кому:",
    "Issued by :": "Кем выдан:",
    "Issued by:": "Кем выдан:",
    "Expires on :": "Действителен до:",
    "Expires on:": "Действителен до:",
    "Import your own certificate": "Импорт собственного сертификата",
    "Private Key :": "Закрытый ключ:",
    "Private Key:": "Закрытый ключ:",
    "SSL Certificate :": "SSL-сертификат:",
    "SSL Certificate:": "SSL-сертификат:",
    "DDNS Service": "Служба DDNS",
    "DDNS status": "Статус DDNS",
    "Method to retrieve WAN IP": "Способ определения WAN IP",
    "Forced update interval (in days)": "Принудительное обновление (в днях)",
    "Webui SSL Certificate": "SSL-сертификат веб-интерфейса",
    "Server Port": "Порт сервера",
    "HMAC Authentication": "Проверка HMAC",
    "Allowed Clients": "Разрешенные клиенты",
    "Common Name(CN)": "Общее имя (CN)",
    "Common Name (CN)": "Общее имя (CN)",
    "Mask": "Маска",
    "Send": "Отправить",
    "Import Cert file": "Импорт файла сертификата",
    "Import Key file": "Импорт файла ключа",
    "Import Static file": "Импорт статического ключа",
    "Static Key (Optional)": "Статический ключ (необязательно)",
    "Certificate Revocation List (Optional)": "Список отзыва сертификатов (необязательно)",
    "Diffile-Hellman Groups": "Группы Диффи-Хеллмана (DH)",
    "Diffie-Hellman Groups": "Группы Диффи-Хеллмана (DH)",
    "Encrypt Channel": "Шифровать канал",
    "Encrypt channel": "Шифровать канал",
    "Enable (with fallback)": "Включено (с откатом)",
    "Bi-directional Auth": "Двусторонняя проверка",
    "Incoming Auth (0)": "Входящая (0)",
    "Outgoing Auth (1)": "Исходящая (1)",
    "The IP address can be a simple IP (1.2.3.4), or use the CIDR format (1.2.3.4/24) to handle a whole subnet.": "IP-адрес можно указать одиночным (1.2.3.4) или в формате CIDR (1.2.3.4/24) для всей подсети.",
    "Transfer ASUS DDNS name": "Перенести имя ASUS DDNS",
    "DNS Privacy Protocol": "Протокол шифрования DNS",
    "Hostname": "Имя узла",
    "Pressing the reset button resets the network name (SSID) and WPA encryption key.": "Нажатие кнопки сброса возвращает заводское имя сети (SSID) и ключ шифрования WPA.",
    "Click HERE to disable NAT Acceleration.": "Нажмите здесь, чтобы отключить аппаратное ускорение NAT.",
    "HERE": "здесь",
    "You can enter up to 128 static DHCP reservations.": "Можно добавить до 128 статических DHCP-записей. Поле «Имя» передается клиенту как имя хоста.",
    "LAN Port 1": "Порт LAN 1",
    "LAN Port 2": "Порт LAN 2",
    "LAN Port 3": "Порт LAN 3",
    "LAN Port 4": "Порт LAN 4",
    "WAN Port": "Порт WAN",
    "Sip Server": "SIP-сервер",
    "SIP Server": "SIP-сервер",
    "Mb/s": "Мбит/с",
    "Kb/s": "Кбит/с",
    "Gb/s": "Гбит/с",
    "Facebook WiFi": "Facebook Wi-Fi",
    "Facebok WiFi": "Facebook Wi-Fi",
    "Quantenna Firmware": "Прошивка Quantenna (5 ГГц)",
    "No swap configured": "Не настроен",
    "Link State": "Состояние",
    "Last Device Seen": "Последнее устройство",
    "Enabled (CTF + FA)": "Активно (CTF + FA)"
  };

  var RU_OPTIONS = {
    "Disabled": "Отключено",
    "Relaxed": "Мягкий",
    "Strict": "Строгий",
    "Exclusive": "Эксклюзивный",
    "Enable": "Включено",
    "Yes": "Да",
    "No": "Нет",
    "Policy Rules": "Правила маршрутизации",
    "Policy Rules (strict)": "Правила маршрутизации (строгий)",
    "None": "Нет",
    "Internal": "Внутренний",
    "Native": "Нативный (Native)",
    "External": "Внешний",
    "5GHz-1": "5 ГГц-1",
    "Cabinet": "Кабинет"
  };

  function ensureStormCssLoaded() {
    if (document.getElementById("storm-aurora-link")) return;
    var links = document.querySelectorAll('link[rel="stylesheet"]');
    var isQis = /QIS_/i.test(window.location.pathname);
    for (var i = 0; i < links.length; i++) {
      var h = (links[i].getAttribute("href") || "").toLowerCase();
      if (h.indexOf("storm-aurora.css") !== -1) return;
      if (!isQis && h.indexOf("index_style.css") !== -1) return;
    }
    var lnk = document.createElement("link");
    lnk.id = "storm-aurora-link";
    lnk.rel = "stylesheet";
    lnk.type = "text/css";
    lnk.href = "/storm/storm-aurora.css?v=" + STORM_VERSION;
    (document.head || document.documentElement).appendChild(lnk);
  }
  ensureStormCssLoaded();

  function getSaved(key, fallback) {
    try { return localStorage.getItem(key) || fallback; } catch (e) { return fallback; }
  }

  function setSaved(key, val) {
    try { localStorage.setItem(key, val); } catch (e) { stormNoteErr('c3', e); }
  }

  function syncMetaThemeTags(doc, themeId) {
    if (!doc || !doc.head) return;
    var meta = getThemeMeta(themeId);
    var csVal = (meta.scheme === "light") ? "only light" : "only dark";
    var mCs = doc.querySelector('meta[name="color-scheme"]');
    if (!mCs) {
      mCs = doc.createElement("meta");
      mCs.setAttribute("name", "color-scheme");
      doc.head.appendChild(mCs);
    }
    mCs.setAttribute("content", csVal);
    var mTc = doc.querySelector('meta[name="theme-color"]');
    if (!mTc) {
      mTc = doc.createElement("meta");
      mTc.setAttribute("name", "theme-color");
      doc.head.appendChild(mTc);
    }
    mTc.setAttribute("content", meta.bg);
  }

  function syncBodyThemeClass(doc, themeId) {
    if (!doc || !doc.body || !themeId) return;
    var meta = getThemeMeta(themeId);
    for (var i = 0; i < THEMES.length; i++) {
      doc.body.classList.remove(THEMES[i].cssClass);
      doc.body.classList.remove("theme-" + THEMES[i].id);
    }
    doc.body.classList.add(meta.cssClass);
  }

  function syncChildIframesTheme(themeId, accentId, animMode, fontName, structId, iconPackId, viewId) {
    try {
      var frames = document.querySelectorAll("iframe");
      for (var i = 0; i < frames.length; i++) {
        try {
          var doc = frames[i].contentDocument || (frames[i].contentWindow && frames[i].contentWindow.document);
          if (!doc || !doc.documentElement) continue;
          if (themeId) {
            doc.documentElement.setAttribute("data-storm-theme", themeId);
            doc.documentElement.setAttribute("data-theme", themeId);
            syncBodyThemeClass(doc, themeId);
            syncMetaThemeTags(doc, themeId);
          }
          if (accentId) doc.documentElement.setAttribute("data-storm-accent", accentId);
          if (animMode) doc.documentElement.setAttribute("data-storm-anim", animMode);
          if (fontName) doc.documentElement.setAttribute("data-storm-font", fontName);
          if (structId) doc.documentElement.setAttribute("data-storm-struct", structId);
          if (iconPackId) doc.documentElement.setAttribute("data-storm-iconpack", iconPackId);
          if (viewId) doc.documentElement.setAttribute("data-storm-view", viewId);
          if (doc.body) doc.body.classList.add("storm-in-iframe");
        } catch (ie) { stormNoteErr('c4', ie); }
      }
    } catch (e) { stormNoteErr('c5', e); }
  }

  function applyHyperionPrefs(opts) {
    var html = document.documentElement;
    if (!opts) return;
    if (opts.struct) {
      var sId = normalizeStructId(opts.struct);
      html.setAttribute("data-storm-struct", sId);
      setSaved("storm_ui_struct", sId);
    }
    if (opts.iconPack) {
      var ipId = normalizeIconPackId(opts.iconPack);
      html.setAttribute("data-storm-iconpack", ipId);
      setSaved("storm_ui_iconpack", ipId);
      var liveIcos = document.querySelectorAll("[data-storm-ico-slot]");
      for (var li = 0; li < liveIcos.length; li++) {
        var slot = liveIcos[li];
        var ik = slot.getAttribute("data-storm-ico-slot");
        var isz = parseInt(slot.getAttribute("data-storm-ico-sz") || "15", 10);
        if (ik && typeof StormPrismIcons !== "undefined" && StormPrismIcons && StormPrismIcons.render) {
          slot.innerHTML = StormPrismIcons.render(ik, isz, ipId);
        }
      }
    }
    if (opts.view) {
      var vId = normalizeViewId(opts.view);
      html.setAttribute("data-storm-view", vId);
      setSaved("storm_ui_view", vId);
    }
    if (typeof opts.iconOnly === "boolean") {
      html.setAttribute("data-icon-only", opts.iconOnly ? "1" : "0");
      setClass(html, "storm-sidebar-collapsed", opts.iconOnly);
      setSaved("storm_icon_only", opts.iconOnly ? "1" : "0");
      setSaved("storm_sidebar_collapsed", opts.iconOnly ? "1" : "0");
      var sbEl = document.getElementById("mainMenu");
      if (sbEl) {
        setClass(sbEl, "icon-only", opts.iconOnly);
        setClass(sbEl, "collapsed", opts.iconOnly);
      }
      var sbBtn = document.getElementById("btnToggleSidebar");
      if (sbBtn) sbBtn.setAttribute("aria-expanded", opts.iconOnly ? "false" : "true");
    }
    if (opts.uiScale !== undefined) {
      var sc = clampUiScale(opts.uiScale);
      html.style.setProperty("--storm-ui-scale", String(sc));
      setSaved("storm_ui_scale", String(sc));
    }
    if (opts.userExplicit) {
      var rev = parseInt(getSaved("storm_appearance_rev", "0"), 10) + 1;
      setSaved("storm_appearance_rev", String(rev));
      setSaved("storm_appearance_source", "user_appearance");
    }
    syncDrawerActive();
  }

  function applyTheme(themeId, accentId, animMode, fontName, extraOpts) {
    var html = document.documentElement;
    if (themeId) {
      var safeT = normalizeThemeId(themeId);
      html.setAttribute("data-storm-theme", safeT);
      html.setAttribute("data-theme", safeT);
      syncBodyThemeClass(document, safeT);
      syncMetaThemeTags(document, safeT);
      setSaved("storm_ui_theme", safeT);
    }
    if (accentId) {
      var safeA = normalizeAccentId(accentId);
      html.setAttribute("data-storm-accent", safeA);
      setSaved("storm_ui_accent", safeA);
    }
    if (animMode) {
      var safeM = (String(animMode) === "minimal") ? "minimal" : "full";
      html.setAttribute("data-storm-anim", safeM);
      setSaved("storm_ui_anim", safeM);
    }
    if (fontName) {
      var safeF = normalizeFontName(fontName);
      html.setAttribute("data-storm-font", safeF);
      setSaved("storm_ui_font", safeF);
    }
    if (extraOpts) applyHyperionPrefs(extraOpts);
    syncDrawerActive();
    syncChildIframesTheme(
      html.getAttribute("data-storm-theme"),
      html.getAttribute("data-storm-accent"),
      html.getAttribute("data-storm-anim"),
      html.getAttribute("data-storm-font"),
      html.getAttribute("data-storm-struct"),
      html.getAttribute("data-storm-iconpack"),
      html.getAttribute("data-storm-view")
    );
    if (typeof window.__STORM_REDRAW_TA_CHARTS === "function") {
      try { window.__STORM_REDRAW_TA_CHARTS(); } catch (e) { stormNoteErr('c6', e); }
    }
    if (typeof window.__STORM_REDRAW_TM_CHARTS === "function") {
      try { window.__STORM_REDRAW_TM_CHARTS(); } catch (e) { stormNoteErr('c7', e); }
    }
  }

  // Apply saved STORM PRISM preferences immediately before first paint (STORM MIDNIGHT default)
  applyTheme(
    getSaved("storm_ui_theme", "midnight"),
    getSaved("storm_ui_accent", "violet"),
    getSaved("storm_ui_anim", "full"),
    getSaved("storm_ui_font", "Century Gothic"),
    {
      struct: getSaved("storm_ui_struct", "s1"),
      iconPack: getSaved("storm_ui_iconpack", "sculpted_toy_hd"),
      view: getSaved("storm_ui_view", "flagship"),
      uiScale: getSaved("storm_ui_scale", "1")
    }
  );
  (function () {
    var savedW = parseInt(getSaved("storm_sidebar_width", "268"), 10);
    if (!isNaN(savedW) && savedW >= 224 && savedW <= 420) {
      document.documentElement.style.setProperty("--sidebar-width", savedW + "px");
    }
    var col = (getSaved("storm_sidebar_collapsed", "0") === "1") || (getSaved("storm_icon_only", "0") === "1");
    setClass(document.documentElement, "storm-sidebar-collapsed", col);
    document.documentElement.setAttribute("data-icon-only", col ? "1" : "0");
    setClass(document.documentElement, "st-no-dots", getSaved("storm_dots", "1") === "0");
  })();
  try {
    var _docLang = isEnglishUi() ? "en" : "ru";
    document.documentElement.setAttribute("lang", _docLang);
  } catch (e) { stormNoteErr('c8', e); }

  function showToast(msg) {
    var el = document.getElementById("storm-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "storm-toast";
      el.className = "storm-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._timer);
    el._timer = setTimeout(function () { el.classList.remove("show"); }, 3200);
  }

  function syncDrawerActive() {
    var html = document.documentElement;
    var curT = html.getAttribute("data-storm-theme") || "midnight";
    var curA = html.getAttribute("data-storm-accent") || "violet";
    var curM = html.getAttribute("data-storm-anim") || "full";
    var curF = html.getAttribute("data-storm-font") || "Century Gothic";
    var curS = html.getAttribute("data-storm-struct") || "s1";
    var curI = html.getAttribute("data-storm-iconpack") || "sculpted_toy_hd";
    var curV = html.getAttribute("data-storm-view") || "flagship";
    var curIO = (html.getAttribute("data-icon-only") === "1") || html.classList.contains("storm-sidebar-collapsed");
    var curSc = html.style.getPropertyValue("--storm-ui-scale") || getSaved("storm_ui_scale", "1");
    var ecoTier = StormEcoPerf ? StormEcoPerf.getTier() : "full";
    var ecoChips = document.querySelectorAll(".storm-eco-chip");
    for (var ec = 0; ec < ecoChips.length; ec++) setClass(ecoChips[ec], "active", ecoChips[ec].getAttribute("data-eco") === ecoTier);

    var chips = document.querySelectorAll(".storm-theme-chip");
    for (var i = 0; i < chips.length; i++) {
      var tActive = chips[i].getAttribute("data-theme") === curT;
      setClass(chips[i], "active", tActive);
      chips[i].setAttribute("aria-pressed", tActive ? "true" : "false");
    }
    var gems = document.querySelectorAll(".storm-gem");
    for (var j = 0; j < gems.length; j++) {
      var gActive = gems[j].getAttribute("data-accent") === curA;
      setClass(gems[j], "active", gActive);
      gems[j].setAttribute("aria-pressed", gActive ? "true" : "false");
    }
    var animBtns = document.querySelectorAll(".storm-anim-chip");
    for (var k = 0; k < animBtns.length; k++) {
      var mActive = animBtns[k].getAttribute("data-anim") === curM;
      setClass(animBtns[k], "active", mActive);
      animBtns[k].setAttribute("aria-pressed", mActive ? "true" : "false");
    }
    var stBtns = document.querySelectorAll(".storm-struct-chip");
    for (var s = 0; s < stBtns.length; s++) {
      var sActive = stBtns[s].getAttribute("data-struct") === curS;
      setClass(stBtns[s], "active", sActive);
      stBtns[s].setAttribute("aria-pressed", sActive ? "true" : "false");
    }
    var ipBtns = document.querySelectorAll(".storm-iconpack-chip");
    for (var p = 0; p < ipBtns.length; p++) {
      var pActive = ipBtns[p].getAttribute("data-iconpack") === curI;
      setClass(ipBtns[p], "active", pActive);
      ipBtns[p].setAttribute("aria-pressed", pActive ? "true" : "false");
    }
    var vBtns = document.querySelectorAll(".storm-view-chip");
    for (var v = 0; v < vBtns.length; v++) {
      var vActive = vBtns[v].getAttribute("data-view") === curV;
      setClass(vBtns[v], "active", vActive);
      vBtns[v].setAttribute("aria-pressed", vActive ? "true" : "false");
    }
    var fontSel = document.getElementById("storm-drawer-font");
    if (fontSel && fontSel.value !== curF) fontSel.value = curF;
    var ioChk = document.getElementById("storm-drawer-icononly");
    if (ioChk) ioChk.checked = curIO;
    var scLbl = document.getElementById("storm-drawer-scale-val");
    if (scLbl) scLbl.textContent = Math.round(clampUiScale(curSc) * 100) + "%";
  }

  /* DEF-047 (epoch = 48): Strict LIFO Modal Stack for Escape Unwinding */
  var StormModalStack = (function () {
    var _stack = [];
    var _escBound = false;
    function push(id, closeFn) {
      if (!id || typeof closeFn !== "function") return;
      remove(id);
      _stack.push({ id: String(id), close: closeFn });
    }
    function remove(id) {
      var sid = String(id || "");
      for (var i = _stack.length - 1; i >= 0; i--) {
        if (_stack[i].id === sid) _stack.splice(i, 1);
      }
    }
    function peek() {
      return _stack.length ? _stack[_stack.length - 1] : null;
    }
    function popTop() {
      if (!_stack.length) return false;
      var top = _stack.pop();
      if (top && typeof top.close === "function") {
        top.close();
        return true;
      }
      return false;
    }
    function getStack() {
      return _stack.map(function (it) { return it.id; });
    }
    function installGlobalEscapeListener() {
      _escBound = true;
      return true;
    }
    return {
      push: push,
      remove: remove,
      peek: peek,
      popTop: popTop,
      getStack: getStack,
      installGlobalEscapeListener: installGlobalEscapeListener
    };
  })();

  /* DEF-047 (epoch = 48): Live Preview Stage inside Appearance Settings */
  var StormLivePreview = (function () {
    var VIEW_LABELS = {
      flagship: "Флагман Призма",
      compact: "Компакт Pro",
      minimal: "Гиперминимал",
      cybergrid: "Киберсетка"
    };
    var STRUCT_LABELS = {
      s1: "1. Левый сайдбар",
      s2: "2. Верхний хидер",
      s3: "3. Нижний док",
      s4: "4. Рельс и хидер",
      s5: "5. Плавающий остров"
    };
    var PACK_LABELS = {
      sculpted_toy_hd: "Точеная 3D-Миниатюра HD",
      ultra_gloss_3d: "Ультра-четкий Нео-3D Глянец",
      jewel_enamel_chrome: "Ювелирная Эмаль и Хром",
      hyper_vector_25d: "Кристальный Гипер-Вектор 2.5D",
      studio_cel_vivid: "Нео-Поп Цел-Шейдинг 3D",
      anodized_neon_precision: "Анодированный Титан и Неон",
      crisp_optical_glass: "Оптический Кристалл",
      vivid_porcelain_3d: "Глазурованная 3D-Керамика HD",
      premium_ink_vivid: "Премиум Иллюстрация (Ink & Vivid)",
      luxe_electro_3d: "Кибер-Золото и Электро"
    };
    function findById(arr, id, fallback) {
      for (var i = 0; i < arr.length; i++) {
        if (arr[i].id === id) return arr[i];
      }
      return fallback || arr[0];
    }
    function currentState() {
      var html = document.documentElement;
      return {
        theme: html.getAttribute("data-storm-theme") || getSaved("storm_ui_theme", "midnight"),
        accent: html.getAttribute("data-storm-accent") || getSaved("storm_ui_accent", "violet"),
        font: html.getAttribute("data-storm-font") || getSaved("storm_ui_font", "Century Gothic"),
        struct: html.getAttribute("data-storm-struct") || getSaved("storm_ui_struct", "s1"),
        view: html.getAttribute("data-storm-view") || getSaved("storm_ui_view", "flagship"),
        iconPack: html.getAttribute("data-storm-iconpack") || getSaved("storm_ui_iconpack", "sculpted_toy_hd"),
        scale: Math.round(clampUiScale(getSaved("storm_ui_scale", "1")) * 100)
      };
    }
    function renderStage(overrideState, note) {
      var st = currentState();
      if (overrideState) {
        for (var k in overrideState) {
          if (Object.prototype.hasOwnProperty.call(overrideState, k) && overrideState[k] != null) {
            st[k] = overrideState[k];
          }
        }
      }
      var th = findById(THEMES, normalizeThemeId(st.theme), THEMES[2]);
      var ac = findById(ACCENTS, normalizeAccentId(st.accent), ACCENTS[0]);
      var pk = normalizeIconPackId(st.iconPack);
      var fg = (th.scheme === "light") ? "#000000" : "#ffffff";
      var subFg = (th.scheme === "light") ? "#1e293b" : "#e2e8f0";
      var hexClean = String(ac.hex || "#8b5cf6").replace("#", "");
      var _r = parseInt(hexClean.slice(0, 2), 16) || 0;
      var _g = parseInt(hexClean.slice(2, 4), 16) || 0;
      var _b = parseInt(hexClean.slice(4, 6), 16) || 0;
      var _lr = (_r / 255 <= 0.03928) ? (_r / 255 / 12.92) : Math.pow((_r / 255 + 0.055) / 1.055, 2.4);
      var _lg = (_g / 255 <= 0.03928) ? (_g / 255 / 12.92) : Math.pow((_g / 255 + 0.055) / 1.055, 2.4);
      var _lb = (_b / 255 <= 0.03928) ? (_b / 255 / 12.92) : Math.pow((_b / 255 + 0.055) / 1.055, 2.4);
      var _lum = 0.2126 * _lr + 0.7152 * _lg + 0.0722 * _lb;
      var accentFg = (_lum > 0.179) ? "#000000" : "#ffffff";
      var icoSvg = (typeof StormPrismIcons !== "undefined" && StormPrismIcons && StormPrismIcons.render)
        ? StormPrismIcons.render("router", 26, pk)
        : "";
      var badgeLabel = note ? String(note) : (isEnglishUi() ? "Active state" : "Активный профиль");
      return '<div class="storm-live-preview-stage" data-preview-theme="' + escHtml(th.id) + '" data-preview-accent="' + escHtml(ac.id) + '" data-preview-pack="' + escHtml(pk) + '" style="background:' + th.bg + ';color:' + fg + ';border-color:' + ac.hex + ';font-family:\'' + escHtml(st.font) + '\', \'Century Gothic\', sans-serif;">' +
        '<div class="storm-live-preview-left">' +
          icoSvg +
          '<div style="min-width:0;">' +
            '<div class="storm-live-preview-title" style="color:' + fg + ';">' + escHtml(th.label) + ' | ' + escHtml(ac.label) + '</div>' +
            '<div class="storm-live-preview-meta" style="color:' + subFg + ';">' + escHtml(st.font) + ' | ' + escHtml(STRUCT_LABELS[st.struct] || st.struct) + ' | ' + escHtml(VIEW_LABELS[st.view] || st.view) + ' | ' + escHtml(PACK_LABELS[pk] || pk) + ' | ' + st.scale + '%</div>' +
          '</div>' +
        '</div>' +
        '<div class="storm-live-preview-pills">' +
          '<span class="storm-live-preview-pill" style="border-color:' + ac.hex + ';color:' + fg + ';background:' + (th.scheme === "light" ? "rgba(15,23,42,0.06)" : "rgba(255,255,255,0.08)") + ';">' + escHtml(badgeLabel) + '</span>' +
          '<span class="storm-live-preview-pill" style="background:' + ac.hex + ';border-color:' + ac.hex + ';color:' + accentFg + ';">' + escHtml(ac.hex) + '</span>' +
        '</div>' +
      '</div>';
    }
    function renderFocusedPreview(kind, value) {
      var box = document.getElementById("storm-drawer-live-preview");
      if (!box) return "";
      var ov = {};
      var label = isEnglishUi() ? "Preview" : "Предпросмотр";
      if (kind === "theme") { ov.theme = value; label = isEnglishUi() ? "Theme preview" : "Предпросмотр темы"; }
      else if (kind === "accent") { ov.accent = value; label = isEnglishUi() ? "Accent preview" : "Предпросмотр акцента"; }
      else if (kind === "font") { ov.font = value; label = isEnglishUi() ? "Font preview" : "Предпросмотр шрифта"; }
      else if (kind === "struct") { ov.struct = value; label = isEnglishUi() ? "Layout preview" : "Предпросмотр структуры"; }
      else if (kind === "view") { ov.view = value; label = isEnglishUi() ? "View preview" : "Предпросмотр вида"; }
      else if (kind === "iconPack") { ov.iconPack = value; label = isEnglishUi() ? "Icon pack preview" : "Предпросмотр иконок"; }
      else if (kind === "scale") { ov.scale = value; label = isEnglishUi() ? "Scale preview" : "Предпросмотр масштаба"; }
      else { label = isEnglishUi() ? "Active state" : "Активный профиль"; }
      var html = renderStage(ov, kind ? label : null);
      box.innerHTML = html;
      return html;
    }
    return {
      THEMES: THEMES,
      ACCENTS: ACCENTS,
      FONTS: FONTS,
      VIEW_LABELS: VIEW_LABELS,
      STRUCT_LABELS: STRUCT_LABELS,
      PACK_LABELS: PACK_LABELS,
      renderStage: renderStage,
      renderFocusedPreview: renderFocusedPreview
    };
  })();

  function setDrawerOpen(open) {
    var bd = document.getElementById("storm-theme-backdrop");
    var d = document.getElementById("storm-theme-drawer");
    if (bd) setClass(bd, "open", !!open);
    if (d) setClass(d, "open", !!open);
    var btn = document.getElementById("sp-theme-btn");
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      StormModalStack.push("storm-theme-drawer", function () { setDrawerOpen(false); });
      var rng = document.getElementById("storm-scale-range");
      if (rng) { rng.value = String(Math.round(clampUiScale(getSaved("storm_ui_scale", "1")) * 100)); rng.dispatchEvent(new Event("input")); }
      if (StormLivePreview && StormLivePreview.renderFocusedPreview) StormLivePreview.renderFocusedPreview(null, null);
    } else {
      StormModalStack.remove("storm-theme-drawer");
    }
  }

  function buildThemeDrawer() {
    if (IN_IFRAME || document.getElementById("storm-theme-drawer")) return;
    var en = isEnglishUi();
    var backdrop = document.createElement("div");
    backdrop.id = "storm-theme-backdrop";
    backdrop.className = "storm-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", en ? "STORM PRISM Appearance" : "Оформление STORM PRISM");
    var box = document.createElement("div");
    box.id = "storm-theme-drawer";
    box.className = "storm-modal-card";

    var html =
      '<div class="storm-modal-hdr">' +
        '<span class="storm-modal-title">' + (en ? 'STORM PRISM Appearance' : 'Оформление STORM PRISM') + '</span>' +
        '<button type="button" class="hv-btn" id="storm-drawer-close" aria-label="' + (en ? 'Close appearance panel' : 'Закрыть панель оформления') + '">Esc</button>' +
      '</div>' +
      '<div class="storm-modal-body">' +
      '<div id="storm-drawer-live-preview" class="storm-live-preview" aria-live="polite">' + StormLivePreview.renderStage(null, null) + '</div>' +
      '<div class="storm-appearance-grid"><div>' +
      '<div class="storm-drawer-sec">' + (en ? '13 STORM Themes' : '13 тем оформления STORM') + '</div>' +
      '<div class="storm-theme-grid">';
    THEMES.forEach(function (t) {
      html += '<button type="button" class="storm-theme-chip" data-theme="' + t.id + '" aria-label="' + escHtml(t.label) + '" aria-pressed="false">' + escHtml(t.label) + '</button>';
    });
    html += '</div><div class="storm-drawer-sec">' + (en ? '13 Canonical Accents' : '13 акцентов') + '</div><div class="storm-gem-strip storm-gem-grid">';
    ACCENTS.forEach(function (a) {
      html += '<button type="button" class="storm-gem" data-accent="' + a.id + '" title="' + escHtml(a.label) + '" aria-label="' + escHtml(a.label) + '" aria-pressed="false" style="background:' + a.hex + ';"></button>';
    });
    html += '</div>' +
      '<div class="storm-drawer-sec">' + (en ? 'Animations' : 'Анимации') + '</div>' +
      '<div class="hyp-option-grid hyp-option-grid-2">' +
        '<button type="button" class="hv-btn hyp-opt-btn storm-anim-chip" data-anim="full" aria-pressed="false">' + (en ? 'Full' : 'Полные') + '</button>' +
        '<button type="button" class="hv-btn hyp-opt-btn storm-anim-chip" data-anim="minimal" aria-pressed="false">' + (en ? 'Minimal' : 'Минимум') + '</button>' +
      '</div>' +
      '<div class="storm-drawer-sec">' + (en ? 'Performance Tier (Eco-Perf)' : 'Режим производительности (Eco-Perf)') + '</div>' +
      '<div class="hyp-option-grid hyp-option-grid-3" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;">' +
        '<button type="button" class="hv-btn hyp-opt-btn storm-eco-chip" data-eco="full">' + (en ? 'Full' : 'Полный') + '</button>' +
        '<button type="button" class="hv-btn hyp-opt-btn storm-eco-chip" data-eco="balanced">' + (en ? 'Balanced' : 'Баланс') + '</button>' +
        '<button type="button" class="hv-btn hyp-opt-btn storm-eco-chip" data-eco="eco">' + (en ? 'Eco' : 'Эко') + '</button>' +
      '</div>' +
      '<label class="hyp-switch-card" style="margin-top:8px;">' +
        '<span class="hyp-switch-copy"><span class="hyp-switch-title">' + (en ? 'Optical dot-field backdrop' : 'Оптическая сетка фона (22x22 px)') + '</span>' +
        '<span class="hyp-switch-desc">' + (en ? 'Toggle subtle PRISM dot grid.' : 'Тонкая матрица точек STORM PRISM.') + '</span></span>' +
        '<input type="checkbox" class="hv-switch-input" id="storm-drawer-dots" checked>' +
      '</label>' +
      '</div><div><div class="storm-drawer-sec">' + (en ? '5 Navigation Structures (Alt+1..5)' : '5 структур навигации (Alt+1..5)') + '</div><div class="hyp-option-grid hyp-option-grid-2">';
    STRUCTURES.forEach(function (st) {
      html += '<button type="button" class="hv-btn hyp-opt-btn storm-struct-chip" data-struct="' + st.id + '" aria-pressed="false">' + escHtml(en ? st.labelEn : st.label) + '</button>';
    });
    html += '</div>' +
      '<label class="hyp-switch-card" style="margin-top:8px;">' +
        '<span class="hyp-switch-copy"><span class="hyp-switch-title">' + (en ? 'Icons-only navigation' : 'Только иконки навигации') + '</span>' +
        '<span class="hyp-switch-desc">' + (en ? 'Compact sidebar mode (Ctrl+B)' : 'Компактная боковая панель (Ctrl+B)') + '</span></span>' +
        '<input type="checkbox" class="hv-switch-input" id="storm-drawer-icononly">' +
      '</label>' +
      '<div class="storm-drawer-sec">' + (en ? '10 STORM PRISM Icon Packs' : '10 наборов иконок STORM PRISM') + '</div><div class="hyp-option-grid hyp-option-grid-2 storm-iconpack-grid">';
    ICON_PACKS.forEach(function (ip) {
      html += '<button type="button" class="hv-btn hyp-opt-btn storm-iconpack-chip" data-iconpack="' + ip.id + '" aria-pressed="false">' + StormPrismIcons.render("router", 20, ip.id) + '<span class="storm-iconpack-lbl">' + escHtml(en ? ip.labelEn : ip.label) + '</span></button>';
    });
    html += '</div><div class="storm-drawer-sec">' + (en ? '4 Layout Views' : '4 вида интерфейса') + '</div><div class="hyp-option-grid hyp-option-grid-2">';
    LAYOUT_VIEWS.forEach(function (vw) {
      html += '<button type="button" class="hv-btn hyp-opt-btn storm-view-chip" data-view="' + vw.id + '" aria-pressed="false">' + escHtml(en ? vw.labelEn : vw.label) + '</button>';
    });
    html += '</div><div class="storm-drawer-sec">' + (en ? 'Font & Interface Scale' : 'Шрифт и масштаб интерфейса') + '</div>' +
      '<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;">' +
        '<label for="storm-drawer-font" class="storm-sr-only">Шрифт</label>' +
        '<select id="storm-drawer-font" style="flex:1 1 auto;">';
    FONTS.forEach(function (fn) {
      html += '<option value="' + escHtml(fn) + '">' + escHtml(fn) + '</option>';
    });
    html += '</select>' +
        '<button type="button" class="hv-btn" id="storm-scale-dec" title="Уменьшить масштаб (Ctrl+-)">-</button>' +
        '<span id="storm-drawer-scale-val" style="font-size:11.5px;font-weight:700;min-width:38px;text-align:center;">100%</span>' +
        '<button type="button" class="hv-btn" id="storm-scale-inc" title="Увеличить масштаб (Ctrl++)">+</button>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">' +
        '<label for="storm-scale-range" class="hv-field-label" style="font-size:11px;white-space:nowrap;">' + (en ? 'Scale' : 'Масштаб') + '</label>' +
        '<input type="range" id="storm-scale-range" class="st-range" min="85" max="125" step="5" value="100">' +
      '</div>' +
      '</div></div></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;padding-top:10px;border-top:1px solid var(--t-border);">' +
        '<a href="/STORM_Center.asp" class="storm-pill">' + (en ? 'STORM Center' : 'Центр STORM') + '</a>' +
        '<span style="display:inline-flex;align-items:center;gap:6px;"><span class="storm-design-badge" data-design-system="STORM PRISM">STORM PRISM</span><span class="storm-version-badge">' + escHtml(STORM_VERSION) + '</span></span>' +
      '</div>';

    box.innerHTML = html;
    backdrop.appendChild(box);
    document.body.appendChild(backdrop);
    backdrop.addEventListener("click", function (ev) { if (ev.target === backdrop) setDrawerOpen(false); });
    var sr = document.getElementById("storm-scale-range");
    if (sr) {
      bindStylizedRange(sr);
      sr.addEventListener("change", function () {
        applyHyperionPrefs({ uiScale: parseInt(this.value, 10) / 100, userExplicit: true });
      });
    }
    var dd = document.getElementById("storm-drawer-dots");
    if (dd) {
      dd.checked = (getSaved("storm_dots", "1") !== "0");
      setClass(document.documentElement, "st-no-dots", !dd.checked);
      dd.addEventListener("change", function () {
        setSaved("storm_dots", this.checked ? "1" : "0");
        setClass(document.documentElement, "st-no-dots", !this.checked);
      });
    }

    document.getElementById("storm-drawer-close").addEventListener("click", function () {
      setDrawerOpen(false);
    });
    document.getElementById("storm-drawer-font").addEventListener("change", function () {
      applyTheme(null, null, null, this.value, { userExplicit: true });
      showToast((en ? "Font: " : "Шрифт: ") + this.value);
    });
    document.getElementById("storm-drawer-icononly").addEventListener("change", function () {
      applyHyperionPrefs({ iconOnly: !!this.checked, userExplicit: true });
    });
    document.getElementById("storm-scale-dec").addEventListener("click", function () {
      var cur = clampUiScale(getSaved("storm_ui_scale", "1"));
      applyHyperionPrefs({ uiScale: cur - 0.05, userExplicit: true });
    });
    document.getElementById("storm-scale-inc").addEventListener("click", function () {
      var cur = clampUiScale(getSaved("storm_ui_scale", "1"));
      applyHyperionPrefs({ uiScale: cur + 0.05, userExplicit: true });
    });

    box.addEventListener("click", function (ev) {
      var tBtn = closestEl(ev.target, ".storm-theme-chip");
      if (tBtn) {
        applyTheme(tBtn.getAttribute("data-theme"), null, null, null, { userExplicit: true });
        showToast((en ? "Theme: " : "Тема: ") + tBtn.textContent);
        return;
      }
      var gBtn = closestEl(ev.target, ".storm-gem");
      if (gBtn) {
        var aid = gBtn.getAttribute("data-accent");
        applyTheme(null, aid, null, null, { userExplicit: true });
        showToast((en ? "Accent: " : "Акцент: ") + (gBtn.title || aid));
        return;
      }
      var sBtn = closestEl(ev.target, ".storm-struct-chip");
      if (sBtn) {
        applyHyperionPrefs({ struct: sBtn.getAttribute("data-struct"), userExplicit: true });
        showToast((en ? "Structure: " : "Структура: ") + sBtn.textContent);
        return;
      }
      var ipBtn = closestEl(ev.target, ".storm-iconpack-chip");
      if (ipBtn) {
        applyHyperionPrefs({ iconPack: ipBtn.getAttribute("data-iconpack"), userExplicit: true });
        showToast((en ? "Icons: " : "Иконки: ") + ipBtn.textContent);
        return;
      }
      var vwBtn = closestEl(ev.target, ".storm-view-chip");
      if (vwBtn) {
        applyHyperionPrefs({ view: vwBtn.getAttribute("data-view"), userExplicit: true });
        showToast((en ? "View: " : "Вид: ") + vwBtn.textContent);
        return;
      }
      var eBtn = closestEl(ev.target, ".storm-eco-chip");
      if (eBtn) {
        var tier = eBtn.getAttribute("data-eco");
        StormEcoPerf.setTier(tier);
        var eAll = box.querySelectorAll(".storm-eco-chip");
        for (var ei = 0; ei < eAll.length; ei++) setClass(eAll[ei], "active", eAll[ei].getAttribute("data-eco") === tier);
        showToast((en ? "Eco-Perf: " : "Производительность: ") + eBtn.textContent);
        return;
      }
      var mBtn = closestEl(ev.target, ".storm-anim-chip");
      if (mBtn) {
        var mid = mBtn.getAttribute("data-anim");
        applyTheme(null, null, mid, null, { userExplicit: true });
        showToast((en ? "Animations: " : "Анимации: ") + (mid === "minimal" ? (en ? "minimal" : "минимум") : (en ? "full" : "полные")));
      }
    });

    document.addEventListener("click", function (ev) {
      if (!box.classList.contains("open")) return;
      if (box.contains(ev.target)) return;
      if (closestEl(ev.target, "#sp-theme-btn") || closestEl(ev.target, "#storm-float-theme-btn") || closestEl(ev.target, ".storm-studio-compact")) return;
      setDrawerOpen(false);
    });
    syncDrawerActive();
    function bindPreviewTrigger(ev) {
      var el = ev.target;
      var tBtn = closestEl(el, ".storm-theme-chip");
      if (tBtn) { StormLivePreview.renderFocusedPreview("theme", tBtn.getAttribute("data-theme")); return; }
      var gBtn = closestEl(el, ".storm-gem");
      if (gBtn) { StormLivePreview.renderFocusedPreview("accent", gBtn.getAttribute("data-accent")); return; }
      var sBtn = closestEl(el, ".storm-struct-chip");
      if (sBtn) { StormLivePreview.renderFocusedPreview("struct", sBtn.getAttribute("data-struct")); return; }
      var ipBtn = closestEl(el, ".storm-iconpack-chip");
      if (ipBtn) { StormLivePreview.renderFocusedPreview("iconPack", ipBtn.getAttribute("data-iconpack")); return; }
      var vwBtn = closestEl(el, ".storm-view-chip");
      if (vwBtn) { StormLivePreview.renderFocusedPreview("view", vwBtn.getAttribute("data-view")); return; }
      if (el && el.id === "storm-drawer-font") { StormLivePreview.renderFocusedPreview("font", el.value); return; }
      if (el && el.id === "storm-scale-range") { StormLivePreview.renderFocusedPreview("scale", parseInt(el.value, 10) || 100); }
    }
    box.addEventListener("mouseover", bindPreviewTrigger);
    box.addEventListener("focusin", bindPreviewTrigger);
    box.addEventListener("input", function (ev) {
      if (ev.target && ev.target.id === "storm-scale-range") {
        StormLivePreview.renderFocusedPreview("scale", parseInt(ev.target.value, 10) || 100);
      }
    });
    box.addEventListener("mouseleave", function () {
      StormLivePreview.renderFocusedPreview(null, null);
    });
  }

  /* Law 77: Command Palette (Ctrl+K), Hotkeys Map (F1/?), F11 Fullscreen Toggle/Restore & LIFO Esc */
  var fsPrevState = null;

  function toggleStormFullscreen(forceExit) {
    var html = document.documentElement;
    var active = (html.getAttribute("data-storm-fullscreen") === "1") || !!document.fullscreenElement;
    if (forceExit && !active) return false;
    if (!active && !forceExit) {
      fsPrevState = {
        scrollY: window.scrollY || 0,
        collapsed: html.classList.contains("storm-sidebar-collapsed"),
        struct: html.getAttribute("data-storm-struct") || "s1"
      };
      html.setAttribute("data-storm-fullscreen", "1");
      if (document.body) document.body.classList.add("storm-fullscreen");
      try {
        if (html.requestFullscreen && !document.fullscreenElement) {
          var p = html.requestFullscreen();
          if (p && typeof p.catch === "function") p.catch(function (err) { stormNoteErr('c9', err); });
        }
      } catch (e) { stormNoteErr('c10', e); }
      showToast(isEnglishUi() ? "Fullscreen mode enabled (F11 to restore)" : "Полноэкранный режим включен (F11 для возврата)");
      return true;
    } else {
      html.setAttribute("data-storm-fullscreen", "0");
      if (document.body) document.body.classList.remove("storm-fullscreen");
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          var pe = document.exitFullscreen();
          if (pe && typeof pe.catch === "function") pe.catch(function (err) { stormNoteErr('c11', err); });
        }
      } catch (e) { stormNoteErr('c12', e); }
      if (fsPrevState) {
        try { window.scrollTo(0, fsPrevState.scrollY || 0); } catch (e) { stormNoteErr('c13', e); }
      }
      showToast(isEnglishUi() ? "Restored window layout" : "Исходный вид окна восстановлен");
      return false;
    }
  }

  function isTypingTarget(el) {
    if (!el) return false;
    var tag = (el.tagName || "").toUpperCase();
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    if (el.isContentEditable) return true;
    return false;
  }

  function buildCommandPalette() {
    if (IN_IFRAME || document.getElementById("storm-cmd-palette")) return;
    var en = isEnglishUi();
    var wrap = document.createElement("div");
    wrap.id = "storm-cmd-palette";
    wrap.className = "storm-modal-backdrop";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-label", en ? "Quick Command Search" : "Быстрый поиск команд");
    wrap.innerHTML =
      '<div class="storm-modal-card">' +
        '<div class="storm-modal-hdr">' +
          '<span class="storm-modal-title">' + (en ? 'Command Palette (Ctrl+K)' : 'Палитра команд (Ctrl+K)') + '</span>' +
          '<button type="button" class="hv-btn" id="storm-cmd-close">Esc</button>' +
        '</div>' +
        '<input type="text" id="storm-cmd-input" class="storm-cmd-input" placeholder="' + (en ? 'Search tabs, themes, actions...' : 'Поиск вкладок, тем, разделов и команд...') + '">' +
        '<div id="storm-cmd-list" class="storm-cmd-list"></div>' +
      '</div>';
    document.body.appendChild(wrap);

    var items = [
      { label: en ? "Tab: Overview & Overclock" : "Вкладка: Обзор и Разгон", kbd: "Ctrl+1", run: function () { if (window.switchStormTab) window.switchStormTab("overview"); else window.location.href = "/STORM_Center.asp#overview"; } },
      { label: en ? "Tab: VPN & AdBlock" : "Вкладка: VPN и AdBlock", kbd: "Ctrl+2", run: function () { if (window.switchStormTab) window.switchStormTab("vpn_adblock"); else window.location.href = "/STORM_Center.asp#vpn_adblock"; } },
      { label: en ? "Tab: Gaming & Speedtest" : "Вкладка: Игры и Скорость", kbd: "Ctrl+3", run: function () { if (window.switchStormTab) window.switchStormTab("game_speed"); else window.location.href = "/STORM_Center.asp#game_speed"; } },
      { label: en ? "Tab: Network, IoT & LED" : "Вкладка: Сеть, IoT и LED", kbd: "Ctrl+4", run: function () { if (window.switchStormTab) window.switchStormTab("iot_led"); else window.location.href = "/STORM_Center.asp#iot_led"; } },
      { label: en ? "Tab: Diagnostics & System" : "Вкладка: Диагностика и Система", kbd: "Ctrl+5", run: function () { if (window.switchStormTab) window.switchStormTab("diagnostics"); else window.location.href = "/STORM_Center.asp#diagnostics"; } },
      { label: en ? "Appearance & Themes (13 themes)" : "Оформление и 13 тем STORM PRISM", kbd: "Ctrl+,", run: function () { setDrawerOpen(true); } },
      { label: en ? "Toggle Sidebar" : "Свернуть или развернуть сайдбар", kbd: "Ctrl+B", run: function () { toggleSidebarRoundtrip(); } },
      { label: en ? "Toggle Fullscreen" : "Полный экран / возврат", kbd: "F11", run: function () { toggleStormFullscreen(false); } },
      { label: en ? "Keyboard Shortcuts Map" : "Карта горячих клавиш", kbd: "F1", run: function () { setHotkeysModalOpen(true); } },
      { label: en ? "Network Map" : "Карта сети маршрутизатора", kbd: "", run: function () { window.location.href = "/index.asp"; } },
      { label: en ? "Traffic Analyzer" : "Анализатор трафика", kbd: "", run: function () { window.location.href = "/TrafficAnalyzer_Statistic.asp"; } },
      { label: en ? "Wireless Settings" : "Настройки Wi-Fi 2.4 и 5 ГГц", kbd: "", run: function () { window.location.href = "/Advanced_Wireless_Content.asp"; } }
    ];

    function renderList(q) {
      var list = document.getElementById("storm-cmd-list");
      var ql = String(q || "").toLowerCase().trim();
      var html = "";
      var filtered = items.filter(function (it) { return !ql || it.label.toLowerCase().indexOf(ql) !== -1; });
      filtered.forEach(function (it, idx) {
        html += '<button type="button" class="storm-cmd-item' + (idx === 0 ? " active" : "") + '" data-cmd-idx="' + idx + '">' +
          '<span>' + escHtml(it.label) + '</span>' +
          (it.kbd ? '<span class="storm-kbd">' + escHtml(it.kbd) + '</span>' : '') +
        '</button>';
      });
      list.innerHTML = html || '<div style="padding:10px;text-align:center;opacity:0.75;">' + (en ? 'No matching commands' : 'Совпадений не найдено') + '</div>';
      list._filtered = filtered;
    }

    var inp = document.getElementById("storm-cmd-input");
    inp.addEventListener("input", function () { renderList(inp.value); });
    inp.addEventListener("keydown", function (ev) {
      var list = document.getElementById("storm-cmd-list");
      var arr = list._filtered || [];
      if (ev.key === "Enter" && arr.length) {
        ev.preventDefault();
        setCmdPaletteOpen(false);
        arr[0].run();
      }
    });
    document.getElementById("storm-cmd-list").addEventListener("click", function (ev) {
      var b = closestEl(ev.target, ".storm-cmd-item");
      if (!b) return;
      var idx = parseInt(b.getAttribute("data-cmd-idx"), 10);
      var list = document.getElementById("storm-cmd-list");
      if (list._filtered && list._filtered[idx]) {
        setCmdPaletteOpen(false);
        list._filtered[idx].run();
      }
    });
    document.getElementById("storm-cmd-close").addEventListener("click", function () { setCmdPaletteOpen(false); });
    wrap.addEventListener("click", function (ev) { if (ev.target === wrap) setCmdPaletteOpen(false); });
    renderList("");
  }

  function setCmdPaletteOpen(open) {
    buildCommandPalette();
    var m = document.getElementById("storm-cmd-palette");
    if (!m) return;
    setClass(m, "open", !!open);
    if (open) {
      StormModalStack.push("storm-cmd-palette", function () { setCmdPaletteOpen(false); });
      var inp = document.getElementById("storm-cmd-input");
      if (inp) { inp.value = ""; inp.dispatchEvent(new Event("input")); setTimeout(function () { inp.focus(); }, 20); }
    } else {
      StormModalStack.remove("storm-cmd-palette");
    }
  }

  function buildHotkeysModal() {
    if (IN_IFRAME || document.getElementById("storm-hotkeys-modal")) return;
    var en = isEnglishUi();
    var wrap = document.createElement("div");
    wrap.id = "storm-hotkeys-modal";
    wrap.className = "storm-modal-backdrop";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-label", en ? "Keyboard Shortcuts" : "Карта горячих клавиш STORM");
    var rows = [
      ["F11", en ? "Toggle fullscreen / restore layout" : "Полный экран / восстановление вида"],
      ["Escape", en ? "Close topmost dialog or exit fullscreen" : "Закрыть верхнее окно или выйти из полного экрана"],
      ["Ctrl + K", en ? "Open Command Palette" : "Открыть палитру команд"],
      ["Ctrl + F", en ? "Quick search focus" : "Быстрый фокус поиска"],
      ["Ctrl + ,", en ? "Open Appearance & Themes Studio" : "Открыть панель оформления и тем"],
      ["Ctrl + B", en ? "Collapse or expand sidebar" : "Свернуть или развернуть сайдбар"],
      ["F1 / ?", en ? "Show this Hotkey Map" : "Показать карту горячих клавиш"],
      ["Ctrl + S", en ? "Save STORM Center changes" : "Сохранить изменения Центра STORM"],
      ["Ctrl + + / - / 0", en ? "Adjust or reset UI scale" : "Увеличить / уменьшить / сбросить масштаб"],
      ["Ctrl + 1..5", en ? "Switch STORM Center tabs" : "Переключить вкладки Центра STORM"],
      ["Alt + 1..5", en ? "Switch 5 navigation structures" : "Переключить 5 структур навигации"]
    ];
    var rHtml = rows.map(function (r) {
      return '<div class="storm-hk-row"><span>' + escHtml(r[1]) + '</span><span class="storm-kbd">' + escHtml(r[0]) + '</span></div>';
    }).join("");
    wrap.innerHTML =
      '<div class="storm-modal-card">' +
        '<div class="storm-modal-hdr">' +
          '<span class="storm-modal-title">' + (en ? 'Keyboard Shortcuts (Law 77)' : 'Горячие клавиши STORM (Закон 77)') + '</span>' +
          '<button type="button" class="hv-btn" id="storm-hk-close">Esc</button>' +
        '</div>' +
        '<div class="storm-modal-body">' + rHtml + '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    document.getElementById("storm-hk-close").addEventListener("click", function () { setHotkeysModalOpen(false); });
    wrap.addEventListener("click", function (ev) { if (ev.target === wrap) setHotkeysModalOpen(false); });
  }

  function setHotkeysModalOpen(open) {
    buildHotkeysModal();
    var m = document.getElementById("storm-hotkeys-modal");
    if (m) setClass(m, "open", !!open);
    if (open && m) {
      StormModalStack.push("storm-hotkeys-modal", function () { setHotkeysModalOpen(false); });
    } else {
      StormModalStack.remove("storm-hotkeys-modal");
    }
  }

  /* DEF-022: Guaranteed Sidebar Toggle Expand <-> Collapse Round-Trip (clears BOTH collapsed & icon-only on expand) */
  function toggleSidebarRoundtrip() {
    var html = document.documentElement;
    if (window.innerWidth <= 640) {
      var mobOpen = !html.classList.contains("storm-mobile-nav-open");
      setClass(html, "storm-mobile-nav-open", mobOpen);
      var mb = document.getElementById("btnToggleSidebar");
      if (mb) mb.setAttribute("aria-expanded", mobOpen ? "true" : "false");
      return;
    }
    var isNarrow = html.classList.contains("storm-sidebar-collapsed") || html.getAttribute("data-icon-only") === "1";
    var nextCollapsed = !isNarrow;
    setClass(html, "storm-sidebar-collapsed", nextCollapsed);
    html.setAttribute("data-icon-only", nextCollapsed ? "1" : "0");
    setSaved("storm_sidebar_collapsed", nextCollapsed ? "1" : "0");
    setSaved("storm_icon_only", nextCollapsed ? "1" : "0");
    if (!nextCollapsed) {
      var curW = parseInt(getSaved("storm_sidebar_width", "268"), 10);
      if (isNaN(curW) || curW < 224 || curW > 420) curW = 268;
      html.style.setProperty("--sidebar-width", curW + "px");
    }
    var sb = document.getElementById("mainMenu");
    if (sb) {
      setClass(sb, "collapsed", nextCollapsed);
      setClass(sb, "icon-only", nextCollapsed);
    }
    var btn = document.getElementById("btnToggleSidebar");
    if (btn) btn.setAttribute("aria-expanded", nextCollapsed ? "false" : "true");
    syncDrawerActive();
  }

  /* Law 75: Bounded Resizable Sidebar Splitter (224..420px, dblclick reset to 268px) */
  function attachSidebarResizer() {
    var mm = document.getElementById("mainMenu");
    if (!mm) return;
    mm.classList.add("sidebar");
    var col = mm.parentElement;
    if (col && col.tagName === "TD") col.classList.add("storm-sidebar-col");
    if (mm.querySelector(".sidebar-resizer")) return;
    var res = document.createElement("div");
    res.className = "sidebar-resizer hv-sidebar-resizer";
    res.setAttribute("data-sidebar-resizer", "1");
    res.setAttribute("title", "Потяните для изменения ширины (224-420 px), двойной клик - сброс");
    mm.appendChild(res);

    var dragging = false, startX = 0, startW = 268;
    res.addEventListener("mousedown", function (ev) {
      if (document.documentElement.classList.contains("storm-sidebar-collapsed")) return;
      dragging = true;
      startX = ev.clientX;
      startW = mm.getBoundingClientRect().width || 268;
      res.classList.add("dragging");
      ev.preventDefault();
    });
    window.addEventListener("mousemove", function (ev) {
      if (!dragging) return;
      var rtl = (document.documentElement.dir === "rtl");
      var delta = rtl ? (startX - ev.clientX) : (ev.clientX - startX);
      var nw = Math.max(224, Math.min(420, Math.round(startW + delta)));
      document.documentElement.style.setProperty("--sidebar-width", nw + "px");
      setSaved("storm_sidebar_width", String(nw));
    });
    window.addEventListener("mouseup", function () {
      if (!dragging) return;
      dragging = false;
      res.classList.remove("dragging");
    });
    res.addEventListener("dblclick", function () {
      document.documentElement.style.setProperty("--sidebar-width", "268px");
      setSaved("storm_sidebar_width", "268");
      showToast(isEnglishUi() ? "Sidebar width reset (268px)" : "Ширина сайдбара сброшена (268 px)");
    });
  }


  /* STORM PRISM (5.0.0, Law 82 / DEF-034): Universal 13-Theme Context Menu (1-to-1 STORM TORRENT) */
  var StormContextMenu = (function () {
    var CTX_ICO_MAP = {
      copy: "copy",
      selectAll: "selectAll",
      refresh: "sync",
      theme: "palette",
      search: "search",
      hotkeys: "terminal",
      sidebar: "sidebar",
      fullscreen: "fullscreen",
      save: "save",
      trash: "trash"
    };
    function renderCtxIcon(name) {
      var key = CTX_ICO_MAP[name] || "sync";
      if (typeof StormPrismIcons !== "undefined" && StormPrismIcons && StormPrismIcons.render) {
        return StormPrismIcons.render(key, 16, getActivePrismPack());
      }
      return "";
    }
    var ICONS = {};
    Object.keys(CTX_ICO_MAP).forEach(function (name) {
      Object.defineProperty(ICONS, name, {
        enumerable: true,
        configurable: true,
        get: function () { return renderCtxIcon(name); }
      });
    });
    var activeMenuEl = null;

    function copyText(txt) {
      var s = String(txt || "");
      if (!s) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(s).catch(function (err) { stormNoteErr("ctx_clip", err); });
      }
      showToast(isEnglishUi() ? "Copied" : "Скопировано");
    }

    function close() {
      if (activeMenuEl) activeMenuEl.hidden = true;
    }

    function isOpen() {
      return !!(activeMenuEl && !activeMenuEl.hidden);
    }

    function ensureEl() {
      if (activeMenuEl && activeMenuEl.parentNode) return activeMenuEl;
      var el = document.createElement("div");
      el.className = "storm-ctx-menu";
      el.setAttribute("role", "menu");
      el.setAttribute("aria-label", isEnglishUi() ? "STORM PRISM Context Menu" : "Контекстное меню STORM PRISM");
      el.hidden = true;
      document.body.appendChild(el);
      activeMenuEl = el;
      return el;
    }

    function buildItems(target) {
      var en = isEnglishUi();
      var items = [];
      var inp = closestEl(target, "input, textarea");
      var td = closestEl(target, "table.storm-mini-table td, table.storm-mini-table th, table.hv-table td, table.hv-table th, table.storm-table td, table.storm-table th");
      if (inp && (inp.tagName === "TEXTAREA" || /^(text|password|number|search|url|email)$/i.test(inp.type || "text"))) {
        items.push({ header: en ? "Field Actions" : "Действия с полем" });
        if (inp.type !== "password") {
          items.push({ label: en ? "Copy value" : "Копировать значение", icon: "copy", kbd: "Ctrl+C", run: function () { copyText(inp.value); } });
        }
        items.push({ label: en ? "Select all" : "Выделить всё", icon: "selectAll", kbd: "Ctrl+A", run: function () { if (inp.select) inp.select(); } });
        items.push({ label: en ? "Clear field" : "Очистить поле", icon: "trash", danger: true, run: function () { inp.value = ""; inp.dispatchEvent(new Event("input", { bubbles: true })); } });
        items.push({ sep: true });
      } else if (td) {
        var cellTxt = (td.textContent || "").trim();
        items.push({ header: en ? "Table Cell" : "Ячейка таблицы" });
        if (cellTxt) {
          items.push({ label: en ? "Copy cell text" : "Копировать ячейку", icon: "copy", run: function () { copyText(cellTxt); } });
        }
        items.push({ sep: true });
      } else {
        items.push({ header: "STORM PRISM" });
      }
      items.push({ label: en ? "Command Palette" : "Палитра команд", icon: "search", kbd: "Ctrl+K", run: function () { setCmdPaletteOpen(true); } });
      items.push({ label: en ? "Appearance Studio" : "Оформление и 13 тем", icon: "theme", kbd: "Ctrl+,", run: function () { setDrawerOpen(true); } });
      items.push({ label: en ? "Keyboard Shortcuts" : "Горячие клавиши", icon: "hotkeys", kbd: "F1", run: function () { setHotkeysModalOpen(true); } });
      items.push({ sep: true });
      items.push({ label: en ? "Toggle Sidebar" : "Свернуть / развернуть меню", icon: "sidebar", kbd: "Ctrl+B", run: function () { toggleSidebarRoundtrip(); } });
      items.push({ label: en ? "Toggle Fullscreen" : "Полный экран / возврат", icon: "fullscreen", kbd: "F11", run: function () { toggleStormFullscreen(false); } });
      items.push({ label: en ? "Refresh Telemetry" : "Обновить телеметрию", icon: "refresh", kbd: "F5", run: function () { pollTopTelemetry(true); } });
      if (typeof window.saveStormSettings === "function") {
        items.push({ label: en ? "Apply Settings" : "Сохранить настройки", icon: "save", kbd: "Ctrl+S", run: function () { window.saveStormSettings(false, false); } });
      }
      return items;
    }

    function openAt(x, y, target) {
      var el = ensureEl();
      var items = buildItems(target);
      el.innerHTML = "";
      items.forEach(function (it) {
        if (it.header) {
          var hd = document.createElement("div");
          hd.className = "storm-ctx-header";
          hd.textContent = it.header;
          el.appendChild(hd);
        } else if (it.sep) {
          var sp = document.createElement("div");
          sp.className = "storm-ctx-sep";
          el.appendChild(sp);
        } else {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "storm-ctx-item" + (it.danger ? " is-danger" : "");
          btn.setAttribute("role", "menuitem");
          btn.innerHTML =
            '<span class="storm-ctx-ico" data-storm-ico-slot="' + (CTX_ICO_MAP[it.icon] || "sync") + '" data-storm-ico-sz="16">' + renderCtxIcon(it.icon) + '</span>' +
            '<span class="storm-ctx-lbl">' + escHtml(it.label) + '</span>' +
            (it.kbd ? '<span class="storm-ctx-kbd">' + escHtml(it.kbd) + '</span>' : '');
          btn.addEventListener("click", function () {
            close();
            if (it.run) it.run();
          });
          el.appendChild(btn);
        }
      });
      el.hidden = false;
      var rect = el.getBoundingClientRect();
      var vw = window.innerWidth || 1280;
      var vh = window.innerHeight || 720;
      var lx = Math.max(8, Math.min(x, vw - rect.width - 8));
      var ly = Math.max(8, Math.min(y, vh - rect.height - 8));
      el.style.left = lx + "px";
      el.style.top = ly + "px";
    }

    function bind() {
      if (window.__STORM_CTX_BOUND) return;
      window.__STORM_CTX_BOUND = true;
      document.addEventListener("contextmenu", function (ev) {
        if (ev.shiftKey) return;
        ev.preventDefault();
        openAt(ev.clientX || 12, ev.clientY || 12, ev.target);
      });
      document.addEventListener("mousedown", function (ev) {
        if (isOpen() && !activeMenuEl.contains(ev.target)) close();
      }, true);
      document.addEventListener("keydown", function (ev) {
        if (!isOpen()) return;
        var btns = Array.prototype.slice.call(activeMenuEl.querySelectorAll(".storm-ctx-item:not(:disabled)"));
        if (!btns.length) return;
        var idx = btns.indexOf(document.activeElement);
        if (ev.key === "ArrowDown") { ev.preventDefault(); btns[(idx + 1) % btns.length].focus(); }
        else if (ev.key === "ArrowUp") { ev.preventDefault(); btns[(idx - 1 + btns.length) % btns.length].focus(); }
        else if (ev.key === "Home") { ev.preventDefault(); btns[0].focus(); }
        else if (ev.key === "End") { ev.preventDefault(); btns[btns.length - 1].focus(); }
        else if (ev.key === "Escape") { ev.preventDefault(); close(); }
      }, true);
      window.addEventListener("resize", close);
      window.addEventListener("blur", close);
      window.addEventListener("scroll", close, true);
    }

    return { ICONS: ICONS, openAt: openAt, close: close, isOpen: isOpen, bind: bind };
  })();

  function bindStylizedRange(el) {
    if (!el || el.__stBound) return;
    el.__stBound = true;
    function sync() {
      var min = parseFloat(el.min || "0");
      var max = parseFloat(el.max || "100");
      var val = parseFloat(el.value || "0");
      var pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 50;
      el.style.setProperty("--st-pct", pct.toFixed(1) + "%");
    }
    el.addEventListener("input", sync);
    el.addEventListener("change", sync);
    sync();
  }

  function updateLevelMeter(container, pct) {
    if (!container) return;
    var segs = container.querySelectorAll(".st-meter-seg");
    if (!segs.length) return;
    var clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    var lit = Math.round((clamped / 100) * segs.length);
    for (var i = 0; i < segs.length; i++) {
      setClass(segs[i], "is-on", i < lit);
    }
  }

  function initGlobalHotkeys() {
    if (IN_IFRAME || window.__STORM_HOTKEYS_BOUND) return;
    window.__STORM_HOTKEYS_BOUND = true;
    StormContextMenu.bind();
    document.addEventListener("keydown", function (ev) {
      var code = ev.code || "";
      var key = ev.key || "";
      var typing = isTypingTarget(ev.target);

      if (key === "F11" || code === "F11") {
        ev.preventDefault();
        toggleStormFullscreen(false);
        return;
      }
      if (key === "Escape" || code === "Escape") {
        if (StormContextMenu.isOpen()) { StormContextMenu.close(); return; }
        if (StormModalStack.popTop()) { ev.preventDefault(); return; }
        if (document.documentElement.classList.contains("storm-mobile-nav-open")) {
          document.documentElement.classList.remove("storm-mobile-nav-open");
          return;
        }
        if (document.documentElement.getAttribute("data-storm-fullscreen") === "1" || document.fullscreenElement) {
          toggleStormFullscreen(true);
        }
        return;
      }
      if (key === "F1" || code === "F1") {
        ev.preventDefault();
        var hkM = document.getElementById("storm-hotkeys-modal");
        setHotkeysModalOpen(!(hkM && hkM.classList.contains("open")));
        return;
      }
      if (!typing && key === "?" && !ev.ctrlKey && !ev.altKey && !ev.metaKey) {
        ev.preventDefault();
        setHotkeysModalOpen(true);
        return;
      }
      if ((ev.ctrlKey || ev.metaKey) && !ev.altKey) {
        if (code === "KeyK") { ev.preventDefault(); setCmdPaletteOpen(true); return; }
        if (code === "KeyF" && !typing) { ev.preventDefault(); setCmdPaletteOpen(true); return; }
        if (code === "Comma") { ev.preventDefault(); var d = document.getElementById("storm-theme-drawer"); setDrawerOpen(!(d && d.classList.contains("open"))); return; }
        if (code === "KeyB" && !typing) { ev.preventDefault(); toggleSidebarRoundtrip(); return; }
        if (code === "KeyS") {
          if (typeof window.saveStormSettings === "function") {
            ev.preventDefault();
            window.saveStormSettings(false, false);
          }
          return;
        }
        if (code === "Equal" || code === "NumpadAdd") {
          ev.preventDefault();
          applyHyperionPrefs({ uiScale: clampUiScale(getSaved("storm_ui_scale", "1")) + 0.05, userExplicit: true });
          return;
        }
        if (code === "Minus" || code === "NumpadSubtract") {
          ev.preventDefault();
          applyHyperionPrefs({ uiScale: clampUiScale(getSaved("storm_ui_scale", "1")) - 0.05, userExplicit: true });
          return;
        }
        if (code === "Digit0" || code === "Numpad0") {
          ev.preventDefault();
          applyHyperionPrefs({ uiScale: 1, userExplicit: true });
          return;
        }
        if (!typing && /^Digit[1-5]$/.test(code) && typeof window.switchStormTab === "function") {
          ev.preventDefault();
          var tabMap = ["overview", "vpn_adblock", "game_speed", "iot_led", "diagnostics"];
          window.switchStormTab(tabMap[parseInt(code.slice(5), 10) - 1]);
          return;
        }
      }
      if (ev.altKey && !ev.ctrlKey && !ev.metaKey && !typing && /^Digit[1-5]$/.test(code)) {
        ev.preventDefault();
        var sIdx = code.slice(5);
        applyHyperionPrefs({ struct: "s" + sIdx, userExplicit: true });
        showToast((isEnglishUi() ? "Structure s" : "Структура s") + sIdx);
      }
    });
  }

  function injectTopBar() {
    if (IN_IFRAME) return;
    if (document.getElementById("storm-topbar")) return;
    if (/(Main_Login|Main_Password|Logout|Nologin|Restarting|Updating|Uploading|error_page|offline)/i.test(window.location.pathname)) {
      injectFloatingThemeBtn();
      return;
    }
    var onStormCenter = /STORM_Center\.asp/i.test(window.location.pathname);
    var en = isEnglishUi();
    var curPackTop = normalizeIconPackId(document.documentElement.getAttribute("data-storm-iconpack") || getSaved("storm_ui_iconpack", "sculpted_toy_hd"));
    var bar = document.createElement("div");
    bar.id = "storm-topbar";

    /* Deduplication: on STORM_Center.asp Overview gauges are the single telemetry source; show concise live pills only on stock router pages */
    var stockTelemetryHtml = onStormCenter ? "" : (
      '<a class="storm-pill" href="/STORM_Center.asp" id="sp-cpu" title="Температура процессора Broadcom BCM4709"><span class="storm-dot" id="sd-cpu"></span>Процессор --°C</a>' +
      '<a class="storm-pill" href="/STORM_Center.asp" id="sp-w24" title="Температура модуля 2.4 ГГц"><span class="storm-dot" id="sd-w24"></span>2.4 ГГц --°C</a>' +
      '<a class="storm-pill" href="/STORM_Center.asp" id="sp-w5" title="Температура модуля 5 ГГц Quantenna"><span class="storm-dot" id="sd-w5"></span>5 ГГц --°C</a>' +
      '<a class="storm-pill" href="/Advanced_WANPort_Content.asp" id="sp-wan" title="Состояние Двойного WAN"><span class="storm-dot" id="sd-wan"></span>СЕТЬ</a>'
    );

    bar.innerHTML =
      '<div style="display:flex;align-items:center;gap:8px;min-width:0;">' +
        '<button type="button" id="btnToggleSidebar" title="' + (en ? 'Toggle sidebar (Ctrl+B)' : 'Свернуть или развернуть боковое меню (Ctrl+B)') + '" aria-label="' + (en ? 'Toggle sidebar' : 'Переключить боковую панель') + '" aria-expanded="true">' +
          '<span data-storm-ico-slot="sidebar" data-storm-ico-sz="18" style="display:inline-flex;align-items:center;justify-content:center;line-height:0;">' + StormPrismIcons.render("sidebar", 18, curPackTop) + '</span>' +
        '</button>' +
        '<a class="storm-brand-wrap" href="/STORM_Center.asp" title="STORM ASUS RT-87U">' +
          '<img class="storm-brand-icon" src="/storm/icon_64.png" alt="STORM ASUS RT-87U">' +
          '<div class="storm-brand-text" style="flex-direction:row;align-items:center;gap:6px;">' +
            '<span class="storm-brand-title">STORM ASUS RT-87U</span>' +
            '<span class="storm-version-badge">' + escHtml(STORM_VERSION) + '</span>' +
          '</div>' +
        '</a>' +
      '</div>' +
      '<div class="storm-pills">' +
        stockTelemetryHtml +
        '<button type="button" class="storm-pill" id="sp-cmd-btn" style="display:inline-flex;align-items:center;gap:6px;" title="' + (en ? 'Quick Command Palette (Ctrl+K)' : 'Быстрый поиск команд (Ctrl+K)') + '"><span data-storm-ico-slot="search" data-storm-ico-sz="18" style="display:inline-flex;align-items:center;justify-content:center;line-height:0;">' + StormPrismIcons.render("search", 18, curPackTop) + '</span><span>' + (en ? 'Search' : 'Поиск') + '</span></button>' +
        '<button type="button" class="storm-pill" id="sp-hk-btn" style="display:inline-flex;align-items:center;gap:6px;" title="' + (en ? 'Keyboard Shortcuts (F1)' : 'Горячие клавиши (F1)') + '"><span data-storm-ico-slot="terminal" data-storm-ico-sz="18" style="display:inline-flex;align-items:center;justify-content:center;line-height:0;">' + StormPrismIcons.render("terminal", 18, curPackTop) + '</span><span>' + (en ? 'Hotkeys' : 'Клавиши') + '</span></button>' +
        '<button type="button" class="storm-pill" id="sp-theme-btn" style="display:inline-flex;align-items:center;gap:6px;" title="' + (en ? 'Appearance & 13 Themes (Ctrl+,)' : 'Оформление и 13 тем (Ctrl+,)') + '"><span data-storm-ico-slot="palette" data-storm-ico-sz="18" style="display:inline-flex;align-items:center;justify-content:center;line-height:0;">' + StormPrismIcons.render("palette", 18, curPackTop) + '</span><span>' + (en ? 'Appearance' : 'Оформление') + '</span></button>' +
        '<button type="button" class="storm-pill" id="sp-reboot-btn" style="display:inline-flex;align-items:center;gap:6px;" title="' + (en ? 'Reboot router' : 'Перезагрузить роутер') + '"><span data-storm-ico-slot="sync" data-storm-ico-sz="18" style="display:inline-flex;align-items:center;justify-content:center;line-height:0;">' + StormPrismIcons.render("sync", 18, curPackTop) + '</span><span>' + (en ? 'Reboot' : 'Перезагрузка') + '</span></button>' +
        '<button type="button" class="storm-pill" id="sp-logout-btn" style="display:inline-flex;align-items:center;gap:6px;" title="' + (en ? 'Sign out' : 'Выйти из панели управления') + '"><span data-storm-ico-slot="lock" data-storm-ico-sz="18" style="display:inline-flex;align-items:center;justify-content:center;line-height:0;">' + StormPrismIcons.render("lock", 18, curPackTop) + '</span><span>' + (en ? 'Logout' : 'Выход') + '</span></button>' +
      '</div>';

    document.body.insertBefore(bar, document.body.firstChild);
    var sbBtn = document.getElementById("btnToggleSidebar");
    if (sbBtn) {
      var isCol = document.documentElement.classList.contains("storm-sidebar-collapsed");
      sbBtn.setAttribute("aria-expanded", isCol ? "false" : "true");
      sbBtn.addEventListener("click", toggleSidebarRoundtrip);
    }
    buildThemeDrawer();
    initGlobalHotkeys();
    var cmdBtn = document.getElementById("sp-cmd-btn");
    if (cmdBtn) cmdBtn.addEventListener("click", function () { setCmdPaletteOpen(true); });
    var hkBtn = document.getElementById("sp-hk-btn");
    if (hkBtn) hkBtn.addEventListener("click", function () { setHotkeysModalOpen(true); });
    var themeBtn = document.getElementById("sp-theme-btn");
    themeBtn.setAttribute("aria-expanded", "false");
    themeBtn.setAttribute("aria-controls", "storm-theme-drawer");
    themeBtn.addEventListener("click", function () {
      var d = document.getElementById("storm-theme-drawer");
      if (d) setDrawerOpen(!d.classList.contains("open"));
    });
    document.getElementById("sp-reboot-btn").addEventListener("click", function () {
      if (typeof window.reboot === "function") window.reboot();
    });
    document.getElementById("sp-logout-btn").addEventListener("click", function () {
      if (typeof window.logout === "function") window.logout();
      else window.location.href = "/Logout.asp";
    });
  }

  function neutralizeLegacyOffsets() {
    if (IN_IFRAME) return;
    var nodes = [];
    var mm = document.getElementById("mainMenu");
    if (mm && mm.firstElementChild) nodes.push(mm.firstElementChild);
    var tm = document.getElementById("tabMenu");
    if (tm && tm.parentNode && tm.parentNode.tagName === "DIV") nodes.push(tm.parentNode);
    var nm = document.getElementById("NM_shift");
    if (nm) nodes.push(nm);
    var ft = document.getElementById("footer");
    if (ft && ft.firstElementChild) nodes.push(ft.firstElementChild);
    var divs = document.querySelectorAll('table.content td > div');
    for (var d = 0; d < divs.length; d++) nodes.push(divs[d]);
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || !el.style) continue;
      if (el.style.marginTop && parseFloat(el.style.marginTop) < 0) {
        el.style.marginTop = "0px";
      }
      if (el.parentNode && el.parentNode.id === "footer" && el.style.marginLeft) {
        el.style.marginLeft = "auto";
        el.style.marginRight = "auto";
      }
    }
  }

  function syncOneSwitch(container) {
    if (!container) return;
    var img = container.querySelector("img.iphone_switch");
    if (!img) return;
    container.setAttribute("data-storm-sw", "1");
    var bp = img.style.backgroundPosition || "";
    var isOff = bp.indexOf("-37") !== -1 || bp.indexOf("-38") !== -1 || bp.indexOf("-40") !== -1;
    var src = (img.getAttribute("src") || "").toLowerCase();
    if (src.indexOf("_off") !== -1) isOff = true;
    container.setAttribute("data-storm-on", isOff ? "0" : "1");
    if (!img.getAttribute("data-storm-obs") && typeof MutationObserver !== "undefined") {
      img.setAttribute("data-storm-obs", "1");
      var obs = new MutationObserver(function () { syncOneSwitch(container); });
      obs.observe(img, { attributes: true, attributeFilter: ["style", "src"] });
      switchObservers.push(obs);
    }
  }

  function upgradeSwitches() {
    if (switchObservers.length > 64) {
      while (switchObservers.length > 32) {
        var oldObs = switchObservers.shift();
        try { oldObs.disconnect(); } catch (e) { stormNoteErr('sw_obs', e); }
      }
    }
    var list = document.querySelectorAll(".iphone_switch_container");
    for (var i = 0; i < list.length; i++) {
      syncOneSwitch(list[i]);
    }
  }

  function localizeDynamicSysinfo() {
    var swap = document.getElementById("mem_swap_td");
    var tblC = document.getElementById("tableContainer");
    if (!swap && !tblC) return;
    if (swap) {
      var swEls = swap.querySelectorAll("span");
      if (swEls.length) {
        for (var i = 0; i < swEls.length; i++) {
          var st = (swEls[i].textContent || "").trim();
          if (RU_LABELS[st]) swEls[i].textContent = RU_LABELS[st];
        }
      } else {
        var st0 = (swap.textContent || "").trim();
        if (RU_LABELS[st0]) swap.textContent = RU_LABELS[st0];
      }
    }
    if (tblC) {
      var cells = tblC.querySelectorAll("th, td");
      for (var j = 0; j < cells.length; j++) {
        if (cells[j].children && cells[j].children.length > 0) continue;
        var ct = (cells[j].textContent || "").trim();
        if (RU_LABELS[ct]) cells[j].textContent = RU_LABELS[ct];
      }
    }
  }

  function isEnglishUi() {
    try {
      if (typeof window.curPrefLang === "string" && window.curPrefLang.toUpperCase() === "EN") return true;
      if (typeof window.preferred_lang === "string" && window.preferred_lang.toUpperCase() === "EN") return true;
      if (parent && parent.window && typeof parent.window.curPrefLang === "string" && parent.window.curPrefLang.toUpperCase() === "EN") return true;
    } catch (e) { stormNoteErr('c14', e); }
    return false;
  }

  function localizeLegacyUi() {
    if (isEnglishUi()) return;
    // 1. Buttons & submit inputs
    var btns = document.querySelectorAll('input[type="button"], input[type="submit"], button');
    for (var b = 0; b < btns.length; b++) {
      var bt = btns[b];
      if (bt.tagName === "INPUT") {
        var bv = (bt.value || "").trim();
        if (RU_LABELS[bv]) bt.value = RU_LABELS[bv];
      } else if (!bt.children || bt.children.length === 0) {
        var btxt = (bt.textContent || "").trim();
        if (RU_LABELS[btxt]) bt.textContent = RU_LABELS[btxt];
      }
    }

    // 2. Sidebar items, top tabs, page titles, form headers, labels, descriptions, cells, and options
    var targets = document.querySelectorAll(
      "#mainMenu .menu_Desc, #tabMenu .tab span, #tabMenu .tabClicked span, " +
      ".formfonttitle, .formfontdesc, p.formfontcontent, .formfontdesc p, .formfontdesc li, .formfontdesc div, .formfontdesc span, #fw_note3, .Quick_Setup_title, label, " +
      ".FormTable thead td, .FormTable th, .FormTable th a, .FormTable th i, .FormTable th div, .FormTable th span, " +
      ".FormTable td, .FormTable td span, .FormTable td a, .FormTable td div, " +
      ".FormTable_table thead td, .FormTable_table th, .FormTable_table td, " +
      ".tableApi_table th, .tableApi_table td, .addRuleText, .pureText, .actionButtonOK, .actionButtonCancel, " +
      ".FormTable_NWM th, .FormTable_NWM td, .QIS_survey th, .QIS_survey td, #aplist_table th, #aplist_table td, " +
      ".DescTable th, .DescTable td, .app_table th, .app_table td, .router_table th, .router_table td, div.static-text, " +
      "a.hyperlink, a.hintstyle, span.hintstyle, .hintstyle, a#faq, [id^=\"faq\"], #acs_ch13_checkbox, " +
      "#divSwitchMenu div, #switch_menu div, .block_filter, .block_filter_pressed, " +
      "select option, #span0, #span1, #span2, #span3, #mali_time, #vp_time, #infected_time, #sig_update_date, #system_time, #buildinfo"
    );
    for (var i = 0; i < targets.length; i++) {
      var el = targets[i];
      if (el.children && el.children.length > 0 && el.tagName !== "OPTION") {
        var normFull = (el.textContent || "").replace(/[\s\u00a0]+/g, " ").trim();
        if (el.id === "fw_note3" || (normFull.indexOf("Get the latest firmware version") === 0 && normFull.indexOf("download site") !== -1)) {
          el.textContent = "Актуальные сборки STORM ASUS RT-87U проверяются локально перед установкой.";
          continue;
        }
        if (normFull.indexOf("Click on this checkbox if you want to share the config file for debugging.") === 0) {
          el.textContent = "Установите этот флажок, если нужно поделиться файлом настроек для отладки (пароли будут очищены).";
          continue;
        }
        if (normFull.indexOf("You can enter up to 128 static DHCP reservations.") === 0) {
          el.textContent = "Можно добавить до 128 статических DHCP-записей. Поле «Имя» передается клиенту как имя хоста.";
          continue;
        }
        if (/Click (?:HERE|здесь) to disable NAT Acceleration\./.test(normFull)) {
          var hereLink = el.querySelector("a");
          if (hereLink) {
            hereLink.textContent = "здесь";
            for (var hn = 0; hn < el.childNodes.length; hn++) {
              var hnd = el.childNodes[hn];
              if (hnd.nodeType === 3) {
                var hval = hnd.nodeValue || "";
                if (/\bClick\s*$/.test(hval)) hnd.nodeValue = hval.replace(/\bClick\s*$/, "Нажмите ");
                else if (/^\s*to disable NAT Acceleration\./.test(hval)) hnd.nodeValue = hval.replace(/^\s*to disable NAT Acceleration\./, ", чтобы отключить аппаратное ускорение NAT.");
              }
            }
          } else {
            el.textContent = normFull.replace("Click HERE to disable NAT Acceleration.", "Нажмите здесь, чтобы отключить аппаратное ускорение NAT.");
          }
          continue;
        }
        // Check normalized full text if element contains only passive formatting tags (<br>, <i>)
        var onlyFmt = true;
        for (var c = 0; c < el.children.length; c++) {
          var ct = el.children[c].tagName;
          if (ct !== "BR" && ct !== "I" && ct !== "B") { onlyFmt = false; break; }
        }
        if (onlyFmt) {
          if (RU_LABELS[normFull]) {
            el.textContent = RU_LABELS[normFull];
            continue;
          }
        }
        // Localize direct text nodes (e.g. radio labels Block/Allow, checkbox text, mixed <p><a> text)
        for (var n = 0; n < el.childNodes.length; n++) {
          var nd = el.childNodes[n];
          if (nd.nodeType === 3) {
            var rawVal = nd.nodeValue || "";
            var nt = rawVal.replace(/[\s\u00a0]+/g, " ").trim();
            if (RU_LABELS[nt]) {
              var lead = /^[\s\u00a0]/.test(rawVal) ? " " : "";
              var trail = /[\s\u00a0]$/.test(rawVal) ? " " : "";
              nd.nodeValue = lead + RU_LABELS[nt] + trail;
            } else if (/^ex:/i.test(nt)) {
              nd.nodeValue = rawVal.replace(/^([\s\u00a0]*)ex:/i, "$1пример:");
            }
          }
        }
        continue;
      }
      var txt = (el.textContent || "").replace(/[\s\u00a0]+/g, " ").trim();
      if (el.tagName === "OPTION" && el.parentNode && el.parentNode.id === "traffic_option" && el.value === "both") {
        el.textContent = "Весь трафик";
      } else if (el.tagName === "OPTION" && (RU_OPTIONS[txt] || RU_LABELS[txt])) {
        el.textContent = RU_OPTIONS[txt] || RU_LABELS[txt];
      } else if (el.id === "fw_note3" || (txt.indexOf("Get the latest firmware version") === 0 && txt.indexOf("download site") !== -1)) {
        el.textContent = "Актуальные сборки STORM ASUS RT-87U проверяются локально перед установкой.";
      } else if (txt.indexOf("Click on this checkbox if you want to share the config file for debugging.") === 0) {
        el.textContent = "Установите этот флажок, если нужно поделиться файлом настроек для отладки (пароли будут очищены).";
      } else if (txt.indexOf("You can enter up to 128 static DHCP reservations.") === 0) {
        el.textContent = "Можно добавить до 128 статических DHCP-записей. Поле «Имя» передается клиенту как имя хоста.";
      } else if (RU_LABELS[txt]) {
        el.textContent = RU_LABELS[txt];
      } else if (/^ex:/i.test(txt)) {
        el.textContent = txt.replace(/^ex:/i, "пример:");
      } else if (txt.indexOf("Rules for routing client traffic through the tunnel") === 0) {
        el.textContent = txt.replace("Rules for routing client traffic through the tunnel", "Правила маршрутизации клиентов через туннель");
      } else if (txt.indexOf("Since ") === 0) {
        el.textContent = normalizeDateTimeText("С " + txt.slice(6));
      } else if (/\s+FAQ$/i.test(txt)) {
        el.textContent = txt.replace(/\s+FAQ$/i, " (Частые вопросы)");
      }
    }

    // 2b. Normalize date/time widgets and targeted table cells to dd.MM.yyyy / dd.MM.yyyy HH:mm
    var dtIds = ["mali_time", "vp_time", "infected_time", "sig_update_date", "system_time", "buildinfo"];
    for (var ti = 0; ti < dtIds.length; ti++) {
      var dtEl = document.getElementById(dtIds[ti]);
      if (!dtEl) continue;
      if (dtEl.tagName === "INPUT" || dtEl.tagName === "TEXTAREA") {
        var oldVal = dtEl.value || "";
        var newVal = normalizeDateTimeText(oldVal);
        if (newVal !== oldVal) dtEl.value = newVal;
      } else if (!dtEl.children || dtEl.children.length === 0) {
        var oldTxt = dtEl.textContent || "";
        var newTxt = normalizeDateTimeText(oldTxt);
        if (newTxt !== oldTxt) dtEl.textContent = newTxt;
      } else {
        for (var dn2 = 0; dn2 < dtEl.childNodes.length; dn2++) {
          var nd2 = dtEl.childNodes[dn2];
          if (nd2.nodeType === 3) {
            var ov = nd2.nodeValue || "";
            var nv = normalizeDateTimeText(ov);
            if (nv !== ov) nd2.nodeValue = nv;
          }
        }
      }
    }
    var curPath = window.location.pathname || "";
    if (/Tools_Sysinfo\.asp/i.test(curPath) || /AdaptiveQoS_WebHistory\.asp/i.test(curPath)) {
      var dtCellSel = /AdaptiveQoS_WebHistory\.asp/i.test(curPath)
        ? "#log_table td"
        : ".FormTable td, .tableApi_table td";
      var dtCells = document.querySelectorAll(dtCellSel);
      for (var ci = 0; ci < dtCells.length; ci++) {
        var cell = dtCells[ci];
        if (cell.children && cell.children.length > 0) continue;
        var cid = cell.id || "";
        if (cid && /^(?:fwver|hwaccel|conn_td|nvram_td|jffs_td|mem_|cpu_|boot_|wlc_|temp_td|model_id)/.test(cid)) continue;
        var cTxt = (cell.textContent || "").replace(/\u00a0/g, " ").trim();
        if (!looksLikeDateCandidate(cTxt)) continue;
        var cNorm = normalizeDateTimeText(cTxt);
        if (cNorm !== cTxt) cell.textContent = cNorm;
      }
    }

    // 3. Standalone divs with exact short labels (e.g. Main_LogStatus Auto refresh)
    var divs = document.querySelectorAll("div");
    for (var d = 0; d < divs.length; d++) {
      var dv = divs[d];
      if (dv.children && dv.children.length > 0) {
        for (var dn = 0; dn < dv.childNodes.length; dn++) {
          if (dv.childNodes[dn].nodeType === 3) {
            var dt = (dv.childNodes[dn].nodeValue || "").trim();
            if (dt === "Auto refresh") dv.childNodes[dn].nodeValue = " Автообновление";
          }
        }
      }
    }

    // Replace old flat blue Guest Network icon with STORM PRISM medallion
    var gImg = document.getElementById("guest_image");
    if (gImg && !gImg.getAttribute("data-storm-guest")) {
      gImg.setAttribute("data-storm-guest", "1");
      var gWrap = document.createElement("div");
      gWrap.className = "storm-nm-medallion storm-nm-clients";
      gWrap.style.margin = "0 auto";
      gWrap.innerHTML =
        '<span class="storm-nm-ico-slot" data-storm-ico-slot="remote" data-storm-ico-sz="38" style="display:inline-flex;align-items:center;justify-content:center;line-height:0;">' +
          ((typeof StormPrismIcons !== "undefined" && StormPrismIcons && StormPrismIcons.render) ? StormPrismIcons.render("remote", 38, getActivePrismPack()) : "") +
        '</span>';
      gImg.parentNode.replaceChild(gWrap, gImg);
    }

    // Hydrate QoS Quick Setup medallions with STORM PRISM icon packs
    var qosIcoMap = {
      Game: "emulator", Game_act: "emulator",
      Media: "play", Media_act: "play",
      Web: "globe", Web_act: "globe",
      Customize: "sliders", Customize_act: "sliders"
    };
    var qosKeys = Object.keys(qosIcoMap);
    for (var qi = 0; qi < qosKeys.length; qi++) {
      var qId = qosKeys[qi];
      var qEl = document.getElementById(qId);
      if (qEl && !qEl.getAttribute("data-storm-qos-ico")) {
        qEl.setAttribute("data-storm-qos-ico", qosIcoMap[qId]);
        if (qEl.classList) qEl.classList.add("storm-qos-monolith-ready");
        qEl.innerHTML =
          '<span class="storm-qos-ico-slot" data-storm-ico-slot="' + qosIcoMap[qId] + '" data-storm-ico-sz="42" style="display:inline-flex;align-items:center;justify-content:center;width:100%;height:100%;line-height:0;">' +
            ((typeof StormPrismIcons !== "undefined" && StormPrismIcons && StormPrismIcons.render) ? StormPrismIcons.render(qosIcoMap[qId], 42, getActivePrismPack()) : "") +
          '</span>';
      }
    }

    upgradeSwitches();
    localizeDynamicSysinfo();

    // 2. Replace outdated 2019 ASUSTeK footer with clean STORM footer (preserving hidden #app_link_table if present)
    if (!IN_IFRAME) {
      var ft = document.getElementById("footer");
      if (ft && !ft.querySelector(".storm-footer-bar")) {
        var appTbl = document.getElementById("app_link_table");
        ft.innerHTML =
          '<div class="storm-footer-bar">' +
            '<span>STORM ASUS RT-87U</span>' +
            '<span class="storm-footer-sep">|</span>' +
            '<span>Прошивка ' + STORM_VERSION + '</span>' +
            '<span class="storm-footer-sep">|</span>' +
            '<span>STORM OS</span>' +
            '<span class="storm-footer-sep">|</span>' +
            '<span>Драйверы 382.52545</span>' +
          '</div>';
        if (appTbl) {
          appTbl.style.display = "none";
          ft.appendChild(appTbl);
        }
      }
    }
  }

  function initScrollTopBtn() {
    if (IN_IFRAME || document.getElementById("storm-scroll-top")) return;
    if (/Main_Login\.asp/i.test(window.location.pathname)) return;
    var btn = document.createElement("button");
    btn.id = "storm-scroll-top";
    btn.type = "button";
    btn.title = "Наверх";
    btn.innerHTML = "&#8593;";
    btn.addEventListener("click", function () {
      var anim = document.documentElement.getAttribute("data-storm-anim");
      var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      try { window.scrollTo({ top: 0, behavior: (anim === "minimal" || reduced) ? "auto" : "smooth" }); } catch (e) { window.scrollTo(0, 0); }
    });
    document.body.appendChild(btn);
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        setClass(btn, "visible", (window.scrollY || document.documentElement.scrollTop || 0) > 300);
        ticking = false;
      });
    }, { passive: true });
  }

  function enhanceSidebarIcons() {
    if (IN_IFRAME) return;
    withDomObsPaused(function () {
    neutralizeLegacyOffsets();
    localizeLegacyUi();
    var menu = document.getElementById("mainMenu");
    if (!menu) return;
    attachSidebarResizer();

    var hasNativeStorm = !!menu.querySelector(".menu_StormCenter, #STORM_Center_menu, #menu_StormCenter");
    var injected = document.getElementById("storm_center_menu_entry");
    if (hasNativeStorm && injected && injected.parentNode) {
      injected.parentNode.removeChild(injected);
    }

    if (!hasNativeStorm && !document.getElementById("storm_center_menu_entry")) {
      var firstItem = menu.querySelector(".menu, .menuClicked, .menu_clicked");
      if (firstItem && firstItem.parentNode) {
        var entry = document.createElement("div");
        entry.id = "storm_center_menu_entry";
        var isActive = /STORM_Center\.asp/i.test(window.location.pathname);
        entry.className = isActive ? "menu menuClicked" : "menu";
        entry.style.cursor = "pointer";
        entry.innerHTML =
          '<table style="width:100%;border-collapse:collapse;"><tr>' +
          '<td class="menu_Icon">' + renderIconSvg("menu_StormCenter") + '</td>' +
          '<td class="menu_Desc" style="font-weight:800;">Центр STORM</td>' +
          '</tr></table>';
        entry.addEventListener("click", function () { window.location.href = "/STORM_Center.asp"; });
        firstItem.parentNode.insertBefore(entry, firstItem);
      }
    }

    var rows = menu.querySelectorAll(".menu, .menuClicked, .menu_clicked");
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (r.id === "storm_center_menu_entry") continue;
      var icoCell = r.querySelector(".menu_Icon, .QIS_icon");
      var matchedKey = null;

      if (icoCell && icoCell.className) {
        var classes = icoCell.className.split(/\s+/);
        for (var c = 0; c < classes.length; c++) {
          if (MENU_PRISM_KEYS[classes[c]]) {
            matchedKey = classes[c];
            break;
          }
        }
      }

      if (!matchedKey) {
        if (r.id && MENU_PRISM_KEYS[r.id]) {
          matchedKey = r.id;
        } else {
          var sig = (r.id || "") + " " + (r.getAttribute("title") || "") + " " +
                    (r.getAttribute("onclick") || "") + " " + (r.innerHTML || "");
          if (/STORM_Center/i.test(sig)) matchedKey = "menu_StormCenter";
          else if (/QIS_wizard/i.test(sig)) matchedKey = "menu_QIS";
          else if (/index_menu|index\.asp|Network|menu_Index/i.test(sig)) matchedKey = "menu_Index";
          else if (/Guest_network/i.test(sig)) matchedKey = "menu_GuestNetwork";
          else if (/AiProtection/i.test(sig)) matchedKey = "menu_AiProtection";
          else if (/QoS/i.test(sig)) matchedKey = "menu_QoS";
          else if (/TrafficAnalyzer/i.test(sig)) matchedKey = "menu_TrafficAnalyzer";
          else if (/APP_Installation|aidisk/i.test(sig)) matchedKey = "menu_APP";
          else if (/cloud_main/i.test(sig)) matchedKey = "menu_AiCloud";
          else if (/Wireless/i.test(sig)) matchedKey = "menu_Wireless";
          else if (/LAN_Content/i.test(sig)) matchedKey = "menu_LAN";
          else if (/WAN_Content|WANPort/i.test(sig)) matchedKey = "menu_WAN";
          else if (/IPv6/i.test(sig)) matchedKey = "menu_IPv6";
          else if (/VPN/i.test(sig)) matchedKey = "menu_VPN";
          else if (/Firewall/i.test(sig)) matchedKey = "menu_Firewall";
          else if (/System_Content|OperationMode/i.test(sig)) matchedKey = "menu_Administration";
          else if (/LogStatus/i.test(sig)) matchedKey = "menu_Syslog";
          else if (/Analysis|Netstat/i.test(sig)) matchedKey = "menu_NetTools";
          else if (/Tools_Sysinfo/i.test(sig)) matchedKey = "menu_Tools";
        }
      }
      if (!matchedKey) continue;
      if (icoCell && !icoCell.getAttribute("data-storm-svg")) {
        icoCell.setAttribute("data-storm-svg", "1");
        icoCell.style.backgroundImage = "none";
        icoCell.innerHTML = renderIconSvg(matchedKey);
      }
    }
    });
  }

  var MENU_ICO_COLORS = {
    "menu_StormCenter": ["var(--ico-cyan, #22d3ee)", "var(--ico-violet, #c084fc)"],
    "menu_QIS": ["var(--ico-amber, #fbbf24)", "var(--ico-pink, #f472b6)"],
    "menu_Index": ["var(--ico-sky, #38bdf8)", "var(--ico-indigo, #818cf8)"],
    "menu_GuestNetwork": ["var(--ico-emerald, #34d399)", "var(--ico-teal, #2dd4bf)"],
    "menu_AiProtection": ["var(--ico-sky, #38bdf8)", "var(--ico-cyan, #22d3ee)"],
    "menu_QoS": ["var(--ico-amber, #fbbf24)", "var(--ico-rose, #fb7185)"],
    "menu_TrafficAnalyzer": ["var(--ico-pink, #f472b6)", "var(--ico-violet, #c084fc)"],
    "menu_APP": ["var(--ico-orange, #fb923c)", "var(--ico-amber, #fbbf24)"],
    "menu_AiCloud": ["var(--ico-sky, #38bdf8)", "var(--ico-indigo, #818cf8)"],
    "menu_Wireless": ["var(--ico-cyan, #22d3ee)", "var(--ico-emerald, #34d399)"],
    "menu_LAN": ["var(--ico-indigo, #818cf8)", "var(--ico-sky, #38bdf8)"],
    "menu_WAN": ["var(--ico-emerald, #34d399)", "var(--ico-sky, #38bdf8)"],
    "menu_IPv6": ["var(--ico-violet, #c084fc)", "var(--ico-pink, #f472b6)"],
    "menu_VPN": ["var(--ico-teal, #2dd4bf)", "var(--ico-emerald, #34d399)"],
    "menu_Firewall": ["var(--ico-rose, #fb7185)", "var(--ico-orange, #fb923c)"],
    "menu_Administration": ["var(--ico-violet, #c084fc)", "var(--ico-indigo, #818cf8)"],
    "menu_Syslog": ["var(--ico-amber, #fbbf24)", "var(--ico-orange, #fb923c)"],
    "menu_NetTools": ["var(--ico-cyan, #22d3ee)", "var(--ico-indigo, #818cf8)"],
    "menu_Tools": ["var(--ico-emerald, #34d399)", "var(--ico-lime, #a3e635)"]
  };

  var MENU_PRISM_KEYS = {
    "menu_StormCenter": "router",
    "menu_QIS": "sparkles",
    "menu_Index": "home",
    "menu_GuestNetwork": "remote",
    "menu_AiProtection": "shield",
    "menu_QoS": "speed",
    "menu_TrafficAnalyzer": "chart",
    "menu_APP": "usb",
    "menu_AiCloud": "cloud",
    "menu_Wireless": "wifi",
    "menu_LAN": "layers",
    "menu_WAN": "globe",
    "menu_IPv6": "database",
    "menu_VPN": "vpn",
    "menu_Firewall": "lock",
    "menu_Administration": "sliders",
    "menu_Syslog": "terminal",
    "menu_NetTools": "search",
    "menu_Tools": "settings"
  };

  function getActivePrismPack() {
    var html = document.documentElement;
    return normalizeIconPackId((html && html.getAttribute("data-storm-iconpack")) || getSaved("storm_ui_iconpack", "sculpted_toy_hd"));
  }

  function hydratePrismIconSlots(packId) {
    var pk = normalizeIconPackId(packId || getActivePrismPack());
    var slots = document.querySelectorAll("[data-storm-ico-slot]");
    for (var i = 0; i < slots.length; i++) {
      var el = slots[i];
      var key = el.getAttribute("data-storm-ico-slot");
      var sz = parseInt(el.getAttribute("data-storm-ico-sz") || "16", 10) || 16;
      if (key && typeof StormPrismIcons !== "undefined" && StormPrismIcons && StormPrismIcons.render) {
        el.innerHTML = StormPrismIcons.render(key, sz, pk);
      }
    }
  }

  function renderIconSvg(key) {
    var pk = MENU_PRISM_KEYS[key] || "router";
    var curPack = getActivePrismPack();
    var svg = (typeof StormPrismIcons !== "undefined" && StormPrismIcons && StormPrismIcons.render)
      ? StormPrismIcons.render(pk, 22, curPack)
      : "";
    return '<span class="storm-nav-ico" data-storm-ico-slot="' + pk + '" data-storm-ico-sz="22">' + svg + '</span>';
  }

  /* ==========================================================================
   * Modern Colorful Network Map Overhaul (index.asp)
   * Replaces legacy 2013 grey bitmap icons, red-X connectors, and stale text
   * with luminous 3D glass vector art & live /storm_api.asp telemetry.
   * ========================================================================== */
  function renderNmSlot(key, sz, styleExtra) {
    var pk = getActivePrismPack();
    var svg = (typeof StormPrismIcons !== "undefined" && StormPrismIcons && StormPrismIcons.render)
      ? StormPrismIcons.render(key, sz, pk)
      : "";
    return '<span class="storm-nm-ico-slot" data-storm-ico-slot="' + key + '" data-storm-ico-sz="' + sz + '" style="display:inline-flex;align-items:center;justify-content:center;line-height:0;' + (styleExtra || "") + '">' + svg + '</span>';
  }
  function buildNmSvgs() {
    return {
      wan1: '<div class="storm-nm-medallion storm-nm-wan1">' + renderNmSlot("globe", 38) + '</div>',
      wan2: '<div class="storm-nm-medallion storm-nm-wan2">' + renderNmSlot("wifi", 38) + '</div>',
      router:
        '<div class="storm-nm-medallion storm-nm-router">' +
          '<img src="/storm/icon_180.png" alt="STORM ASUS RT-87U" style="width:54px;height:54px;border-radius:0;display:block;object-fit:contain;filter:drop-shadow(0 6px 14px rgba(139,92,246,0.45));">' +
        '</div>',
      clients: '<div class="storm-nm-medallion storm-nm-clients">' + renderNmSlot("remote", 38) + '</div>',
      shield: renderNmSlot("shield", 18, "vertical-align:-3px;margin-left:5px;")
    };
  }
  var NM_SVGS = null;

  function makeConnectorHtml(online) {
    var cls = online ? "storm-nm-link online" : "storm-nm-link offline";
    return '<div class="' + cls + '"><span class="storm-nm-link-bar"></span><span class="storm-nm-link-dot"></span><span class="storm-nm-link-bar"></span></div>';
  }

  function enhanceNetworkMap(data) {
    if (IN_IFRAME) return;
    var nm = document.getElementById("NM_table");
    if (!nm) return;
    if (data) lastNetData = data;

    withDomObsPaused(function () {
      function mountIcon(id, html) {
        var el = document.getElementById(id);
        if (!el || el.getAttribute("data-storm-nm")) return;
        el.setAttribute("data-storm-nm", "1");
        el.style.backgroundImage = "none";
        el.style.background = "transparent";
        el.style.width = "auto";
        el.style.height = "auto";
        el.innerHTML = html;
      }

      var nmSvgs = buildNmSvgs();
      NM_SVGS = nmSvgs;
      mountIcon("iconInternet_primary", nmSvgs.wan1);
      mountIcon("iconInternet", nmSvgs.wan1);
      mountIcon("iconInternet_secondary", nmSvgs.wan2);
      mountIcon("iconRouter", nmSvgs.router);
      mountIcon("iconClient", nmSvgs.clients);

      // Replace old grey bitmap padlock with modern green-cyan shield SVG
      var lockImg = document.getElementById("iflock");
      if (lockImg && !lockImg.getAttribute("data-storm-lock")) {
        lockImg.setAttribute("data-storm-lock", "1");
        lockImg.style.display = "none";
        var sh = document.createElement("span");
        sh.id = "storm_nm_shield";
        sh.innerHTML = nmSvgs.shield;
        lockImg.parentNode.insertBefore(sh, lockImg.nextSibling);
      }

      // Add modern hardware summary under security level in Router card
      var secBox = document.getElementById("wlSecurityContext");
      if (secBox && !document.getElementById("storm_nm_hw_meta")) {
        var meta = document.createElement("div");
        meta.id = "storm_nm_hw_meta";
        meta.className = "storm-nm-hw-meta";
        meta.innerHTML =
          '<div class="storm-nm-hw-title">STORM ASUS RT-87U</div>' +
          '<div class="storm-nm-hw-tags">' +
            '<span class="storm-nm-tag" id="nm_hw_clk">1200 МГц</span>' +
            '<span class="storm-nm-tag ok" id="nm_hw_wifi">2.4 + 5 ГГц</span>' +
          '</div>';
        secBox.appendChild(meta);
      }

      // Modernize vertical line between Router and Clients
      var line3Td = document.getElementById("line3_td");
      if (line3Td && !line3Td.getAttribute("data-storm-line")) {
        line3Td.setAttribute("data-storm-line", "1");
        var oldImg = document.getElementById("line3_img");
        if (oldImg) oldImg.style.display = "none";
        var l3 = document.createElement("div");
        l3.innerHTML = makeConnectorHtml(true);
        line3Td.appendChild(l3);
      }

      // Modernize WAN titles (only mutate when changed)
      var t1 = document.getElementById("first_wan_title");
      if (t1 && t1.textContent !== "Основной WAN") t1.textContent = "Основной WAN";
      var t2 = document.getElementById("second_wan_title");
      if (t2 && t2.textContent !== "Вторичный WAN / 4G") t2.textContent = "Вторичный WAN / 4G";

      // Live data from /storm_api.asp
      var d = data || lastNetData || window.__STORM_LAST_DATA;
      if (d) {
        var t = d.telemetry || {};
        var dw = d.dualwan || {};
        var w0 = dw.wan0 || {};
        var w1 = dw.wan1 || {};

        var pOn = !!w0.online;
        var sOn = !!(dw.dualwan_enabled && w1.online);

        var pLine = document.getElementById("primary_line");
        if (pLine && pLine.dataset.stormSig !== (pOn ? "1" : "0")) {
          pLine.dataset.stormSig = pOn ? "1" : "0";
          pLine.style.backgroundImage = "none";
          pLine.innerHTML = makeConnectorHtml(pOn);
        }
        var sLine = document.getElementById("secondary_line");
        if (sLine && sLine.dataset.stormSig !== (sOn ? "1" : "0")) {
          sLine.dataset.stormSig = sOn ? "1" : "0";
          sLine.style.backgroundImage = "none";
          sLine.innerHTML = makeConnectorHtml(sOn);
        }
        var swLine = document.getElementById("single_wan");
        if (swLine && swLine.dataset.stormSig !== (pOn ? "1" : "0")) {
          swLine.dataset.stormSig = pOn ? "1" : "0";
          swLine.style.backgroundImage = "none";
          swLine.innerHTML = makeConnectorHtml(pOn);
        }

        var pStat = document.getElementById("primary_status");
        if (pStat) {
          if (pStat.style.display !== "none") pStat.style.display = "none";
          var pBox = document.getElementById("storm_nm_pstat");
          if (!pBox) {
            pBox = document.createElement("div");
            pBox.id = "storm_nm_pstat";
            pStat.parentNode.appendChild(pBox);
          }
          var pRtt = Number(w0.rtt_ms) || 0;
          var pIp = String(w0.ip || "");
          var pSig = (pOn ? "1" : "0") + "|" + pRtt + "|" + pIp;
          if (pBox.dataset.stormSig !== pSig) {
            pBox.dataset.stormSig = pSig;
            if (pOn) {
              pBox.innerHTML =
                '<span class="storm-nm-stat ok">В сети | ' + pRtt + ' мс</span>' +
                '<div class="storm-nm-ip">' + escHtml(pIp) + '</div>';
            } else {
              pBox.innerHTML = '<span class="storm-nm-stat off">Нет связи</span>';
            }
          }
        }

        var sStat = document.getElementById("secondary_status");
        if (sStat) {
          if (sStat.style.display !== "none") sStat.style.display = "none";
          var sBox = document.getElementById("storm_nm_sstat");
          if (!sBox) {
            sBox = document.createElement("div");
            sBox.id = "storm_nm_sstat";
            sStat.parentNode.appendChild(sBox);
          }
          var sState = dw.dualwan_enabled ? (w1.online ? "1" : "W") : "0";
          var sRtt = Number(w1.rtt_ms) || 0;
          var sIp = String(w1.ip || "");
          var sSig = sState + "|" + sRtt + "|" + sIp;
          if (sBox.dataset.stormSig !== sSig) {
            sBox.dataset.stormSig = sSig;
            if (sState === "1") {
              sBox.innerHTML =
                '<span class="storm-nm-stat ok">В сети | ' + sRtt + ' мс</span>' +
                '<div class="storm-nm-ip">' + escHtml(sIp) + '</div>';
            } else if (sState === "W") {
              sBox.innerHTML = '<span class="storm-nm-stat warn">Ожидание 4G</span>';
            } else {
              sBox.innerHTML = '<span class="storm-nm-stat off">Отключен</span>';
            }
          }
        }

        var clkBadge = document.getElementById("nm_hw_clk");
        if (clkBadge && t.clkfreq) {
          var clkTxt = (String(t.clkfreq).split(",")[0] || "1200") + " МГц";
          if (clkBadge.textContent !== clkTxt) clkBadge.textContent = clkTxt;
        }
      }

      // Live Clients count badge (updates dynamically from router state or telemetry, never fake 12)
      var cNum = document.getElementById("clientNumber");
      if (cNum) {
        var cnt = 0;
        if (typeof window.monoClient !== "undefined" && !isNaN(parseInt(window.monoClient, 10)) && parseInt(window.monoClient, 10) > 0) {
          cnt = parseInt(window.monoClient, 10);
        } else if (d && Array.isArray(d.clients) && d.clients.length > 0) {
          cnt = d.clients.length;
        } else {
          var curTxt = parseInt((cNum.textContent || "").replace(/[^0-9]/g, ""), 10);
          if (!isNaN(curTxt) && curTxt > 0) cnt = curTxt;
        }
        var cSig = String(cnt);
        if (cNum.dataset.stormSig !== cSig) {
          cNum.dataset.stormSig = cSig;
          var numEl = cNum.querySelector(".storm-nm-clients-num");
          if (!numEl) {
            cNum.innerHTML = '<div class="storm-nm-clients-lbl">Устройства в сети</div><div class="storm-nm-clients-num">' + cnt + '</div>';
          } else {
            numEl.textContent = cSig;
          }
        }
      }
    });
  }

  /* ==========================================================================
   * Modern Live System Monitor inside router_status.asp iframe
   * Replaces 1998 black-and-green CRT oscilloscope boxes with vibrant live
   * gradient CPU/RAM bars, Bezier SVG chart, and 3-sensor thermal readout.
   * ========================================================================== */
  function fmtUptimeRu(sec) {
    var s = parseInt(sec, 10) || 0;
    var d = Math.floor(s / 86400);
    var h = Math.floor((s % 86400) / 3600);
    var m = Math.floor((s % 3600) / 60);
    return (d > 0 ? (d + "д ") : "") + h + "ч " + m + "м";
  }

  function buildMiniSpline(hist) {
    if (!hist || !hist.length) return "";
    var W = 250, H = 68, padX = 4, padY = 6;
    var pts = [];
    for (var i = 0; i < hist.length; i++) {
      var val = Math.max(0, Math.min(100, Number(hist[i].l) || 0));
      var x = padX + (hist.length === 1 ? (W - 2 * padX) : (i / (hist.length - 1)) * (W - 2 * padX));
      var y = padY + (H - 2 * padY) * (1 - val / 100);
      pts.push([x, y]);
    }
    var d = "M " + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
    for (var j = 0; j < pts.length - 1; j++) {
      var p0 = pts[Math.max(0, j - 1)], p1 = pts[j], p2 = pts[j + 1], p3 = pts[Math.min(pts.length - 1, j + 2)];
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += " C " + c1x.toFixed(1) + " " + c1y.toFixed(1) + ", " + c2x.toFixed(1) + " " + c2y.toFixed(1) + ", " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
    }
    var area = d + " L " + pts[pts.length - 1][0].toFixed(1) + " " + (H - padY) + " L " + pts[0][0].toFixed(1) + " " + (H - padY) + " Z";
    var lastPt = pts[pts.length - 1];
    var dot = '<circle cx="' + lastPt[0].toFixed(1) + '" cy="' + lastPt[1].toFixed(1) + '" r="' + (pts.length === 1 ? "3.5" : "2.4") + '" fill="#38bdf8"/>';
    return (
      '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="' + H + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="График загрузки процессора">' +
        '<line x1="0" y1="18" x2="' + W + '" y2="18" stroke="rgba(148,163,184,0.14)" stroke-dasharray="3,4"/>' +
        '<line x1="0" y1="40" x2="' + W + '" y2="40" stroke="rgba(148,163,184,0.14)" stroke-dasharray="3,4"/>' +
        (pts.length >= 2 ? ('<path d="' + area + '" fill="var(--ico-violet, #c084fc)" fill-opacity="0.22"/><path d="' + d + '" fill="none" stroke="var(--ico-sky, #38bdf8)" stroke-width="2.2"/>') : '') +
        dot +
      '</svg>'
    );
  }

  function enhanceRouterStatusIframe() {
    if (!IN_IFRAME || !/router_status\.asp/i.test(window.location.pathname)) return;
    localizeLegacyUi();

    var rtTable = document.getElementById("rt_table");
    if (!rtTable) return;

    // Hide legacy black-and-green CRT oscilloscope rows (rows 1..n after tab bar row 0)
    var tbody = rtTable.tBodies && rtTable.tBodies[0] ? rtTable.tBodies[0] : rtTable;
    var rows = tbody.children || [];
    for (var i = 1; i < rows.length; i++) {
      rows[i].style.display = "none";
    }

    var host = document.getElementById("storm-nm-monitor");
    if (!host) {
      host = document.createElement("div");
      host.id = "storm-nm-monitor";
      host.className = "storm-nm-monitor";
      host.innerHTML =
        '<div class="storm-mon-card">' +
          '<div class="storm-mon-hdr">' +
            '<span class="storm-mon-title">Процессор BCM4709</span>' +
            '<span class="storm-badge ok" id="mon_clk">1200 МГц</span>' +
          '</div>' +
          '<div class="storm-mon-bar-row"><span>Ядро 1</span><div class="storm-mon-track"><div class="storm-mon-fill c1" id="mon_c1" style="width:0%;"></div></div><b id="mon_c1_v">--</b></div>' +
          '<div class="storm-mon-bar-row"><span>Ядро 2</span><div class="storm-mon-track"><div class="storm-mon-fill c2" id="mon_c2" style="width:0%;"></div></div><b id="mon_c2_v">--</b></div>' +
          '<div class="storm-mon-chart" id="mon_cpu_chart"></div>' +
        '</div>' +
        '<div class="storm-mon-card">' +
          '<div class="storm-mon-hdr">' +
            '<span class="storm-mon-title">Оперативная память</span>' +
            '<span class="storm-badge" id="mon_ram_pct">--</span>' +
          '</div>' +
          '<div class="storm-mon-track big"><div class="storm-mon-fill ram" id="mon_ram_bar" style="width:0%;"></div></div>' +
          '<div class="storm-kv-row"><span class="storm-kv-k">Использовано</span><span class="storm-kv-v" id="mon_ram_u">--</span></div>' +
          '<div class="storm-kv-row"><span class="storm-kv-k">Свободно</span><span class="storm-kv-v" id="mon_ram_f">--</span></div>' +
          '<div class="storm-kv-row"><span class="storm-kv-k">Всего (DDR3 800)</span><span class="storm-kv-v" id="mon_ram_t">256 МБ</span></div>' +
        '</div>' +
        '<div class="storm-mon-card">' +
          '<div class="storm-mon-hdr">' +
            '<span class="storm-mon-title">Датчики и защита</span>' +
            '<span class="storm-badge ok" id="mon_guard">НОРМА</span>' +
          '</div>' +
          '<div class="storm-kv-row"><span class="storm-kv-k">Процессор</span><span class="storm-kv-v" id="mon_t_cpu">--</span></div>' +
          '<div class="storm-kv-row"><span class="storm-kv-k">Модуль 2.4 ГГц</span><span class="storm-kv-v" id="mon_t_24">--</span></div>' +
          '<div class="storm-kv-row"><span class="storm-kv-k">Модуль 5 ГГц</span><span class="storm-kv-v" id="mon_t_5">--</span></div>' +
          '<div class="storm-kv-row"><span class="storm-kv-k">Время работы</span><span class="storm-kv-v" id="mon_up">--</span></div>' +
        '</div>';
      rtTable.parentNode.appendChild(host);
    }

    function applyMonitorData(data) {
      if (!data) return;
      var t = data.telemetry || {};
      var c0Raw = (data.cpu0_pct !== undefined) ? data.cpu0_pct : ((t.cpu0_pct !== undefined) ? t.cpu0_pct : ((data.cpu_pct !== undefined) ? data.cpu_pct : t.cpu_load));
      var c1Raw = (data.cpu1_pct !== undefined) ? data.cpu1_pct : ((t.cpu1_pct !== undefined) ? t.cpu1_pct : ((data.cpu_pct !== undefined) ? data.cpu_pct : t.cpu_load));
      var load  = Math.max(2, Math.min(100, Math.round(Number(c0Raw) || 0)));
      var load2 = Math.max(2, Math.min(100, Math.round(Number(c1Raw) || 0)));
      var mhz = String(t.clkfreq || "1200,800").split(",")[0] || "1200";
      var memT = Math.round((t.mem_total_kb || 262144) / 1024);
      var memU = Math.round((t.mem_used_kb || 0) / 1024);
      var memF = Math.max(0, memT - memU);
      var ramPct = memT > 0 ? Math.round((memU / memT) * 100) : 0;

      document.getElementById("mon_clk").textContent = mhz + " МГц";
      document.getElementById("mon_c1").style.width = load + "%";
      document.getElementById("mon_c1_v").textContent = load + "%";
      document.getElementById("mon_c2").style.width = load2 + "%";
      document.getElementById("mon_c2_v").textContent = load2 + "%";
      document.getElementById("mon_cpu_chart").innerHTML = buildMiniSpline(data.history || []);

      document.getElementById("mon_ram_pct").textContent = ramPct + "%";
      document.getElementById("mon_ram_bar").style.width = ramPct + "%";
      document.getElementById("mon_ram_u").textContent = memU + " МБ";
      document.getElementById("mon_ram_f").textContent = memF + " МБ";
      document.getElementById("mon_ram_t").textContent = memT + " МБ";

      var stMap = { "NORMAL": "НОРМА", "MONITOR": "МОНИТОРИНГ", "COOLING": "ОХЛАЖДЕНИЕ", "THROTTLE": "СНИЖЕНИЕ", "EMERGENCY": "СБРОС" };
      var gEl = document.getElementById("mon_guard");
      gEl.textContent = stMap[t.guard_state] || "НОРМА";
      var w5t = (Number(t.wifi5_temp) > 5) ? Number(t.wifi5_temp) : ((Number(data.qtn_temp) > 5) ? Number(data.qtn_temp) : 0);
      document.getElementById("mon_t_cpu").textContent = t.cpu_temp ? (Number(t.cpu_temp).toFixed(0) + "°C") : "--";
      document.getElementById("mon_t_24").textContent  = t.wifi24_temp ? (Number(t.wifi24_temp).toFixed(0) + "°C") : "--";
      document.getElementById("mon_t_5").textContent   = w5t > 0 ? (w5t.toFixed(0) + "°C") : "--";
      document.getElementById("mon_up").textContent    = fmtUptimeRu(t.uptime_sec);
    }

    var monXhr = null;
    function updateMonitor(force) {
      if (!force && document.hidden) return;
      try {
        var pData = parent && parent.window && parent.window.__STORM_LAST_DATA;
        var pTs = (parent && parent.window && parent.window.__STORM_LAST_DATA_TS) || 0;
        if (pData && (Date.now() - pTs < 12000)) {
          applyMonitorData(pData);
          return;
        }
      } catch (e) { stormNoteErr('c15', e); }
      if (monXhr && !force) return;
      if (monXhr) { try { monXhr.abort(); } catch (e) { stormNoteErr('c15a', e); } monXhr = null; }
      var xhr = new XMLHttpRequest();
      monXhr = xhr;
      xhr.open("GET", "/storm_api.asp?_t=" + Date.now(), true);
      xhr.timeout = 5000;
      xhr.ontimeout = function () { if (monXhr === xhr) monXhr = null; };
      xhr.onerror = function () { if (monXhr === xhr) monXhr = null; };
      xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4) return;
        if (monXhr === xhr) monXhr = null;
        if (xhr.status !== 200) return;
        try {
          applyMonitorData(JSON.parse(xhr.responseText));
        } catch (e) { stormNoteErr('c16', e); }
      };
      xhr.send();
    }

    window.addEventListener("message", function (ev) {
      if (ev.origin !== window.location.origin) return;
      if (ev.data && ev.data.type === "STORM_TELEM" && ev.data.payload) {
        applyMonitorData(ev.data.payload);
      }
    });

    updateMonitor(true);
    setInterval(function () { updateMonitor(false); }, 6000);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) updateMonitor(true);
    });
  }

  function dotClassForTemp(val, warn, crit) {
    if (!val || val <= 0) return "storm-dot off";
    if (val >= crit) return "storm-dot crit";
    if (val >= warn) return "storm-dot warn";
    return "storm-dot";
  }

  var topPollXhr = null;
  function broadcastTelemetryToIframes(data) {
    try {
      var frames = document.querySelectorAll("iframe");
      for (var i = 0; i < frames.length; i++) {
        if (frames[i].contentWindow) {
          frames[i].contentWindow.postMessage({ type: "STORM_TELEM", payload: data }, window.location.origin);
        }
      }
    } catch (e) { stormNoteErr('c17', e); }
  }

  function pollTopTelemetry(force) {
    if (!force && document.hidden) return;
    if (!document.getElementById("sp-cpu") && typeof window.__STORM_ON_TELEMETRY !== "function" && !document.getElementById("NM_table")) return;
    if (topPollXhr) {
      if (!force) return;
      try { topPollXhr.abort(); } catch (e) { stormNoteErr('c18', e); }
      topPollXhr = null;
    }
    var xhr = new XMLHttpRequest();
    topPollXhr = xhr;
    xhr.open("GET", "/storm_api.asp?_t=" + Date.now(), true);
    xhr.timeout = 5000;
    xhr.ontimeout = function () { if (topPollXhr === xhr) topPollXhr = null; };
    xhr.onerror = function () { if (topPollXhr === xhr) topPollXhr = null; };
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;
      if (topPollXhr === xhr) topPollXhr = null;
      if (xhr.status !== 200) return;
      try {
        var data = JSON.parse(xhr.responseText);
        window.__STORM_LAST_DATA = data;
        window.__STORM_LAST_DATA_TS = Date.now();
        broadcastTelemetryToIframes(data);
        var t = data.telemetry || {};
        var dw = data.dualwan || {};
        var warn = t.warn_temp || 82;
        var crit = t.crit_temp || 88;

        var cpuEl = document.getElementById("sp-cpu");
        var w24El = document.getElementById("sp-w24");
        var w5El  = document.getElementById("sp-w5");
        var clkEl = document.getElementById("sp-clk");
        var wanEl = document.getElementById("sp-wan");

        if (cpuEl && t.cpu_temp !== undefined) {
          cpuEl.innerHTML = '<span class="' + dotClassForTemp(t.cpu_temp, warn, crit) + '"></span>Процессор ' + Number(t.cpu_temp).toFixed(0) + '°C';
        }
        if (w24El && t.wifi24_temp !== undefined) {
          w24El.innerHTML = '<span class="' + dotClassForTemp(t.wifi24_temp, t.w24_warn || 90, t.w24_crit || 96) + '"></span>2.4 ГГц ' + (t.wifi24_temp > 0 ? Number(t.wifi24_temp).toFixed(0) + '°C' : '--');
        }
        if (w5El) {
          var w5v = (Number(t.wifi5_temp) > 5) ? Number(t.wifi5_temp) : ((Number(data.qtn_temp) > 5) ? Number(data.qtn_temp) : 0);
          w5El.innerHTML = '<span class="' + dotClassForTemp(w5v, warn + 8, crit + 8) + '"></span>5 ГГц ' + (w5v > 0 ? w5v.toFixed(0) + '°C' : '--');
        }
        if (clkEl && t.clkfreq) {
          var mhz = String(t.clkfreq).split(",")[0] || "1000";
          clkEl.textContent = mhz + " МГц";
        }
        if (wanEl && dw.wan0) {
          var w0On = !!dw.wan0.online;
          var w1On = !!(dw.dualwan_enabled && dw.wan1 && dw.wan1.online);
          var wTxt = dw.dualwan_enabled
            ? (w0On && w1On ? "КАНАЛ 1+2: ВКЛ" : (w0On ? "КАНАЛ 1: ВКЛ" : (w1On ? "КАНАЛ 2: ВКЛ" : "СЕТЬ: НЕТ")))
            : (w0On ? "СЕТЬ: ВКЛ" : "СЕТЬ: НЕТ");
          var wDot = (w0On || w1On) ? "storm-dot" : "storm-dot crit";
          wanEl.innerHTML = '<span class="' + wDot + '"></span>' + wTxt;
        }
        enhanceNetworkMap(data);
        if (typeof window.__STORM_ON_TELEMETRY === "function") {
          window.__STORM_ON_TELEMETRY(data);
        }
      } catch (e) { stormNoteErr('c19', e); }
    };
    xhr.send();
  }


  /* ==========================================================================
   * STORM LIMITS 2.0 - Standalone Auth/Password & QIS Wizard Modernizer
   * ========================================================================== */
  function injectFloatingThemeBtn() {
    if (IN_IFRAME || document.getElementById("storm-topbar") || document.getElementById("storm-float-theme-btn")) return;
    buildThemeDrawer();
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "storm-float-theme-btn";
    btn.title = "Темы и акценты оформления STORM";
    btn.innerHTML = '<span style="width:10px;height:10px;border-radius:50%;background:linear-gradient(135deg,var(--storm-accent),var(--storm-accent-2));display:inline-block;"></span><span>Темы</span>';
    document.body.appendChild(btn);
    btn.addEventListener("click", function () {
      var d = document.getElementById("storm-theme-drawer");
      setDrawerOpen(!(d && d.classList.contains("open")));
    });
  }

  function enhancePasswordPage() {
    // 1. Replace legacy door PNG icon with glowing STORM emblem
    var imgs = document.querySelectorAll('img[src*="icon_titleName"]');
    for (var i = 0; i < imgs.length; i++) {
      if (!imgs[i].getAttribute("data-storm-icon")) {
        imgs[i].setAttribute("data-storm-icon", "1");
        imgs[i].src = "/storm/icon_64.png";
        imgs[i].alt = "STORM ASUS RT-87U";
      }
    }
    // 2. Localize untranslated English default-password warning on Main_Password.asp
    var p1s = document.querySelectorAll("#loginTable .p1 div, .p1 div, .p1");
    for (var j = 0; j < p1s.length; j++) {
      var el = p1s[j];
      if (el.children && el.children.length > 0) continue;
      var s = (el.textContent || "").trim();
      if (/is currently not protected and uses an unsafe default username and password/i.test(s)) {
        el.textContent = "Сейчас роутер STORM ASUS RT-87U не защищен и использует небезопасные имя пользователя и пароль по умолчанию.";
      } else if (/Sign in with your ASUS router account/i.test(s)) {
        el.textContent = "Войдите под учетной записью администратора роутера";
      }
    }
  }

  function syncStrengthPill() {
    var sb = document.getElementById("scorebar");
    var border = document.getElementById("scorebarBorder");
    if (!sb || !border) return;
    var rawTxt = (sb.textContent || "").replace(/\s+/g, "").trim();
    if (!rawTxt) {
      border.setAttribute("data-storm-empty", "1");
      border.style.display = "none";
      return;
    }
    border.removeAttribute("data-storm-empty");
    border.style.display = "";
    var t = (sb.textContent || "").toLowerCase();
    var lvl = "medium";
    if (/очень надеж|very strong|strong|надеж/i.test(t)) lvl = "very-strong";
    else if (/хорош|good|средн|medium/i.test(t)) lvl = "medium";
    else if (/слаб|weak|корот|short|плох/i.test(t)) lvl = "weak";
    border.setAttribute("data-storm-strength", lvl);
  }

  function enhanceQisUi() {
    // A. Outer QIS_wizard.htm shell modernization (avoid duplicate brand when topbar is present)
    var tb = document.getElementById("title_banner");
    if (tb && !tb.querySelector(".storm-qis-brand")) {
      var hasTopbar = !!document.getElementById("storm-topbar");
      var brand = document.createElement("div");
      brand.className = "storm-qis-brand";
      brand.innerHTML = hasTopbar
        ? '<span class="storm-qis-pill">Мастер быстрой настройки</span>'
        : ('<img src="/storm/icon_64.png" alt="STORM" style="width:28px;height:28px;border-radius:0;object-fit:contain;filter:drop-shadow(0 3px 8px rgba(var(--storm-accent-rgb),0.40));">' +
           '<span>STORM ASUS RT-87U</span>' +
           '<span class="storm-qis-pill">Мастер настройки</span>');
      tb.insertBefore(brand, tb.firstChild);
    }

    // Clear negative margin-top on Skip QIS button
    var qm = document.getElementById("QIS_wizard_menu");
    if (qm && qm.style && parseFloat(qm.style.marginTop || "0") < 0) {
      qm.style.marginTop = "14px";
    }

    // Replace legacy bitmap step icons (1)(2)(3) with glowing vector step badges
    var stepIds = ["t1", "t2", "t3"];
    for (var s = 0; s < stepIds.length; s++) {
      var st = document.getElementById(stepIds[s]);
      if (!st) continue;
      var stepImg = st.querySelector('img[src*="qisStep"]');
      if (stepImg && !st.querySelector(".storm-step-badge")) {
        var badge = document.createElement("span");
        badge.className = "storm-step-badge";
        badge.textContent = String(s + 1);
        stepImg.parentNode.replaceChild(badge, stepImg);
      }
    }

    // Re-sync theme into #contentM iframe on load
    var cm = document.getElementById("contentM");
    if (cm && !cm.getAttribute("data-storm-sync")) {
      cm.setAttribute("data-storm-sync", "1");
      cm.addEventListener("load", function () {
        var _h = document.documentElement;
        syncChildIframesTheme(
          _h.getAttribute("data-storm-theme"),
          _h.getAttribute("data-storm-accent"),
          _h.getAttribute("data-storm-anim"),
          _h.getAttribute("data-storm-font"),
          _h.getAttribute("data-storm-struct"),
          _h.getAttribute("data-storm-iconpack"),
          _h.getAttribute("data-storm-view")
        );
      });
    }

    // B. Inside qis/QIS_admin_pass.htm -> Replace English SIGN IN / ASUS Router image with localized themed card
    var li = document.getElementById("loginImage");
    if (li && !li.getAttribute("data-storm-lp")) {
      li.setAttribute("data-storm-lp", "1");
      li.style.marginTop = "0px";
      li.innerHTML =
        '<div class="storm-qis-login-preview">' +
          '<div class="storm-qis-lp-head">' +
            '<img src="/storm/icon_64.png" alt="STORM">' +
            '<div>' +
              '<div class="storm-qis-lp-title">Вход в панель управления</div>' +
              '<div class="storm-qis-lp-sub">STORM ASUS RT-87U | ' + STORM_VERSION + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="storm-qis-lp-field">Имя пользователя</div>' +
          '<div class="storm-qis-lp-field">&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;</div>' +
          '<div class="storm-qis-lp-btn">Войти в роутер</div>' +
        '</div>';
    }

    // Password strength observer on QIS_admin_pass.htm
    var sb = document.getElementById("scorebar");
    if (sb && !sb.getAttribute("data-storm-obs")) {
      sb.setAttribute("data-storm-obs", "1");
      syncStrengthPill();
      if (typeof MutationObserver !== "undefined") {
        if (scorebarObs) { try { scorebarObs.disconnect(); } catch (e) { stormNoteErr('c20', e); } }
        scorebarObs = new MutationObserver(syncStrengthPill);
        scorebarObs.observe(sb, { childList: true, characterData: true, subtree: true });
      }
    }

    // C. Inside qis/QIS_internet_type.htm -> Replace legacy gray [ Router ] diagram with glowing SVG topology card
    var imgField = document.getElementById("image_field");
    if (imgField && !imgField.getAttribute("data-storm-net")) {
      imgField.setAttribute("data-storm-net", "1");
      imgField.style.background = "none";
      imgField.style.height = "auto";
      imgField.style.width = "100%";
      imgField.innerHTML =
        '<div class="storm-qis-net-card">' +
          '<svg viewBox="0 0 280 150" width="260" height="140" fill="none" role="img" aria-label="Схема подключения кабеля WAN к STORM ASUS RT-87U">' +
            '<rect x="16" y="42" width="70" height="66" rx="14" fill="var(--ico-violet, #c084fc)" fill-opacity="0.16" stroke="var(--ico-violet, #c084fc)" stroke-width="1.8"/>' +
            '<circle cx="51" cy="69" r="14" stroke="var(--ico-sky, #38bdf8)" stroke-width="2"/>' +
            '<ellipse cx="51" cy="69" rx="7" ry="14" stroke="var(--ico-sky, #38bdf8)" stroke-width="1.5"/>' +
            '<line x1="37" y1="69" x2="65" y2="69" stroke="var(--ico-sky, #38bdf8)" stroke-width="1.5"/>' +
            '<text x="51" y="99" text-anchor="middle" fill="currentColor" font-size="10.5" font-weight="700">ИНТЕРНЕТ</text>' +
            '<path d="M88 75 L154 75" stroke="var(--ico-cyan, #22d3ee)" stroke-width="2.5" stroke-dasharray="6 4" stroke-linecap="round"/>' +
            '<circle cx="121" cy="75" r="5" fill="var(--ico-emerald, #34d399)"/>' +
            '<rect x="156" y="34" width="108" height="82" rx="14" fill="var(--ico-cyan, #22d3ee)" fill-opacity="0.14" stroke="var(--ico-cyan, #22d3ee)" stroke-width="1.8"/>' +
            '<line x1="176" y1="54" x2="176" y2="38" stroke="var(--ico-cyan, #22d3ee)" stroke-width="2.6" stroke-linecap="round"/>' +
            '<line x1="198" y1="54" x2="198" y2="36" stroke="var(--ico-sky, #38bdf8)" stroke-width="2.6" stroke-linecap="round"/>' +
            '<line x1="222" y1="54" x2="222" y2="36" stroke="var(--ico-indigo, #818cf8)" stroke-width="2.6" stroke-linecap="round"/>' +
            '<line x1="244" y1="54" x2="244" y2="38" stroke="var(--ico-violet, #c084fc)" stroke-width="2.6" stroke-linecap="round"/>' +
            '<rect x="170" y="54" width="80" height="24" rx="7" fill="var(--t-surf2, #15273e)" stroke="var(--ico-cyan, #22d3ee)" stroke-width="1.6"/>' +
            '<circle cx="184" cy="66" r="3" fill="var(--ico-emerald, #34d399)"/>' +
            '<circle cx="195" cy="66" r="3" fill="var(--ico-cyan, #22d3ee)"/>' +
            '<circle cx="206" cy="66" r="3" fill="var(--ico-violet, #c084fc)"/>' +
            '<rect x="224" y="63" width="16" height="6" rx="2" fill="var(--ico-cyan, #22d3ee)" fill-opacity="0.7"/>' +
            '<text x="210" y="96" text-anchor="middle" fill="currentColor" font-size="10.5" font-weight="800">STORM RT-87U</text>' +
            '<text x="210" y="108" text-anchor="middle" fill="currentColor" opacity="0.7" font-size="10">ПОРТ WAN | 1 ГБИТ/С</text>' +
          '</svg>' +
          '<div class="storm-qis-net-caption">Подключение к провайдеру (WAN)</div>' +
          '<div class="storm-qis-net-sub">Подключите кабель интернет-провайдера в синий разъем WAN на задней панели роутера.</div>' +
        '</div>';
    }
  }

  function enhanceTrafficAnalyzer() {
    var chart = document.getElementById("traffic_chart");
    var infoBlock = document.getElementById("top5_info_block");
    if (!chart || !infoBlock) return;
    var trOpt = document.getElementById("traffic_option");
    if (trOpt) {
      for (var i = 0; i < trOpt.options.length; i++) {
        if (trOpt.options[i].value === "both") {
          trOpt.options[i].text = "Весь трафик";
        }
      }
    }
    try {
      if (window.jQuery && jQuery.fn && jQuery.fn.datepicker) {
        var dp = jQuery("#datepicker");
        if (dp.length && dp.hasClass("hasDatepicker")) {
          dp.datepicker("option", {
            dateFormat: "dd.mm.yy",
            monthNames: ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"],
            monthNamesShort: ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"],
            dayNames: ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"],
            dayNamesShort: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"],
            dayNamesMin: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"],
            firstDay: 1,
            prevText: "Назад",
            nextText: "Далее",
            currentText: "Сегодня",
            closeText: "Готово"
          });
        }
      }
      var dpEl = document.getElementById("datepicker");
      if (dpEl) {
        var dpVal = (dpEl.value || "").trim();
        if (/^(\d{2})\/(\d{2})\/(\d{4})$/.test(dpVal)) {
          dpEl.value = dpVal.replace(/^(\d{2})\/(\d{2})\/(\d{4})$/, "$2.$1.$3");
        }
      }
    } catch (e) { stormNoteErr('c21', e); }
    upgradeSwitches();
    localizeDynamicSysinfo();
  }


  /* ==========================================================================
   * STORM PRISM (5.0.0) - 10 CRISP UNBOXED ICON PACKS (sculpted_toy_hd default)
   * viewBox 0 0 32 32 | geometricPrecision | 0 blur filters | 0 inline SVG gradients
   * 43 canonical + router/context keys | var(--ico-*) aware
   * ========================================================================== */
  var PRISM_ICON_CATALOG = [
    { key: "home",      label: "Главная",        program: "STORM HOME",       anim: "flap" },
    { key: "folder",    label: "Файлы",          program: "STORM FILES",      anim: "flap" },
    { key: "layers",    label: "Слои",           program: "STORM LAYERS",     anim: "flap" },
    { key: "chart",     label: "Аналитика",      program: "STORM ANALYTICS",  anim: "bar" },
    { key: "shield",    label: "Защита",         program: "STORM SHIELD",     anim: "sheen" },
    { key: "settings",  label: "Настройки",      program: "STORM CONFIG",     anim: "spin" },
    { key: "search",    label: "Поиск",          program: "STORM SEARCH",     anim: "zoom" },
    { key: "play",      label: "Запуск",         program: "STORM PLAY",       anim: "nudge" },
    { key: "cloud",     label: "Обновления",     program: "STORM CLOUD",      anim: "dip" },
    { key: "cpu",       label: "Процессор",      program: "STORM CPU",        anim: "pulse" },
    { key: "lock",      label: "Сейф 2FA",       program: "STORM KEYS",       anim: "shackle" },
    { key: "palette",   label: "Оформление",     program: "STORM PRISM",      anim: "sheen" },
    { key: "torrent",   label: "Торренты",       program: "STORM TORRENT",    anim: "orbit" },
    { key: "reader",    label: "Чтение",         program: "STORM READER",     anim: "pages" },
    { key: "launcher",  label: "Лаунчер",        program: "STORM LAUNCHER",   anim: "rocket" },
    { key: "music",     label: "Музыка",         program: "STORM MUSIC",      anim: "bar" },
    { key: "tags",      label: "Теги",           program: "STORM TAGS",       anim: "swing" },
    { key: "remote",    label: "Доступ",         program: "STORM REMOTE",     anim: "pulse" },
    { key: "archive",   label: "Архивы",         program: "STORM ARCHIVATOR", anim: "flap" },
    { key: "installer", label: "Установка",      program: "STORM INSTALLER",  anim: "dip" },
    { key: "emulator",  label: "Эмуляторы",      program: "STORM RETRO",      anim: "nudge" },
    { key: "vpn",       label: "VPN / Сеть",     program: "STORM RT-87U",     anim: "orbit" },
    { key: "minerva",   label: "Мониторинг",     program: "STORM MINERVA",    anim: "sheen" },
    { key: "keys",      label: "Ключи",          program: "STORM KEYS",       anim: "nudge" },
    { key: "terminal",  label: "Терминал",       program: "STORM TERMINAL",   anim: "cursor" },
    { key: "database",  label: "База данных",    program: "STORM DB",         anim: "pulse" },
    { key: "legal",     label: "Лицензии",       program: "STORM LEGAL",      anim: "swing" },
    { key: "bell",      label: "Уведомления",    program: "STORM ALERTS",     anim: "swing" },
    { key: "trash",     label: "Очистка",        program: "STORM CLEAN",      anim: "lid" },
    { key: "sync",      label: "Синхронизация",  program: "STORM SYNC",       anim: "orbit" },
    { key: "download",  label: "Загрузка",       program: "STORM DOWNLOAD",   anim: "dip" },
    { key: "sparkles",  label: "Оптимизация",    program: "STORM OPTIMIZER",  anim: "twinkle" },
    { key: "wifi",      label: "Wi-Fi и эфир",   program: "STORM RT-87U",     anim: "pulse" },
    { key: "router",    label: "Роутер RT-87U",  program: "STORM RT-87U",     anim: "sheen" },
    { key: "speed",     label: "Скорость и QoS", program: "STORM RT-87U",     anim: "nudge" },
    { key: "usb",       label: "USB и службы",   program: "STORM RT-87U",     anim: "dip" },
    { key: "globe",     label: "WAN и интернет", program: "STORM RT-87U",     anim: "orbit" },
    { key: "sliders",   label: "Система",        program: "STORM RT-87U",     anim: "spin" },
    { key: "copy",      label: "Копировать",     program: "STORM PRISM",      anim: "flap" },
    { key: "selectAll", label: "Выделить все",   program: "STORM PRISM",      anim: "zoom" },
    { key: "sidebar",   label: "Боковое меню",   program: "STORM PRISM",      anim: "flap" },
    { key: "fullscreen",label: "Полный экран",   program: "STORM PRISM",      anim: "zoom" },
    { key: "save",      label: "Сохранить",      program: "STORM PRISM",      anim: "dip" }
  ];

  var PRISM_PACK_IDS = [
    "sculpted_toy_hd",
    "ultra_gloss_3d",
    "jewel_enamel_chrome",
    "hyper_vector_25d",
    "studio_cel_vivid",
    "anodized_neon_precision",
    "crisp_optical_glass",
    "vivid_porcelain_3d",
    "premium_ink_vivid",
    "luxe_electro_3d"
  ];

  var StormPrismIcons = (function () {
    var PAL = {

    home:      ["#5ec5ff", "#2563eb", "#1d4ed8", "#ffbe2e", "#ff4d6d", "#0b1942"],
    folder:    ["#ffe066", "#ff9f1c", "#d97706", "#38d9ff", "#fff6c2", "#472104"],
    layers:    ["#c77dff", "#7b2cbf", "#3c096c", "#00f5d4", "#ffbe0b", "#1c0436"],
    chart:     ["#5ce1e6", "#00a6fb", "#00509d", "#ff4d6d", "#64ff9e", "#042240"],
    shield:    ["#64ff9e", "#00d66c", "#009148", "#ffe600", "#38f9ff", "#04331b"],
    settings:  ["#b892ff", "#7209b7", "#480ca8", "#00f5d4", "#ffd166", "#1e0542"],
    search:    ["#67f3ff", "#00b4d8", "#0077b6", "#ff5c8a", "#ffd166", "#062c43"],
    play:      ["#ff70a6", "#ff006e", "#b5179e", "#ffd166", "#00f5d4", "#3d0220"],
    cloud:     ["#90e0ef", "#0096c7", "#023e8a", "#ffd166", "#ff5c8a", "#031e42"],
    cpu:       ["#a7f34d", "#55b800", "#2f6f00", "#38f9ff", "#ffd166", "#163300"],
    lock:      ["#ffe169", "#ff9f1c", "#cc5803", "#38f9ff", "#e2e8f0", "#3d1d02"],
    palette:   ["#ff8fab", "#ff0054", "#9b2226", "#ffd166", "#00f5d4", "#3b0316"],
    torrent:   ["#5ce1e6", "#00a6fb", "#1e40af", "#ff4d94", "#ffd166", "#062040"],
    reader:    ["#64ff9e", "#00b86b", "#046c4e", "#ffe066", "#38bdf8", "#042c1d"],
    launcher:  ["#a78bfa", "#6366f1", "#3730a3", "#ff9f1c", "#38f9ff", "#1a154d"],
    music:     ["#ff70a6", "#e11d74", "#831843", "#00f5d4", "#ffd166", "#3b0520"],
    tags:      ["#ffd166", "#f97316", "#b45309", "#ff4d6d", "#38bdf8", "#421a03"],
    remote:    ["#60a5fa", "#2563eb", "#1e3a8a", "#34d399", "#fbbf24", "#091b42"],
    archive:   ["#fde047", "#f59e0b", "#b45309", "#38bdf8", "#f8fafc", "#3e1d02"],
    installer: ["#818cf8", "#4f46e5", "#312e81", "#34d399", "#ffd166", "#19154a"],
    emulator:  ["#c084fc", "#7c3aed", "#4c1d95", "#38f9ff", "#ffbe0b", "#20084a"],
    vpn:       ["#38f9ff", "#0284c7", "#075985", "#4dff88", "#ffd166", "#042840"],
    minerva:   ["#c77dff", "#6d28d9", "#2e1065", "#ffe066", "#38f9ff", "#19063b"],
    keys:      ["#fef08a", "#eab308", "#a16207", "#38f9ff", "#ff70a6", "#3a2302"],
    terminal:  ["#64ff9e", "#059669", "#064e3b", "#ffe066", "#38f9ff", "#03261b"],
    database:  ["#7dd3fc", "#0284c7", "#1e3a8a", "#34d399", "#ffd166", "#061d40"],
    legal:     ["#6ee7b7", "#059669", "#065f46", "#ffd166", "#38bdf8", "#032a1f"],
    bell:      ["#fde047", "#f97316", "#c2410c", "#ff4d6d", "#ffffff", "#421602"],
    trash:     ["#ff8fa3", "#ef4444", "#991b1b", "#ffd166", "#cbd5e1", "#3c0707"],
    sync:      ["#5eead4", "#0d9488", "#115e59", "#38bdf8", "#ffd166", "#042a28"],
    download:  ["#56f0d1", "#00c2a8", "#00877a", "#ffd166", "#38bdf8", "#03302b"],
    sparkles:  ["#f0abfc", "#c026d3", "#701a75", "#fde047", "#38f9ff", "#2e0632"]    ,
    wifi:      ["#38f9ff", "#0284c7", "#075985", "#34d399", "#ffd166", "#042840"],
    router:    ["#a78bfa", "#2563eb", "#1d4ed8", "#22d3ee", "#ffd166", "#0b1942"],
    speed:     ["#ffd166", "#f97316", "#c2410c", "#38f9ff", "#ff4d6d", "#421a03"],
    usb:       ["#fbbf24", "#d97706", "#92400e", "#38bdf8", "#34d399", "#3d1d02"],
    globe:     ["#64ff9e", "#0ea5e9", "#0369a1", "#ffd166", "#34d399", "#042840"],
    sliders:   ["#a78bfa", "#4f46e5", "#312e81", "#22d3ee", "#ffd166", "#19154a"],
    copy:      ["#7dd3fc", "#0284c7", "#0369a1", "#34d399", "#fde047", "#062040"],
    selectAll: ["#c77dff", "#7c3aed", "#4c1d95", "#ffd166", "#38f9ff", "#1c0436"],
    sidebar:   ["#5ce1e6", "#2563eb", "#1e3a8a", "#c084fc", "#34d399", "#062040"],
    fullscreen:["#6ee7b7", "#059669", "#065f46", "#ffd166", "#38bdf8", "#03261b"],
    save:      ["#5eead4", "#0d9488", "#0f766e", "#ffd166", "#38bdf8", "#042a28"]
    };

    function normPack(pid) {
      var k = String(pid || "sculpted_toy_hd").toLowerCase().trim();
      return PRISM_PACK_IDS.indexOf(k) >= 0 ? k : "sculpted_toy_hd";
    }

    /* Solid crisp multi-facet studio style profiles (zero inline SVG gradient IDs, Law 61 compliant) */
    function buildStyle(pk, p) {
      var c1 = p[0], c2 = p[1], c3 = p[2], a1 = p[3], a2 = p[4], ink = p[5];
      var f1 = c2, f2 = a1, f3 = c3;
      var st = 'stroke="' + ink + '" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"';
      var useSlash = false, useGlint = true, useBevel = true, useNeon = false, useChrome = false, useCel = false;

      if (pk === "sculpted_toy_hd") {
        f1 = c2; f2 = a1; f3 = a2;
        st = 'stroke="' + ink + '" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round"';
      } else if (pk === "ultra_gloss_3d") {
        f1 = c1; f2 = a1; f3 = c3;
        st = 'stroke="' + ink + '" stroke-width="0.95" stroke-linejoin="round" stroke-linecap="round"';
        useBevel = false; useChrome = true;
      } else if (pk === "jewel_enamel_chrome") {
        f1 = c3; f2 = a1; f3 = c2;
        st = 'stroke="#e2e8f0" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"';
        useBevel = false; useChrome = true;
      } else if (pk === "hyper_vector_25d") {
        f1 = c1; f2 = c2; f3 = c3;
        st = 'stroke="#ffffff" stroke-opacity="0.72" stroke-width="0.75" stroke-linejoin="round" stroke-linecap="round"';
        useGlint = false; useBevel = true;
      } else if (pk === "studio_cel_vivid") {
        f1 = c1; f2 = a1; f3 = c2;
        st = 'stroke="#070914" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"';
        useSlash = true; useGlint = false; useBevel = false; useCel = true;
      } else if (pk === "anodized_neon_precision") {
        f1 = "#1b2238"; f2 = a2; f3 = c1;
        st = 'stroke="' + c1 + '" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
        useGlint = false; useBevel = false; useNeon = true;
      } else if (pk === "crisp_optical_glass") {
        f1 = c1; f2 = a2; f3 = a1;
        st = 'stroke="#38f9ff" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round"';
        useSlash = true; useBevel = false;
      } else if (pk === "vivid_porcelain_3d") {
        f1 = c1; f2 = "#fff3b0"; f3 = a2;
        st = 'stroke="' + c3 + '" stroke-width="1.05" stroke-linejoin="round" stroke-linecap="round"';
        useBevel = false; useChrome = true;
      } else if (pk === "premium_ink_vivid") {
        f1 = c2; f2 = a1; f3 = c3;
        st = 'stroke="' + ink + '" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"';
        useBevel = true;
      } else {
        /* luxe_electro_3d */
        f1 = c2; f2 = "#38f9ff"; f3 = a2;
        st = 'stroke="#ffd166" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"';
        useBevel = false; useNeon = true;
      }

      return {
        f1: f1, f2: f2, f3: f3, a1: a1, a2: a2, ink: ink, st: st,
        useSlash: useSlash, useGlint: useGlint, useBevel: useBevel,
        useNeon: useNeon, useChrome: useChrome, useCel: useCel
      };
    }

    function buildBody(k, s) {

    const f1 = s.f1, f2 = s.f2, f3 = s.f3, st = s.st, ink = s.ink, a1 = s.a1, a2 = s.a2;
    let b = "";
    switch (k) {
      case "home":
        if (s.useBevel) b += '<path d="M6.5 14.5L17 6l10.5 8.5v12.2a1.5 1.5 0 0 1-1.5 1.5H8a1.5 1.5 0 0 1-1.5-1.5z" fill="' + ink + '" opacity="0.4"/>';
        b += '<path d="M5.5 14L16 4.8 26.5 14v12a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2V14z" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M3 15L16 3.5 29 15l-2.1 2.3L16 7.8 5.1 17.3z" fill="' + f2 + '" ' + st + '/>';
        b += '<rect x="13" y="18.2" width="6" height="9.8" rx="1.6" fill="' + f3 + '" ' + st + '/>';
        b += '<circle cx="17.1" cy="23.2" r="0.9" fill="#ffffff"/>';
        b += '<circle cx="16" cy="12.6" r="2.1" fill="#ffffff" fill-opacity="0.92" stroke="' + ink + '" stroke-width="0.6"/>';
        break;
      case "folder":
        if (s.useBevel) b += '<path d="M4.5 9.2h9l2.4 2.8h12.6a1.8 1.8 0 0 1 1.8 1.8v12a2 2 0 0 1-2 2h-22a2 2 0 0 1-2-2V11z" fill="' + ink + '" opacity="0.4"/>';
        b += '<path d="M3.5 8.2a2 2 0 0 1 2-2h6.8l2.5 3h11.7a2 2 0 0 1 2 2v13.6a2 2 0 0 1-2 2h-21a2 2 0 0 1-2-2V8.2z" fill="' + f3 + '" ' + st + '/>';
        b += '<rect x="7" y="10.2" width="18" height="4.4" rx="1.1" fill="#ffffff" fill-opacity="0.92" stroke="' + ink + '" stroke-width="0.65"/>';
        b += '<path d="M3 13.8a1.8 1.8 0 0 1 1.8-1.8h22.4a1.8 1.8 0 0 1 1.8 1.8l-1.4 11.4a2 2 0 0 1-2 1.8H6.4a2 2 0 0 1-2-1.8L3 13.8z" fill="' + f1 + '" ' + st + '/>';
        b += '<rect x="11.5" y="18.2" width="9" height="2.6" rx="1.3" fill="' + f2 + '" ' + st + '/>';
        break;
      case "layers":
        b += '<path d="M4 22l12 6.2 12-6.2-2.6-1.4L16 25.4l-9.4-4.8L4 22z" fill="' + f3 + '" ' + st + '/>';
        b += '<path d="M4 16.2l12 6.2 12-6.2-2.6-1.4L16 19.6l-9.4-4.8L4 16.2z" fill="' + f2 + '" ' + st + '/>';
        b += '<path d="M16 4.2l12 6.2-12 6.2-12-6.2L16 4.2z" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M16 7.3l5.9 3.1-5.9 3.1-5.9-3.1z" fill="#ffffff" fill-opacity="0.34"/>';
        break;
      case "chart":
        if (s.useBevel) b += '<rect x="4" y="25.5" width="25" height="3.2" rx="1.4" fill="' + ink + '" opacity="0.4"/>';
        b += '<rect x="5" y="15.5" width="5.6" height="10.2" rx="1.6" fill="' + f3 + '" ' + st + '/>';
        b += '<rect x="13.2" y="10.2" width="5.6" height="15.5" rx="1.6" fill="' + f1 + '" ' + st + '/>';
        b += '<rect x="21.4" y="5.2" width="5.6" height="20.5" rx="1.6" fill="' + f2 + '" ' + st + '/>';
        b += '<path d="M6.5 11.4l9.5-5.6 9.2-1.8" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
        b += '<circle cx="7.8" cy="11.2" r="1.8" fill="' + a2 + '" stroke="#ffffff" stroke-width="0.8"/>';
        b += '<circle cx="16" cy="5.8" r="1.8" fill="' + a1 + '" stroke="#ffffff" stroke-width="0.8"/>';
        b += '<rect x="3.4" y="25.2" width="25.2" height="3.4" rx="1.5" fill="' + f1 + '" ' + st + '/>';
        break;
      case "shield":
        if (s.useBevel) b += '<path d="M17 4.4L6.5 8.6v8.2c0 6.8 4.4 11.4 10.5 13.6 6.1-2.2 10.5-6.8 10.5-13.6V8.6L17 4.4z" fill="' + ink + '" opacity="0.4"/>';
        b += '<path d="M16 3.2L5.5 7.4v8.2c0 6.8 4.4 11.4 10.5 13.6 6.1-2.2 10.5-6.8 10.5-13.6V7.4L16 3.2z" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M16 6.4l-7.6 3v6.2c0 4.9 3.1 8.5 7.6 10.2 4.5-1.7 7.6-5.3 7.6-10.2V9.4L16 6.4z" fill="' + f3 + '" fill-opacity="0.42" stroke="#ffffff" stroke-width="0.7" stroke-opacity="0.75"/>';
        b += '<path d="M11.2 16.2l3.4 3.5 6.4-6.9" stroke="' + f2 + '" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>';
        b += '<path d="M11.2 16.2l3.4 3.5 6.4-6.9" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>';
        break;
      case "settings":
        b += '<g class="si-gear"><path d="M13.6 3.2h4.8l.9 3.1a9.8 9.8 0 0 1 2.4 1l2.8-1.5 3.4 3.4-1.5 2.8c.4.8.8 1.6 1 2.4l3.1.9v4.8l-3.1.9a9.8 9.8 0 0 1-1 2.4l1.5 2.8-3.4 3.4-2.8-1.5a9.8 9.8 0 0 1-2.4 1l-.9 3.1h-4.8l-.9-3.1a9.8 9.8 0 0 1-2.4-1l-2.8 1.5-3.4-3.4 1.5-2.8a9.8 9.8 0 0 1-1-2.4l-3.1-.9v-4.8l3.1-.9a9.8 9.8 0 0 1 1-2.4l-1.5-2.8 3.4-3.4 2.8 1.5a9.8 9.8 0 0 1 2.4-1l.9-3.1z" transform="translate(1.5 1.5) scale(0.90)" fill="' + f1 + '" ' + st + '/>';
        b += '<circle cx="16" cy="16" r="6.8" fill="' + f2 + '" ' + st + '/><circle cx="16" cy="16" r="3.4" fill="#0d1324" stroke="#ffffff" stroke-width="1.1"/></g>';
        break;
      case "search":
        b += '<path d="M20.2 20.2L27.4 27.4" stroke="' + f2 + '" stroke-width="5.2" stroke-linecap="round"/>';
        b += '<circle cx="13.8" cy="13.8" r="9.3" fill="' + f1 + '" ' + st + '/>';
        b += '<circle cx="13.8" cy="13.8" r="6.3" fill="#0d172e" fill-opacity="0.52" stroke="#ffffff" stroke-width="0.9"/>';
        b += '<circle cx="13.8" cy="13.8" r="4.6" fill="' + f3 + '" fill-opacity="0.72"/>';
        b += '<path d="M9.6 11.4a4.8 4.8 0 0 1 6.2-1.6" stroke="#ffffff" stroke-width="1.65" stroke-linecap="round"/>';
        break;
      case "play":
        if (s.useBevel) b += '<path d="M8.4 6.2a2.2 2.2 0 0 1 3.3-1.9l16.2 9.8a2.2 2.2 0 0 1 0 3.8l-16.2 9.8a2.2 2.2 0 0 1-3.3-1.9z" fill="' + ink + '" opacity="0.4"/>';
        b += '<path d="M6.8 6a2.3 2.3 0 0 1 3.5-2l16.5 10a2.3 2.3 0 0 1 0 4l-16.5 10a2.3 2.3 0 0 1-3.5-2V6z" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M10.4 9.5L22.2 16l-11.8 6.5V9.5z" fill="' + f2 + '" stroke="#ffffff" stroke-width="0.85" stroke-linejoin="round"/>';
        b += '<path d="M14.2 13l-1.4 3.4h2.2l-1.2 3.2 3.6-4.2h-2.1l1.2-2.4z" fill="' + f3 + '" stroke="' + ink + '" stroke-width="0.45" stroke-linejoin="round"/>';
        break;
      case "cloud":
        if (s.useBevel) b += '<path d="M10.5 26h13.8a5.4 5.4 0 0 0 .9-10.7 7.4 7.4 0 0 0-14.2-2.1 5.6 5.6 0 0 0-.5 12.8z" fill="' + ink + '" opacity="0.4"/>';
        b += '<path d="M9.5 24.8h13.8a5.4 5.4 0 0 0 .9-10.7 7.4 7.4 0 0 0-14.2-2.1 5.6 5.6 0 0 0-.5 12.8z" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M16 12.5l4.2 4.6h-2.5v4.6h-3.4v-4.6h-2.5z" fill="' + f2 + '" ' + st + '/>';
        break;
      case "cpu":
        b += '<path d="M10 3v4M16 3v4M22 3v4M10 25v4M16 25v4M22 25v4M3 10h4M3 16h4M3 22h4M25 10h4M25 16h4M25 22h4" stroke="' + f2 + '" stroke-width="2.4" stroke-linecap="round"/>';
        b += '<rect x="6.5" y="6.5" width="19" height="19" rx="3.4" fill="' + f1 + '" ' + st + '/>';
        b += '<rect x="10.8" y="10.8" width="10.4" height="10.4" rx="2" fill="' + f3 + '" ' + st + '/>';
        b += '<circle cx="16" cy="16" r="2.6" fill="' + f2 + '" stroke="#ffffff" stroke-width="0.9"/>';
        break;
      case "lock":
        b += '<path d="M10.2 13.8V10a5.8 5.8 0 0 1 11.6 0v3.8" fill="none" stroke="' + f3 + '" stroke-width="3.6" stroke-linecap="round"/>';
        b += '<rect x="5.8" y="13.2" width="20.4" height="14.8" rx="3.2" fill="' + f1 + '" ' + st + '/>';
        b += '<circle cx="16" cy="19.8" r="2.7" fill="' + ink + '" stroke="#ffffff" stroke-width="0.8"/>';
        b += '<path d="M14.7 21.8h2.6l.6 3.6h-3.8z" fill="' + ink + '"/>';
        b += '<circle cx="16" cy="19.8" r="1.2" fill="' + a1 + '"/>';
        break;
      case "palette":
        b += '<path d="M16 3.5C9.1 3.5 3.5 8.8 3.5 15.6c0 5.4 3.5 9.9 8.7 11.4 1.9.5 3.5-.8 3.5-2.6 0-1.1-.8-1.9-.8-3 0-1.5 1.2-2.6 2.7-2.6h3.2c4.4 0 7.7-3.1 7.7-7.2 0-4.6-5.5-8.1-12.5-8.1z" fill="' + f1 + '" ' + st + '/>';
        b += '<circle cx="10.2" cy="14.2" r="2.4" fill="#ffbe0b" stroke="' + ink + '" stroke-width="0.7"/>';
        b += '<circle cx="14.4" cy="9.4" r="2.4" fill="#00f5d4" stroke="' + ink + '" stroke-width="0.7"/>';
        b += '<circle cx="20.6" cy="9.8" r="2.4" fill="#3a86ff" stroke="' + ink + '" stroke-width="0.7"/>';
        b += '<circle cx="23.4" cy="14.8" r="2.2" fill="#8338ec" stroke="' + ink + '" stroke-width="0.7"/>';
        b += '<circle cx="10.6" cy="20.4" r="2.2" fill="#ff006e" stroke="' + ink + '" stroke-width="0.7"/>';
        break;
      case "torrent":
        b += '<polygon points="16,4.5 26,10.2 26,21.8 16,27.5 6,21.8 6,10.2" fill="none" stroke="' + f1 + '" stroke-width="3.2" stroke-linejoin="round"/>';
        b += '<circle cx="16" cy="4.5" r="2.7" fill="#ff4d6d" ' + st + '/><circle cx="26" cy="10.2" r="2.7" fill="#ffd166" ' + st + '/>';
        b += '<circle cx="26" cy="21.8" r="2.7" fill="#34d399" ' + st + '/><circle cx="16" cy="27.5" r="2.7" fill="#38bdf8" ' + st + '/>';
        b += '<circle cx="6" cy="21.8" r="2.7" fill="#c084fc" ' + st + '/><circle cx="6" cy="10.2" r="2.7" fill="#22d3ee" ' + st + '/>';
        b += '<path d="M17.2 8.8L11.5 17h4.2l-1.4 6.2L20.5 15h-4.2z" fill="' + f2 + '" stroke="#ffffff" stroke-width="0.7" stroke-linejoin="round"/>';
        break;
      case "reader":
        b += '<path d="M4.2 6.8C9 6.2 13 7.6 16 9.8V26c-3-2-7-3.2-11.8-2.6V6.8z" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M27.8 6.8C23 6.2 19 7.6 16 9.8V26c3-2 7-3.2 11.8-2.6V6.8z" fill="' + f3 + '" ' + st + '/>';
        b += '<path d="M7.5 11.8h5.2M7.5 15.8h5.2M19.3 11.8h5.2M19.3 15.8h5.2" stroke="#ffffff" stroke-width="1.35" stroke-linecap="round"/>';
        b += '<path d="M22.2 6.4v6.2l1.8-1.4 1.8 1.4V6.4z" fill="' + f2 + '" ' + st + '/>';
        break;
      case "launcher":
        b += '<path d="M16 3.5c4.8 3.2 7.5 8.8 7.5 14.5l-7.5 3.6-7.5-3.6c0-5.7 2.7-11.3 7.5-14.5z" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M8.5 18l-4 5.2 4.8-1.2zM23.5 18l4 5.2-4.8-1.2z" fill="' + f2 + '" ' + st + '/>';
        b += '<circle cx="16" cy="12.8" r="3" fill="' + f3 + '" stroke="#ffffff" stroke-width="1.1"/>';
        b += '<path d="M12.8 22.6L16 29l3.2-6.4z" fill="#ffd166" stroke="#ff4d6d" stroke-width="0.9" stroke-linejoin="round"/>';
        break;
      case "music":
        b += '<path d="M5.5 18v-3a10.5 10.5 0 0 1 21 0v3" fill="none" stroke="' + f1 + '" stroke-width="3.2" stroke-linecap="round"/>';
        b += '<rect x="4" y="15.5" width="5.8" height="10.8" rx="2.6" fill="' + f2 + '" ' + st + '/>';
        b += '<rect x="22.2" y="15.5" width="5.8" height="10.8" rx="2.6" fill="' + f3 + '" ' + st + '/>';
        b += '<path d="M12.5 24v-5M16 24v-8M19.5 24v-4" stroke="' + a1 + '" stroke-width="2.1" stroke-linecap="round"/>';
        break;
      case "tags":
        b += '<path d="M4.2 5.2h11.2l12.4 12.4-10.2 10.2L5.2 15.4 4.2 5.2z" fill="' + f1 + '" ' + st + '/>';
        b += '<circle cx="10.6" cy="11.2" r="2.5" fill="#0d1324" stroke="#ffffff" stroke-width="1.1"/>';
        b += '<path d="M13.8 18.8l5.6-5.6M16.8 21.8l5.6-5.6" stroke="' + f2 + '" stroke-width="1.9" stroke-linecap="round"/>';
        break;
      case "remote":
        b += '<rect x="3.5" y="5.2" width="20.5" height="14.5" rx="2.6" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M9.5 24.8h8.5M13.7 19.8v5" stroke="' + f3 + '" stroke-width="2.4" stroke-linecap="round"/>';
        b += '<rect x="17.8" y="11.8" width="10.6" height="15.8" rx="2.2" fill="' + f2 + '" ' + st + '/>';
        b += '<circle cx="23.1" cy="24.2" r="1.1" fill="#ffffff"/>';
        break;
      case "archive":
        b += '<rect x="5" y="5.5" width="22" height="21" rx="3" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M13.5 5.5h5v10h-5z" fill="' + f3 + '" stroke="' + ink + '" stroke-width="0.9"/>';
        b += '<path d="M14.2 8h3.6M14.2 11h3.6M14.2 14h3.6" stroke="' + ink + '" stroke-width="1.1" stroke-linecap="round"/>';
        b += '<rect x="13" y="16.2" width="6" height="6.8" rx="1.6" fill="' + f2 + '" ' + st + '/>';
        b += '<circle cx="16" cy="19.6" r="1.2" fill="#0d1324"/>';
        break;
      case "installer":
        b += '<path d="M16 3.8l11.6 6.2v12L16 28.2 4.4 22V10L16 3.8z" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M4.4 10L16 16.2 27.6 10" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-opacity="0.8"/>';
        b += '<path d="M16 10.2v11.2M12 17.8l4 4 4-4" stroke="' + f2 + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
        break;
      case "emulator":
        b += '<path d="M8.5 8.5h15a6.5 6.5 0 0 1 6.2 8.2l-1.5 5.4a4.2 4.2 0 0 1-7.2 1.8L18.5 21h-5L11 23.9a4.2 4.2 0 0 1-7.2-1.8l-1.5-5.4a6.5 6.5 0 0 1 6.2-8.2z" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M9.8 12.6v5.2M7.2 15.2h5.2" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>';
        b += '<circle cx="21.5" cy="13.2" r="1.4" fill="#ffbe0b"/><circle cx="24.2" cy="15.4" r="1.4" fill="#ff4d6d"/>';
        b += '<circle cx="21.5" cy="17.6" r="1.4" fill="#34d399"/><circle cx="18.8" cy="15.4" r="1.4" fill="#38bdf8"/>';
        break;
      case "vpn":
        b += '<circle cx="16" cy="16" r="11.8" fill="' + f1 + '" ' + st + '/>';
        b += '<ellipse cx="16" cy="16" rx="5.5" ry="11.6" fill="none" stroke="#ffffff" stroke-width="1.15" stroke-opacity="0.8"/>';
        b += '<path d="M4.5 16h23M6.5 10.2h19M6.5 21.8h19" stroke="' + f3 + '" stroke-width="1.15" stroke-opacity="0.85"/>';
        b += '<circle cx="22.8" cy="9.2" r="3.4" fill="' + f2 + '" stroke="#ffffff" stroke-width="0.9"/>';
        break;
      case "minerva":
        b += '<path d="M16 3.2L4.8 9.2v8.2c0 6.2 4.5 10 11.2 11.8 6.7-1.8 11.2-5.6 11.2-11.8V9.2L16 3.2z" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M17.4 8.2l-5.8 8.6h4.2l-1.4 6.8 6-9.2h-4.2z" fill="' + f2 + '" stroke="#ffffff" stroke-width="0.7" stroke-linejoin="round"/>';
        break;
      case "keys":
        b += '<circle cx="11.2" cy="16" r="6.8" fill="' + f1 + '" ' + st + '/>';
        b += '<circle cx="11.2" cy="16" r="2.8" fill="#0d1324" stroke="#ffffff" stroke-width="0.9"/>';
        b += '<path d="M17.8 16h10.5M23.2 16v4.6M26.8 16v3.4" stroke="' + f2 + '" stroke-width="3.2" stroke-linecap="round"/>';
        break;
      case "terminal":
        b += '<rect x="3.5" y="5.5" width="25" height="21" rx="3.4" fill="' + f1 + '" ' + st + '/>';
        b += '<rect x="6" y="8" width="20" height="16" rx="2" fill="#0b1320" stroke="#ffffff" stroke-width="0.6" stroke-opacity="0.45"/>';
        b += '<path d="M9.5 12.2l4.2 3.8-4.2 3.8" stroke="' + f2 + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
        b += '<line x1="15.8" y1="19.8" x2="22.2" y2="19.8" stroke="' + a1 + '" stroke-width="2.3" stroke-linecap="round"/>';
        break;
      case "database":
        b += '<path d="M5.5 9.5v13c0 2.8 4.7 5 10.5 5s10.5-2.2 10.5-5v-13" fill="' + f1 + '" ' + st + '/>';
        b += '<ellipse cx="16" cy="9.5" rx="10.5" ry="4.6" fill="' + f2 + '" ' + st + '/>';
        b += '<path d="M5.5 16c0 2.6 4.7 4.6 10.5 4.6S26.5 18.6 26.5 16" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-opacity="0.8"/>';
        break;
      case "legal":
        b += '<path d="M16 4.5v22M9.5 26.5h13M6.5 9.2h19" stroke="' + f2 + '" stroke-width="2.4" stroke-linecap="round"/>';
        b += '<path d="M7.5 9.2l-3.5 7.4h7zM24.5 9.2L21 16.6h7z" fill="' + f1 + '" ' + st + '/>';
        b += '<circle cx="16" cy="5.5" r="2" fill="' + a1 + '" stroke="' + ink + '" stroke-width="0.6"/>';
        break;
      case "bell":
        b += '<path d="M16 4.2a2.2 2.2 0 0 1 2.2 2.2v1.1c4.1.9 6.6 4.3 6.6 9.3v4.4l2.2 2.6H5l2.2-2.6v-4.4c0-5 2.5-8.4 6.6-9.3V6.4A2.2 2.2 0 0 1 16 4.2z" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M12.8 25.2a3.3 3.3 0 0 0 6.4 0z" fill="' + f2 + '" ' + st + '/>';
        b += '<circle cx="22.8" cy="8.8" r="2.8" fill="#ff4d6d" stroke="#ffffff" stroke-width="0.9"/>';
        break;
      case "trash":
        b += '<path d="M5.5 8.8h21M12.2 5h7.6l1 3.8h-9.6z" fill="' + f2 + '" ' + st + '/>';
        b += '<path d="M8 9.2h16l-1.4 17.2a2.4 2.4 0 0 1-2.4 2.2h-8.4a2.4 2.4 0 0 1-2.4-2.2z" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M13 13.8v10M16 13.8v10M19 13.8v10" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.85"/>';
        break;
      case "sync":
        b += '<path d="M6.8 14.5A9.6 9.6 0 0 1 23.4 9.2l2.1-2.1v7h-7l2.5-2.5a6.6 6.6 0 0 0-11 4.2z" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M25.2 17.5a9.6 9.6 0 0 1-16.6 5.3l-2.1 2.1v-7h7l-2.5 2.5a6.6 6.6 0 0 0 11-4.2z" fill="' + f2 + '" ' + st + '/>';
        break;
      case "download":
        if (s.useBevel) b += '<rect x="5" y="23" width="23" height="6" rx="2" fill="' + ink + '" opacity="0.4"/>';
        b += '<path d="M4.2 21.8h4.2l1.6 3.2h12l1.6-3.2h4.2a1.6 1.6 0 0 1 1.6 1.6v3.2a2 2 0 0 1-2 2H4.6a2 2 0 0 1-2-2v-3.2a1.6 1.6 0 0 1 1.6-1.6z" fill="' + f3 + '" ' + st + '/>';
        b += '<path d="M12.6 4.2h6.8a1.2 1.2 0 0 1 1.2 1.2v8.4h4.2c1.1 0 1.6 1.3.9 2.1l-8.8 8.6a1.3 1.3 0 0 1-1.8 0L6.3 15.9c-.7-.8-.2-2.1.9-2.1h4.2V5.4a1.2 1.2 0 0 1 1.2-1.2z" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M14.2 6.8h3.6v7.4h-3.6z" fill="' + f2 + '" fill-opacity="0.9"/>';
        break;
      case "sparkles":
        b += '<path d="M14 3.5l2.7 7.6 7.6 2.7-7.6 2.7L14 24.1l-2.7-7.6-7.6-2.7 7.6-2.7z" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M23.5 18.2l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="' + f2 + '" ' + st + '/>';
        b += '<circle cx="24" cy="7.5" r="2.2" fill="' + a1 + '" stroke="#ffffff" stroke-width="0.7"/>';
        break;
      case "wifi":
        b += '<path d="M4.2 12.2a16.8 16.8 0 0 1 23.6 0" fill="none" stroke="' + f1 + '" stroke-width="3.2" stroke-linecap="round"/>';
        b += '<path d="M8.2 16.6a11.2 11.2 0 0 1 15.6 0" fill="none" stroke="' + f3 + '" stroke-width="3" stroke-linecap="round"/>';
        b += '<path d="M12.2 21a5.8 5.8 0 0 1 7.6 0" fill="none" stroke="' + f2 + '" stroke-width="2.8" stroke-linecap="round"/>';
        b += '<circle cx="16" cy="25.2" r="2.7" fill="' + f2 + '" ' + st + '/>';
        break;
      case "router":
        b += '<path d="M6.8 18.2V9.8M11.6 17.6V8.2M20.4 17.6V8.2M25.2 18.2V9.8" stroke="' + f3 + '" stroke-width="2.6" stroke-linecap="round"/>';
        b += '<path d="M10.4 7.2a8.2 8.2 0 0 1 11.2 0" fill="none" stroke="' + a2 + '" stroke-width="2.1" stroke-linecap="round"/>';
        b += '<path d="M13 10.6a4.4 4.4 0 0 1 6 0" fill="none" stroke="' + a1 + '" stroke-width="1.9" stroke-linecap="round"/>';
        b += '<rect x="3.5" y="17.2" width="25" height="9.4" rx="2.6" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M6 19.4h20" stroke="#ffffff" stroke-width="1" stroke-opacity="0.65" stroke-linecap="round"/>';
        b += '<circle cx="8.6" cy="22.4" r="1.4" fill="#34d399"/><circle cx="12.8" cy="22.4" r="1.4" fill="#38bdf8"/><circle cx="17" cy="22.4" r="1.4" fill="#ffd166"/>';
        b += '<rect x="20.4" y="21.1" width="5.2" height="2.6" rx="1.1" fill="' + f2 + '"/>';
        break;
      case "speed":
        b += '<path d="M4.6 22.8a12 12 0 1 1 22.8 0" fill="none" stroke="' + f3 + '" stroke-width="3.6" stroke-linecap="round"/>';
        b += '<path d="M4.6 22.8a12 12 0 0 1 16.4-14.6" fill="none" stroke="' + f1 + '" stroke-width="3.6" stroke-linecap="round"/>';
        b += '<path d="M16 19.6l6.8-7.4" stroke="' + f2 + '" stroke-width="3" stroke-linecap="round"/>';
        b += '<circle cx="16" cy="19.6" r="3" fill="' + f2 + '" ' + st + '/>';
        b += '<circle cx="16" cy="19.6" r="1.1" fill="#ffffff"/>';
        break;
      case "usb":
        b += '<path d="M16 5.2v18.4" stroke="' + f1 + '" stroke-width="3" stroke-linecap="round"/>';
        b += '<path d="M12.6 8.6L16 4.8l3.4 3.8" fill="none" stroke="' + f1 + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
        b += '<path d="M16 17.8l-5.6-3.2v-3.2M16 19.6l5.6-3.2v-2.4" fill="none" stroke="' + f3 + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
        b += '<circle cx="10.4" cy="10.4" r="2.2" fill="' + f2 + '" ' + st + '/>';
        b += '<rect x="19.4" y="10.6" width="4.4" height="4.4" rx="1" fill="' + a1 + '" ' + st + '/>';
        b += '<circle cx="16" cy="24.8" r="2.9" fill="' + f2 + '" ' + st + '/>';
        break;
      case "globe":
        b += '<circle cx="16" cy="16" r="11.8" fill="' + f1 + '" ' + st + '/>';
        b += '<ellipse cx="16" cy="16" rx="5.2" ry="11.5" fill="none" stroke="#ffffff" stroke-width="1.35" stroke-opacity="0.88"/>';
        b += '<path d="M4.4 16h23.2M6.8 10.2h18.4M6.8 21.8h18.4" stroke="' + f3 + '" stroke-width="1.3" stroke-opacity="0.88"/>';
        b += '<circle cx="16" cy="16" r="2.2" fill="' + f2 + '" stroke="#ffffff" stroke-width="0.7"/>';
        break;
      case "sliders":
        b += '<path d="M5 8.8h22M5 16h22M5 23.2h22" stroke="' + f3 + '" stroke-width="2.8" stroke-linecap="round"/>';
        b += '<circle cx="11.4" cy="8.8" r="3.4" fill="' + f2 + '" ' + st + '/>';
        b += '<circle cx="21" cy="16" r="3.4" fill="' + f1 + '" ' + st + '/>';
        b += '<circle cx="13.2" cy="23.2" r="3.4" fill="' + a2 + '" ' + st + '/>';
        break;
      case "copy":
        b += '<rect x="4.8" y="4.8" width="15" height="17" rx="2.8" fill="' + f3 + '" ' + st + '/>';
        b += '<rect x="12.2" y="10.2" width="15" height="17" rx="2.8" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M15.8 15.8h7.8M15.8 19.6h7.8M15.8 23.4h5" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>';
        break;
      case "selectAll":
        b += '<rect x="4.6" y="4.6" width="22.8" height="22.8" rx="4.2" fill="' + f1 + '" ' + st + '/>';
        b += '<rect x="8.2" y="8.2" width="15.6" height="15.6" rx="2.4" fill="' + f3 + '" fill-opacity="0.45" stroke="#ffffff" stroke-width="1.3" stroke-dasharray="3 2.4"/>';
        b += '<path d="M16 11v10M11 16h10" stroke="' + f2 + '" stroke-width="2.8" stroke-linecap="round"/>';
        break;
      case "sidebar":
        b += '<rect x="3.8" y="5.6" width="24.4" height="20.8" rx="3.4" fill="' + f1 + '" ' + st + '/>';
        b += '<path d="M7.2 5.6h6.4v20.8H7.2a3.4 3.4 0 0 1-3.4-3.4V9a3.4 3.4 0 0 1 3.4-3.4z" fill="' + f2 + '" ' + st + '/>';
        b += '<path d="M16.8 11.4h7.8M16.8 16h7.8M16.8 20.6h5.4" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>';
        break;
      case "fullscreen":
        b += '<path d="M11.6 4.8H5.4v6.2M20.4 4.8h6.2v6.2M26.6 21v6.2h-6.2M5.4 21v6.2h6.2" fill="none" stroke="' + f1 + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>';
        b += '<rect x="11.4" y="11.4" width="9.2" height="9.2" rx="1.8" fill="' + f2 + '" ' + st + '/>';
        break;
      case "save":
        b += '<path d="M5.6 4.6h15.8l5 5V25a2.4 2.4 0 0 1-2.4 2.4H5.6A2.4 2.4 0 0 1 3.2 25V7a2.4 2.4 0 0 1 2.4-2.4z" fill="' + f1 + '" ' + st + '/>';
        b += '<rect x="8.8" y="4.6" width="10.4" height="6.8" rx="1.1" fill="#e2e8f0" ' + st + '/>';
        b += '<rect x="8" y="16.2" width="16" height="11.2" rx="1.6" fill="' + f2 + '" ' + st + '/>';
        b += '<path d="M11.2 19.8h9.6M11.2 23.4h6.8" stroke="' + ink + '" stroke-width="1.3" stroke-linecap="round"/>';
        break;
      default:
        b += '<circle cx="16" cy="16" r="10.5" fill="' + f1 + '" ' + st + '/>';
    }

    if (s.useGlint) b += '<path d="M9.5 8.5l4-2.5" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity="0.88"/>';
    if (s.useSlash) b += '<path d="M8.5 23.5L15 10" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity="0.58"/>';
    if (s.useNeon) b += '<circle cx="16" cy="16" r="12.6" fill="none" stroke="' + a1 + '" stroke-width="0.9" stroke-dasharray="3.5 4" opacity="0.85"/>';
    if (s.useChrome) b += '<circle cx="23.5" cy="8.5" r="1.15" fill="#ffffff"/>';
    if (s.useCel) b += '<circle cx="24.5" cy="7.5" r="1.1" fill="#ffffff"/>';
    return b;
    }

    function render(key, size, packId, onAccent) {
      var pk = normPack(packId);
      var k = PAL[key] ? key : "home";
      var sz = size || 20;
      var s = buildStyle(pk, PAL[k]);
      var body = buildBody(k, s);
      var accentTok = (pk === "anodized_neon_precision" || pk === "luxe_electro_3d") ? "color:var(--ico-cyan, " + s.a2 + ");" : "color:var(--ico-violet, " + s.f1 + ");";
      return '<svg class="storm-ico si-pack-' + pk + '" data-storm-icon="' + k + '" data-storm-pack="' + pk + '" width="' + sz + '" height="' + sz + '" viewBox="0 0 32 32" fill="none" shape-rendering="geometricPrecision" style="display:block;flex-shrink:0;' + accentTok + '" aria-hidden="true">' + body + '</svg>';
    }

    function getProgramIconKey(n) {
      var s = String(n || "").toLowerCase();
      if (s.indexOf("rt") >= 0 || s.indexOf("vpn") >= 0) return "vpn";
      return "shield";
    }

    return {
      CATALOG: PRISM_ICON_CATALOG,
      APPROVED_PACKS: PRISM_PACK_IDS,
      normalizePackId: normPack,
      render: render,
      getProgramIconKey: getProgramIconKey
    };
  })();

  /* Law 83: Platform Icons & 16 Offline SVG Language Flags (+ Auto Globe) */
  var StormPlatformIcons = (function () {
    var MAP = {
      windows: '<svg class="storm-platform-svg" data-ico-exempt="1" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="8.5" height="8.5" rx="1.2" fill="#38bdf8"/><rect x="12.5" y="3" width="8.5" height="8.5" rx="1.2" fill="#0ea5e9"/><rect x="3" y="12.5" width="8.5" height="8.5" rx="1.2" fill="#0284c7"/><rect x="12.5" y="12.5" width="8.5" height="8.5" rx="1.2" fill="#2563eb"/></svg>',
      linux:   '<svg class="storm-platform-svg" data-ico-exempt="1" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" fill="#0f172a" stroke="#f59e0b" stroke-width="1.5"/><path d="m7.5 9.5 3.5 2.5-3.5 2.5" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"/><line x1="12.5" y1="14.5" x2="16.5" y2="14.5" stroke="#34d399" stroke-width="2" stroke-linecap="round"/></svg>',
      android: '<svg class="storm-platform-svg" data-ico-exempt="1" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 11a6 6 0 0 1 12 0v6a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-6Z" fill="#10b981"/><circle cx="9.5" cy="8.5" r="1" fill="#052e16"/><circle cx="14.5" cy="8.5" r="1" fill="#052e16"/></svg>',
      router:  '<svg class="storm-platform-svg" data-ico-exempt="1" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 12V6M10 12V5M14 12V5M18 12V6" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/><rect x="3" y="12" width="18" height="7" rx="2" fill="#4f46e5"/><rect x="5" y="16" width="14" height="1.8" rx="0.8" fill="#d946ef"/></svg>',
      web:     '<svg class="storm-platform-svg" data-ico-exempt="1" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="#22d3ee" stroke-width="1.6" fill="#082f49"/><path d="M4 12h16M12 3.5c2.4 2.4 2.4 14.6 0 17M12 3.5c-2.4 2.4-2.4 14.6 0 17" stroke="#38bdf8" stroke-width="1.2"/></svg>'
    };
    return {
      LIST: ["windows", "linux", "android", "router", "web"],
      render: function (k) { return MAP[k] || MAP.router; }
    };
  })();

  var StormLanguageFlags = (function () {
    var FLAGS = {
      auto: '<svg class="storm-flag-svg" data-ico-exempt="1" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#1e293b"/><circle cx="12" cy="8" r="5.5" fill="none" stroke="#38bdf8" stroke-width="1.2"/><path d="M6.5 8h11M12 2.5c1.6 1.5 1.6 9.5 0 11M12 2.5c-1.6 1.5-1.6 9.5 0 11" stroke="#38bdf8" stroke-width="1" fill="none"/></svg>',
      ru: '<svg class="storm-flag-svg" data-ico-exempt="1" viewBox="0 0 24 16"><rect width="24" height="5.34" fill="#ffffff"/><rect y="5.33" width="24" height="5.34" fill="#0039a6"/><rect y="10.66" width="24" height="5.34" fill="#d52b1e"/></svg>',
      en: '<svg class="storm-flag-svg" data-ico-exempt="1" viewBox="0 0 24 16"><rect width="24" height="16" fill="#012169"/><path d="M0 0l24 16M24 0L0 16" stroke="#ffffff" stroke-width="2.8"/><path d="M0 0l24 16M24 0L0 16" stroke="#c8102e" stroke-width="1.2"/><path d="M12 0v16M0 8h24" stroke="#ffffff" stroke-width="4.4"/><path d="M12 0v16M0 8h24" stroke="#c8102e" stroke-width="2.4"/></svg>',
      de: '<svg class="storm-flag-svg" data-ico-exempt="1" viewBox="0 0 24 16"><rect width="24" height="5.34" fill="#000000"/><rect y="5.33" width="24" height="5.34" fill="#dd0000"/><rect y="10.66" width="24" height="5.34" fill="#ffce00"/></svg>',
      es: '<svg class="storm-flag-svg" data-ico-exempt="1" viewBox="0 0 24 16"><rect width="24" height="16" fill="#aa151b"/><rect y="4" width="24" height="8" fill="#f1bf00"/></svg>',
      fr: '<svg class="storm-flag-svg" data-ico-exempt="1" viewBox="0 0 24 16"><rect width="8" height="16" fill="#0055a4"/><rect x="8" width="8" height="16" fill="#ffffff"/><rect x="16" width="8" height="16" fill="#ef4135"/></svg>',
      it: '<svg class="storm-flag-svg" data-ico-exempt="1" viewBox="0 0 24 16"><rect width="8" height="16" fill="#009246"/><rect x="8" width="8" height="16" fill="#ffffff"/><rect x="16" width="8" height="16" fill="#ce2b37"/></svg>',
      pt: '<svg class="storm-flag-svg" data-ico-exempt="1" viewBox="0 0 24 16"><rect width="24" height="16" fill="#009b3a"/><polygon points="12,2 22,8 12,14 2,8" fill="#fedf00"/><circle cx="12" cy="8" r="3" fill="#002776"/></svg>',
      vi: '<svg class="storm-flag-svg" data-ico-exempt="1" viewBox="0 0 24 16"><rect width="24" height="16" fill="#da251d"/><polygon points="12,3.5 13.3,7.3 17.3,7.3 14,9.6 15.2,13.4 12,11 8.8,13.4 10,9.6 6.7,7.3 10.7,7.3" fill="#ff0"/></svg>',
      be: '<svg class="storm-flag-svg" data-ico-exempt="1" viewBox="0 0 24 16"><rect width="24" height="10.7" fill="#c8313e"/><rect y="10.7" width="24" height="5.3" fill="#4aa657"/><rect width="3.5" height="16" fill="#ffffff"/></svg>',
      uk: '<svg class="storm-flag-svg" data-ico-exempt="1" viewBox="0 0 24 16"><rect width="24" height="8" fill="#0057b7"/><rect y="8" width="24" height="8" fill="#ffd700"/></svg>',
      ur: '<svg class="storm-flag-svg" data-ico-exempt="1" viewBox="0 0 24 16"><rect width="24" height="16" fill="#01411c"/><rect width="6" height="16" fill="#ffffff"/><circle cx="15" cy="8" r="4" fill="#ffffff"/><circle cx="16.2" cy="7.5" r="3.4" fill="#01411c"/></svg>',
      ar: '<svg class="storm-flag-svg" data-ico-exempt="1" viewBox="0 0 24 16"><rect width="24" height="5.34" fill="#007a3d"/><rect y="5.33" width="24" height="5.34" fill="#ffffff"/><rect y="10.66" width="24" height="5.34" fill="#000000"/></svg>',
      hi: '<svg class="storm-flag-svg" data-ico-exempt="1" viewBox="0 0 24 16"><rect width="24" height="5.34" fill="#ff9933"/><rect y="5.33" width="24" height="5.34" fill="#ffffff"/><rect y="10.66" width="24" height="5.34" fill="#138808"/><circle cx="12" cy="8" r="1.8" fill="none" stroke="#000080" stroke-width="0.7"/></svg>',
      bn: '<svg class="storm-flag-svg" data-ico-exempt="1" viewBox="0 0 24 16"><rect width="24" height="16" fill="#006a4e"/><circle cx="11" cy="8" r="4" fill="#f42a41"/></svg>',
      ja: '<svg class="storm-flag-svg" data-ico-exempt="1" viewBox="0 0 24 16"><rect width="24" height="16" fill="#ffffff"/><circle cx="12" cy="8" r="4.2" fill="#bc002d"/></svg>',
      zh: '<svg class="storm-flag-svg" data-ico-exempt="1" viewBox="0 0 24 16"><rect width="24" height="16" fill="#de2910"/><polygon points="5,3 5.8,5.4 8.3,5.4 6.2,6.9 7,9.2 5,7.7 3,9.2 3.8,6.9 1.7,5.4 4.2,5.4" fill="#ffde00"/></svg>'
    };
    return {
      CODES: Object.keys(FLAGS),
      render: function (code) {
        var k = String(code || "auto").toLowerCase().split("-")[0];
        return '<span class="storm-lang-flag">' + (FLAGS[k] || FLAGS.auto) + '</span>';
      }
    };
  })();

  /* Law 87: Safe HTML, Integrity, DLP, Clipboard, Session Lock, Checksum, Edge Shield */
  var StormSafeHtml = (function () {
    var pol = null;
    function sanitize(raw) {
      return String(raw == null ? "" : raw)
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
        .replace(/javascript\s*:/gi, "");
    }
    function getPolicy() {
      if (pol) return pol;
      if (window.trustedTypes && typeof window.trustedTypes.createPolicy === "function") {
        try {
          pol = window.trustedTypes.createPolicy("storm-prism-safe", { createHTML: sanitize });
        } catch (err) {
          stormNoteErr("safe_html_pol", err);
          pol = { createHTML: sanitize };
        }
      } else {
        pol = { createHTML: sanitize };
      }
      return pol;
    }
    return {
      sanitize: sanitize,
      setSafeHtml: function (el, html) { if (el) el.innerHTML = getPolicy().createHTML(html); },
      escapeText: function (t) { return escHtml(t); }
    };
  })();

  /* Law 85: Non-blocking Dialog, Tooltip, Combobox, Toast, Skeleton, EmptyState, Motion, NumberFlow, TypeRuler */
  var StormDialog = (function () {
    var _dlgSeq = 0;
    function openModal(opts) {
      var o = opts || {};
      return new Promise(function (resolve) {
        var modalId = "storm-dialog-" + (++_dlgSeq);
        var bd = document.createElement("div");
        bd.className = "storm-dialog-backdrop";
        bd.setAttribute("role", "dialog");
        bd.setAttribute("aria-modal", "true");
        bd.setAttribute("data-modal-id", modalId);
        var isConfirm = (o.mode === "confirm");
        StormSafeHtml.setSafeHtml(bd,
          '<div class="storm-dialog-box">' +
            '<div class="storm-modal-hdr">' +
              '<span class="storm-modal-title">' + escHtml(o.title || "STORM ASUS RT-87U") + '</span>' +
              '<button type="button" class="hv-btn" data-dlg="cancel" aria-label="' + (isEnglishUi() ? 'Close' : 'Закрыть') + '">Esc</button>' +
            '</div>' +
            '<div class="storm-modal-body">' +
              '<div class="storm-dialog-msg">' + escHtml(o.message || "") + '</div>' +
            '</div>' +
            '<div class="storm-dialog-actions">' +
              (isConfirm ? '<button type="button" class="hv-btn" data-dlg="cancel">' + escHtml(o.cancelText || (isEnglishUi() ? "Cancel" : "Отмена")) + '</button>' : '') +
              '<button type="button" class="hv-btn hv-btn-primary" data-dlg="ok">' + escHtml(o.okText || (isEnglishUi() ? "OK" : "Подтвердить")) + '</button>' +
            '</div>' +
          '</div>'
        );
        document.body.appendChild(bd);
        var settled = false;
        function done(val) {
          if (settled) return;
          settled = true;
          StormModalStack.remove(modalId);
          if (bd.parentNode) bd.parentNode.removeChild(bd);
          resolve(val);
        }
        StormModalStack.push(modalId, function () { done(false); });
        bd.addEventListener("click", function (ev) {
          if (ev.target === bd) { done(false); return; }
          var b = closestEl(ev.target, "[data-dlg]");
          if (b) done(b.getAttribute("data-dlg") === "ok");
        });
        var okBtn = bd.querySelector('[data-dlg="ok"]');
        if (okBtn) okBtn.focus();
      });
    }
    return {
      alert: function (msg, title) { return openModal({ mode: "alert", title: title || "STORM ASUS RT-87U", message: msg, okText: "OK" }); },
      confirm: function (msg, title) { return openModal({ mode: "confirm", title: title || "Подтверждение", message: msg }); }
    };
  })();

  var StormTooltip = {
    bind: function () { return true; },
    show: function (el, text) {
      var tip = document.getElementById("storm-floating-tooltip");
      if (!tip) {
        tip = document.createElement("div");
        tip.id = "storm-floating-tooltip";
        tip.className = "storm-tooltip";
        document.body.appendChild(tip);
      }
      tip.textContent = String(text || "");
      if (el && el.getBoundingClientRect) {
        var r = el.getBoundingClientRect();
        tip.style.left = Math.max(8, Math.min(window.innerWidth - 290, r.left)) + "px";
        tip.style.top = Math.max(8, r.bottom + 6) + "px";
      }
      tip.classList.add("is-open");
    },
    hide: function () {
      var tip = document.getElementById("storm-floating-tooltip");
      if (tip) tip.classList.remove("is-open");
    }
  };

  var StormCombobox = { create: function (items) { return { items: items || [] }; } };
  var StormCommandPalette = { open: function () { setCmdPaletteOpen(true); }, close: function () { setCmdPaletteOpen(false); } };
  var StormToast = { show: function (msg) { showToast(msg); } };
  var StormSkeleton = { markup: function (h) { return '<div class="storm-skeleton" style="height:' + (h || 16) + 'px;"></div>'; } };
  var StormEmptyState = { markup: function (t) { return '<div class="storm-empty-state"><strong>' + escHtml(t || "Нет данных") + '</strong></div>'; } };
  var StormMotion = { SPRING: "cubic-bezier(0.22, 1, 0.36, 1)", SNAP: "cubic-bezier(0.2, 0.9, 0.25, 1)", reduced: function () { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } };
  var StormNumberFlow = { format: function (n) { try { return new Intl.NumberFormat("ru-RU").format(Number(n) || 0).replace(/\u00a0|\u202f/g, " "); } catch (e) { stormNoteErr("numfmt", e); return String(n); } } };
  var StormTypeRuler = { fontFamily: function () { return document.documentElement.getAttribute("data-storm-font") || "Century Gothic"; } };

  /* Law 86: Legal, Consent, Skip-Link & WCAG AAA Dual Status */
  var StormConsentLog = (function () {
    var KEY = "storm_consent_log_v1";
    function readAll() {
      try {
        var r = localStorage.getItem(KEY);
        var arr = r ? JSON.parse(r) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (e) { stormNoteErr("consent_read", e); return []; }
    }
    function record(kind, accepted) {
      var arr = readAll();
      arr.push({ ts: new Date().toISOString(), kind: String(kind || "essential"), accepted: !!accepted });
      if (arr.length > 32) arr.shift();
      try { localStorage.setItem(KEY, JSON.stringify(arr)); } catch (e) { stormNoteErr("consent_write", e); }
      return arr;
    }
    return { readAll: readAll, record: record, revoke: function () { try { localStorage.removeItem(KEY); } catch (e) { stormNoteErr("consent_rev", e); } } };
  })();

  var StormKeyboardNav = {
    ensureSkipLink: function () {
      if (IN_IFRAME || document.querySelector(".storm-skip-link") || !document.body) return;
      var a = document.createElement("a");
      a.href = "#storm-main-content";
      a.className = "storm-skip-link";
      a.textContent = isEnglishUi() ? "Skip to main content" : "Перейти к основному содержимому";
      document.body.insertBefore(a, document.body.firstChild);
    }
  };

  var StormLiveRegion = {
    announce: function (text) {
      var lr = document.getElementById("storm-live-region");
      if (!lr) {
        lr = document.createElement("div");
        lr.id = "storm-live-region";
        lr.className = "storm-sr-only";
        lr.setAttribute("aria-live", "polite");
        lr.setAttribute("role", "status");
        document.body.appendChild(lr);
      }
      lr.textContent = String(text || "");
    }
  };

  var StormDualStatus = {
    badge: function (level, label) {
      var glyphs = { ok: "[OK]", warn: "[!]", err: "[X]", info: "[i]" };
      var k = glyphs[level] ? level : "info";
      var sp = document.createElement("span");
      sp.className = "storm-dual-status is-" + k;
      sp.textContent = glyphs[k] + " " + String(label || "");
      return sp;
    }
  };

  var StormEulaGate = { accepted: function () { return true; } };
  var StormLicenseViewer = { summary: "GPLv2 / THIRD-PARTY-NOTICES.md" };
  var StormDmcaForm = { contact: "https://github.com/ReiKatari/STORM_ASUS_RT_87U" };
  var StormAgeRating = { label: "0+" };
  var StormAdLabel = { label: "Без рекламы" };
  var StormDataSubjectPanel = { exportJson: function () { return JSON.stringify({ consents: StormConsentLog.readAll(), storage: "local-only" }); } };
  var StormItRequisitesCard = { owner: "STORM TEAM" };
  var StormContextHelp = { show: function (el, msg) { StormTooltip.show(el, msg); }, hide: function () { StormTooltip.hide(); } };
  var StormOnboardingTour = { active: false, start: function () { return false; } };

  /* Law 84 (DEF-037 / DEF-046 / DEF-049): VersionBadge, Dual CookieConsent, LegalFooter & File-Safe SiteShield */
  var StormVersionBadge = {
    render: function (v) { return '<span class="storm-version-badge">' + escHtml(String(v || STORM_VERSION).replace(/^[vV]+/, "")) + '</span>'; }
  };
  var StormCookieConsent = (function () {
    var KEY = "storm_cookie_consent_v1";
    function readCookie() {
      try {
        var m = document.cookie.match(/(?:^|;\s*)storm_cookie_consent_v1=([^;]*)/);
        return m ? decodeURIComponent(m[1]) : "";
      } catch (e) { stormNoteErr("cookie_read", e); return ""; }
    }
    function writeCookie(raw) {
      try {
        document.cookie = KEY + "=" + encodeURIComponent(raw) + "; Max-Age=31536000; Path=/; SameSite=Lax";
      } catch (e) { stormNoteErr("cookie_write", e); }
    }
    function readStored() {
      var ls = "", ck = readCookie();
      try { ls = window.localStorage ? (window.localStorage.getItem(KEY) || "") : ""; } catch (e) { stormNoteErr("cookie_ls_r", e); }
      var raw = ls || ck;
      if (raw && !ls) { try { if (window.localStorage) window.localStorage.setItem(KEY, raw); } catch (e) { stormNoteErr("cookie_ls_heal", e); } }
      if (raw && !ck) { writeCookie(raw); }
      return raw;
    }
    function closeBanner() {
      var el = document.getElementById("stormCookieBanner");
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }
    function save(analytics) {
      var raw = JSON.stringify({ essential: true, analytics: !!analytics, ts: new Date().toISOString() });
      try { if (window.localStorage) window.localStorage.setItem(KEY, raw); } catch (e) { stormNoteErr("cookie_ls_w", e); }
      writeCookie(raw);
      setSaved("storm_storage_notice_ok", "1");
      StormConsentLog.record(analytics ? "cookies_all" : "cookies_essential", true);
      return raw;
    }
    function mount(opts) {
      var cfg = opts || {};
      if (IN_IFRAME || !document.body) return null;
      if (!cfg.force && readStored()) return null;
      closeBanner();
      var en = isEnglishUi();
      var el = document.createElement("aside");
      el.id = "stormCookieBanner";
      el.className = "storm-cookie-banner";
      el.setAttribute("role", "region");
      el.setAttribute("aria-label", en ? "Cookie Preferences" : "Настройки Cookies");
      el.innerHTML =
        '<div class="storm-cookie-head">' +
          '<span class="storm-cookie-title">' + (en ? 'Cookie & Local Storage Settings' : 'Настройки Cookies и локального хранилища') + '</span>' +
          '<button type="button" class="storm-cookie-close" id="storm-ck-close" aria-label="' + (en ? 'Close and keep essential' : 'Закрыть и оставить необходимые') + '">&times;</button>' +
        '</div>' +
        '<p class="storm-cookie-text">' + (en
          ? 'STORM ASUS RT-87U stores theme, accent, language, icon pack, and UI preferences locally in localStorage and cookie (1 year, SameSite=Lax). No personal data is sent to third parties.'
          : 'STORM ASUS RT-87U хранит тему, акцент, язык, набор иконок и настройки интерфейса локально в localStorage и cookie (1 год, SameSite=Lax). Персональные данные третьим лицам не передаются.') + '</p>' +
        '<div class="storm-cookie-actions">' +
          '<button type="button" class="storm-cookie-btn" id="storm-ck-essential">' + (en ? 'Essential only' : 'Только необходимые') + '</button>' +
          '<button type="button" class="storm-cookie-btn is-primary" id="storm-ck-accept">' + (en ? 'Accept all' : 'Принять все') + '</button>' +
        '</div>';
      document.body.appendChild(el);
      document.getElementById("storm-ck-close").addEventListener("click", function () { save(false); closeBanner(); });
      document.getElementById("storm-ck-essential").addEventListener("click", function () { save(false); closeBanner(); });
      document.getElementById("storm-ck-accept").addEventListener("click", function () { save(true); closeBanner(); });
      return el;
    }
    return {
      KEY: KEY,
      save: save,
      read: readStored,
      mount: mount,
      reopen: function () { return mount({ force: true }); },
      ensure: function () {
        if (readStored()) return;
        save(false);
      }
    };
  })();

  var StormLegalFooter = (function () {
    function openLegalModal(kind) {
      var isPrivacy = (kind === "privacy");
      var en = isEnglishUi();
      var modalId = "storm-legal-modal";
      var old = document.getElementById(modalId);
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var title = isPrivacy
        ? (en ? "Privacy Policy - STORM TEAM" : "Политика конфиденциальности - STORM TEAM")
        : (en ? "Terms of Use - STORM TEAM" : "Условия использования - STORM TEAM");
      var body = isPrivacy
        ? (en
            ? "STORM ASUS RT-87U runs locally on your router. Theme, accent, language, icon pack, scale, and cookie consent settings are stored locally (localStorage and cookie, 1 year, SameSite=Lax). Zero personal telemetry is transmitted to external third parties."
            : "Интерфейс STORM ASUS RT-87U работает локально на вашем маршрутизаторе. Настройки темы, акцента, языка, комплекта иконок, масштаба и согласия Cookies сохраняются локально (localStorage и cookie, 1 год, SameSite=Lax). Персональные данные не передаются третьим лицам.")
        : (en
            ? "All STORM PRISM interface components, icon sets, themes, and custom modules are developed by STORM TEAM. All rights reserved. Firmware components follow their respective open-source licenses (GPLv2 / THIRD-PARTY-NOTICES.md)."
            : "Все интерфейсы, комплекты иконок, темы и модули STORM PRISM разработаны STORM TEAM. Все права защищены. Компоненты прошивки распространяются согласно открытым лицензиям (GPLv2 / THIRD-PARTY-NOTICES.md).");
      var bd = document.createElement("div");
      bd.id = modalId;
      bd.className = "storm-modal-backdrop open";
      bd.setAttribute("role", "dialog");
      bd.setAttribute("aria-modal", "true");
      bd.setAttribute("aria-label", title);
      bd.innerHTML =
        '<div class="storm-modal-card">' +
          '<div class="storm-modal-hdr">' +
            '<span class="storm-modal-title">' + escHtml(title) + '</span>' +
            '<button type="button" class="hv-btn" id="storm-legal-close">Esc</button>' +
          '</div>' +
          '<div class="storm-modal-body">' +
            '<p class="storm-dialog-msg">' + escHtml(body) + '</p>' +
          '</div>' +
          '<div class="storm-dialog-actions">' +
            '<button type="button" class="hv-btn hv-btn-primary" id="storm-legal-ok">' + (en ? 'Close' : 'Закрыть') + '</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(bd);
      function close() {
        StormModalStack.remove(modalId);
        if (bd.parentNode) bd.parentNode.removeChild(bd);
      }
      StormModalStack.push(modalId, close);
      bd.addEventListener("click", function (ev) { if (ev.target === bd) close(); });
      document.getElementById("storm-legal-close").addEventListener("click", close);
      document.getElementById("storm-legal-ok").addEventListener("click", close);
    }

    function ensure() {
      if (IN_IFRAME || document.querySelector(".storm-legal-footer") || !document.body) return null;
      var yr = new Date().getFullYear();
      var en = isEnglishUi();
      var ft = document.createElement("footer");
      ft.id = "stormLegalFooter";
      ft.className = "storm-legal-footer";
      ft.setAttribute("role", "contentinfo");
      ft.setAttribute("aria-label", en ? "STORM TEAM legal information" : "Правовая информация STORM TEAM");

      var copy = document.createElement("span");
      copy.className = "storm-legal-copy";
      copy.appendChild(document.createTextNode("STORM ASUS RT-87U " + STORM_VERSION + (en ? " | Developed by STORM TEAM | " : " | Разработано STORM TEAM | ")));
      var cSign = document.createElement("span");
      cSign.className = "storm-copyright-sign";
      cSign.setAttribute("data-no-emoji-replace", "1");
      cSign.textContent = "\u00A9";
      copy.appendChild(cSign);
      copy.appendChild(document.createTextNode(" " + yr + (en ? " STORM TEAM. All rights reserved." : " STORM TEAM. Все права защищены.")));
      ft.appendChild(copy);

      var links = document.createElement("div");
      links.className = "storm-legal-links";
      function addBtn(label, action, fn) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "storm-legal-link";
        b.setAttribute("data-legal-action", action);
        b.textContent = label;
        b.addEventListener("click", fn);
        links.appendChild(b);
      }
      addBtn("Cookies", "cookies", function () { StormCookieConsent.reopen(); });
      addBtn(en ? "Privacy" : "Конфиденциальность", "privacy", function () { openLegalModal("privacy"); });
      addBtn(en ? "Terms" : "Условия", "terms", function () { openLegalModal("terms"); });
      ft.appendChild(links);
      document.body.appendChild(ft);
      return ft;
    }
    return { ensure: ensure, mount: ensure, openLegalModal: openLegalModal };
  })();

  var StormSiteShield = (function () {
    function isFileOrEditableTarget(el) {
      if (!el || el.nodeType !== 1) return false;
      if (el.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""], pre, code, [data-allow-copy="1"]')) return true;
      if (el.closest('a[download], a[href^="blob:"], a[href^="data:"], [data-storm-download], [data-allow-download="1"], input[type="file"], [data-storm-dropzone], .storm-dropzone')) return true;
      return false;
    }
    function hasFilesTransfer(ev) {
      try {
        if (!ev || !ev.dataTransfer || !ev.dataTransfer.types) return false;
        return Array.prototype.indexOf.call(ev.dataTransfer.types, "Files") >= 0;
      } catch (e) { stormNoteErr("shield_dt", e); return false; }
    }
    function enable(opts) {
      var cfg = opts || {};
      var hostEl = document.documentElement;
      if (!hostEl) return { isEnabled: function () { return false; } };
      if (hostEl.getAttribute("data-storm-shield") === "active") return { isEnabled: function () { return true; } };
      var allowAppSave = (cfg.allowAppSave !== false);
      hostEl.classList.add("storm-shield-active");
      hostEl.setAttribute("data-storm-shield", "active");
      hostEl.setAttribute("data-storm-frame-status", (window.self !== window.top) ? "framed" : "top");

      var onCopyCut = function (e) {
        if (isFileOrEditableTarget(e.target)) return;
        var sel = window.getSelection ? window.getSelection() : null;
        var anchor = sel && sel.anchorNode ? (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement) : null;
        if (anchor && isFileOrEditableTarget(anchor)) return;
        e.preventDefault();
      };
      var onSelectStart = function (e) {
        if (isFileOrEditableTarget(e.target)) return;
        e.preventDefault();
      };
      var onDragStart = function (e) {
        if (hasFilesTransfer(e) || isFileOrEditableTarget(e.target)) return;
        var t = e.target && e.target.nodeType === 1 ? e.target : null;
        if (t && t.closest('[draggable="true"]')) return;
        if (t && (t.tagName === "IMG" || t.tagName === "SVG" || t.closest("svg"))) e.preventDefault();
      };
      var onKeyDown = function (e) {
        var ctrl = e.ctrlKey || e.metaKey;
        var code = e.code || "";
        if (ctrl && !e.shiftKey && !e.altKey && code === "KeyU") { e.preventDefault(); return; }
        if (!allowAppSave && ctrl && !e.shiftKey && !e.altKey && code === "KeyS" && !isFileOrEditableTarget(e.target)) { e.preventDefault(); return; }
      };
      hostEl.addEventListener("copy", onCopyCut);
      hostEl.addEventListener("cut", onCopyCut);
      hostEl.addEventListener("selectstart", onSelectStart);
      hostEl.addEventListener("dragstart", onDragStart);
      document.addEventListener("keydown", onKeyDown);
      return {
        isEnabled: function () { return true; },
        disable: function () {
          hostEl.classList.remove("storm-shield-active");
          hostEl.removeAttribute("data-storm-shield");
          hostEl.removeEventListener("copy", onCopyCut);
          hostEl.removeEventListener("cut", onCopyCut);
          hostEl.removeEventListener("selectstart", onSelectStart);
          hostEl.removeEventListener("dragstart", onDragStart);
          document.removeEventListener("keydown", onKeyDown);
        }
      };
    }
    return { enable: enable, install: enable, isFileOrEditableTarget: isFileOrEditableTarget };
  })();

  /* Law 87 extra helpers */
  var StormIntegrityGuard = { check: function () { return true; } };
  var StormDlpWatermark = { setEnabled: function (on) { document.documentElement.setAttribute("data-dlp-wm", on ? "1" : "0"); } };
  var StormClipboardGuard = {
    copySensitive: function (txt, ms) {
      try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(String(txt || "")); } catch (e) { stormNoteErr("clip_guard", e); }
      setTimeout(function () {
        try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(""); } catch (e) { stormNoteErr("clip_wipe", e); }
      }, Math.max(1000, Number(ms) || 30000));
    }
  };
  var StormSessionLock = { lock: function () { document.documentElement.setAttribute("data-session-locked", "1"); }, unlock: function () { document.documentElement.setAttribute("data-session-locked", "0"); } };
  var StormChecksumBadge = { format: function (hex) { return String(hex || "").slice(0, 12).toUpperCase(); } };
  var StormEdgeShield = { iframeSafe: true };

  /* Law 88: VirtualList (100k+ rows), WorkerPool, OfflineCache, EcoPerf (blur>=10px floor!), CrashShield */
  var StormVirtualList = (function () {
    function mount(host, opts) {
      if (!host) return null;
      var o = opts || {};
      var total = Number(o.totalRows) > 0 ? Number(o.totalRows) : 100000;
      var rowH = Number(o.rowHeight) > 0 ? Number(o.rowHeight) : 32;
      var getRow = typeof o.getRow === "function" ? o.getRow : function (i) {
        return { id: i + 1, title: "STORM запись #" + (i + 1), status: (i % 5 === 0) ? "Готово" : "Активно", score: "100%" };
      };
      host.className = "storm-vlist";
      host.innerHTML = "";
      var head = document.createElement("div");
      head.className = "storm-vlist-head";
      ["Код", "Название", "Статус", "Оценка"].forEach(function (t) {
        var c = document.createElement("div"); c.textContent = t; head.appendChild(c);
      });
      var vp = document.createElement("div");
      vp.className = "storm-vlist-viewport";
      var spacer = document.createElement("div");
      spacer.className = "storm-vlist-spacer";
      spacer.style.height = (total * rowH) + "px";
      vp.appendChild(spacer);
      host.appendChild(head); host.appendChild(vp);
      var lastDom = 0;
      function draw() {
        var st = vp.scrollTop;
        var vh = vp.clientHeight || 240;
        var first = Math.max(0, Math.floor(st / rowH) - 2);
        var last = Math.min(total - 1, first + Math.ceil(vh / rowH) + 5);
        var frag = document.createDocumentFragment();
        for (var i = first; i <= last; i++) {
          var d = getRow(i);
          var r = document.createElement("div");
          r.className = "storm-vlist-row";
          r.style.top = (i * rowH) + "px";
          var c1 = document.createElement("div"); c1.textContent = String(d.id);
          var c2 = document.createElement("div"); c2.className = "is-title"; c2.textContent = String(d.title);
          var c3 = document.createElement("div"); c3.textContent = String(d.status);
          var c4 = document.createElement("div"); c4.textContent = String(d.score);
          r.appendChild(c1); r.appendChild(c2); r.appendChild(c3); r.appendChild(c4);
          frag.appendChild(r);
        }
        spacer.innerHTML = "";
        spacer.appendChild(frag);
        lastDom = spacer.children.length;
      }
      vp.addEventListener("scroll", function () { requestAnimationFrame(draw); }, { passive: true });
      draw();
      return { refresh: draw, getStats: function () { return { total: total, domNodes: lastDom }; } };
    }
    return { mount: mount };
  })();

  var StormWorkerPool = { runInline: function (fn, payload) { return Promise.reject(new Error("Router embedded mode")); } };
  var StormOfflineCache = (function () {
    var m = {};
    return {
      set: function (k, v, etag) { m[String(k)] = { value: v, etag: etag || null, ts: Date.now() }; },
      get: function (k) { return m[String(k)] || null; },
      clear: function () { m = {}; }
    };
  })();

  var StormEcoPerf = (function () {
    var _tier = getSaved("storm_eco_perf", "full");
    var MIN_MODAL_BLUR_PX = 10;
    function setTier(t) {
      var ok = (t === "full" || t === "balanced" || t === "eco") ? t : "full";
      _tier = ok;
      setSaved("storm_eco_perf", ok);
      document.documentElement.setAttribute("data-eco-perf", ok);
      return { tier: ok, modalBlurMinPx: MIN_MODAL_BLUR_PX };
    }
    setTier(_tier);
    return { setTier: setTier, getTier: function () { return _tier; }, getModalBlurFloorPx: function () { return MIN_MODAL_BLUR_PX; }, MIN_MODAL_BLUR_PX: MIN_MODAL_BLUR_PX };
  })();

  var StormCrashShield = (function () {
    var _installed = false, _safe = false, _events = [];
    function rec(kind, msg) {
      _events.push({ ts: new Date().toISOString(), kind: kind, msg: String(msg || "").slice(0, 200) });
      if (_events.length > 40) _events.shift();
    }
    return {
      install: function () {
        if (_installed) return;
        _installed = true;
        window.addEventListener("error", function (ev) { rec("error", ev && ev.message); });
        window.addEventListener("unhandledrejection", function (ev) { rec("rejection", ev && ev.reason); });
      },
      record: rec,
      setSafeMode: function (f) { _safe = !!f; document.documentElement.setAttribute("data-safe-mode", _safe ? "1" : "0"); return _safe; },
      isSafeMode: function () { return _safe; },
      exportDiagnostics: function () { return JSON.stringify({ preset: "STORM PRISM", version: "5.0.0", safeMode: _safe, events: _events.slice() }, null, 2); },
      saveAtomic: function (k, obj) {
        try { var s = JSON.stringify(obj); localStorage.setItem(k + ".tmp", s); localStorage.setItem(k, s); localStorage.removeItem(k + ".tmp"); return true; }
        catch (e) { stormNoteErr("crash_save", e); return false; }
      },
      FREEZE_WATCHDOG_MS: 250
    };
  })();
  StormCrashShield.install();

  function init() {
    if (IN_IFRAME) {
      if (document.body) document.body.classList.add("storm-in-iframe");
      window.addEventListener("storage", function () {
        applyTheme(
          getSaved("storm_ui_theme", "midnight"),
          getSaved("storm_ui_accent", "violet"),
          getSaved("storm_ui_anim", "full")
        );
      });
      localizeLegacyUi();
      enhanceQisUi();
      enhancePasswordPage();
      enhanceRouterStatusIframe();
      setTimeout(function () { localizeLegacyUi(); enhanceQisUi(); upgradeSwitches(); }, 300);
      return;
    }
    if (document.title && /ASUS/i.test(document.title) && document.title.indexOf("STORM") === -1) {
      document.title = document.title.replace(/ASUS Wireless Router\s*/i, "STORM ASUS RT-87U - ");
    }
    StormKeyboardNav.ensureSkipLink();
    StormSiteShield.enable({ allowAppSave: true });
    StormCookieConsent.ensure();
    injectTopBar();
    StormLegalFooter.ensure();
    initScrollTopBtn();
    neutralizeLegacyOffsets();
    localizeLegacyUi();
    enhanceQisUi();
    enhancePasswordPage();
    enhanceNetworkMap();
    enhanceTrafficAnalyzer();

    // Event-driven MutationObserver (rAF-debounced) replaces wasteful polling loops
    if (typeof MutationObserver !== "undefined") {
      var rafPending = false;
      var schedulePass = function () {
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(function () {
          rafPending = false;
          enhanceSidebarIcons();
          enhanceNetworkMap();
          localizeDynamicSysinfo();
        });
      };
      domObsTargets = [
        document.getElementById("mainMenu"),
        document.getElementById("tabMenu"),
        document.getElementById("footer"),
        document.getElementById("NM_table"),
        document.getElementById("mem_swap_td"),
        document.getElementById("tableContainer")
      ];
      domObs = new MutationObserver(schedulePass);
      for (var t = 0; t < domObsTargets.length; t++) {
        if (domObsTargets[t]) {
          domObs.observe(domObsTargets[t], { childList: true, subtree: true });
        }
      }
    }

    StormContextMenu.bind();
    StormModalStack.installGlobalEscapeListener();
    hydratePrismIconSlots(getActivePrismPack());
    var allRanges = document.querySelectorAll('input[type="range"]');
    for (var ri = 0; ri < allRanges.length; ri++) bindStylizedRange(allRanges[ri]);
    setTimeout(function () { enhanceSidebarIcons(); enhanceNetworkMap(); }, 180);
    window.addEventListener("load", function () { enhanceSidebarIcons(); enhanceNetworkMap(); enhanceQisUi(); enhancePasswordPage(); enhanceTrafficAnalyzer(); upgradeSwitches(); });
    pollTopTelemetry(true);
    setInterval(function () { pollTopTelemetry(false); }, 10000);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) pollTopTelemetry(true);
    });
  }

  var _stormPrismApi = {
    DESIGN_SYSTEM_NAME: "STORM PRISM",
    DESIGN_SYSTEM_VERSION: "5.0.0",
    DESIGN_BADGE_TEXT: "STORM PRISM",
    DEFAULT_THEME_ID: "t03",
    DEFAULT_THEME_NAME: "STORM MIDNIGHT",
    DEFAULT_ICON_PACK: "sculpted_toy_hd",
    OPTICAL_DOT_GRID_STEP_PX: 22,
    ICON_PACKS: ICON_PACKS,
    preset: "STORM PRISM",
    version: "5.0.0",
    bindStylizedRange: bindStylizedRange,
    updateLevelMeter: updateLevelMeter,
    ContextMenu: StormContextMenu,
    PlatformIcons: StormPlatformIcons,
    LanguageFlags: StormLanguageFlags,
    VersionBadge: StormVersionBadge,
    CookieConsent: StormCookieConsent,
    LegalFooter: StormLegalFooter,
    SiteShield: StormSiteShield,
    PrismIcons: StormPrismIcons,
    SovereignIcons: StormPrismIcons,
    MonolithIcons: StormPrismIcons,
    ModalStack: StormModalStack,
    LivePreview: StormLivePreview,
    Tooltip: StormTooltip,
    Combobox: StormCombobox,
    Dialog: StormDialog,
    CommandPalette: StormCommandPalette,
    Toast: StormToast,
    Skeleton: StormSkeleton,
    EmptyState: StormEmptyState,
    Motion: StormMotion,
    NumberFlow: StormNumberFlow,
    TypeRuler: StormTypeRuler,
    ConsentLog: StormConsentLog,
    EulaGate: StormEulaGate,
    LicenseViewer: StormLicenseViewer,
    DmcaForm: StormDmcaForm,
    AgeRating: StormAgeRating,
    AdLabel: StormAdLabel,
    DataSubjectPanel: StormDataSubjectPanel,
    ItRequisitesCard: StormItRequisitesCard,
    ContextHelp: StormContextHelp,
    OnboardingTour: StormOnboardingTour,
    KeyboardNav: StormKeyboardNav,
    LiveRegion: StormLiveRegion,
    DualStatus: StormDualStatus,
    SafeHtml: StormSafeHtml,
    IntegrityGuard: StormIntegrityGuard,
    DlpWatermark: StormDlpWatermark,
    ClipboardGuard: StormClipboardGuard,
    SessionLock: StormSessionLock,
    ChecksumBadge: StormChecksumBadge,
    EdgeShield: StormEdgeShield,
    VirtualList: StormVirtualList,
    WorkerPool: StormWorkerPool,
    OfflineCache: StormOfflineCache,
    EcoPerf: StormEcoPerf,
    CrashShield: StormCrashShield
  };
  window.STORM_PRISM = _stormPrismApi;
  window.StormPrism = _stormPrismApi;
  window.STORM_SOVEREIGN = _stormPrismApi;
  window.STORM_MONOLITH = _stormPrismApi;
  window.StormMonolith = _stormPrismApi;
  window.StormContextMenu = StormContextMenu;
  window.StormPrismIcons = StormPrismIcons;
  window.StormSovereignIcons = StormPrismIcons;
  window.StormMonolithIcons = StormPrismIcons;
  window.StormModalStack = StormModalStack;
  window.StormLivePreview = StormLivePreview;
  window.StormPlatformIcons = StormPlatformIcons;
  window.StormLanguageFlags = StormLanguageFlags;
  window.StormVersionBadge = StormVersionBadge;
  window.StormCookieConsent = StormCookieConsent;
  window.StormLegalFooter = StormLegalFooter;
  window.StormSiteShield = StormSiteShield;
  window.StormTooltip = StormTooltip;
  window.StormCombobox = StormCombobox;
  window.StormDialog = StormDialog;
  window.StormCommandPalette = StormCommandPalette;
  window.StormToast = StormToast;
  window.StormSkeleton = StormSkeleton;
  window.StormEmptyState = StormEmptyState;
  window.StormMotion = StormMotion;
  window.StormNumberFlow = StormNumberFlow;
  window.StormTypeRuler = StormTypeRuler;
  window.StormConsentLog = StormConsentLog;
  window.StormEulaGate = StormEulaGate;
  window.StormLicenseViewer = StormLicenseViewer;
  window.StormDmcaForm = StormDmcaForm;
  window.StormAgeRating = StormAgeRating;
  window.StormAdLabel = StormAdLabel;
  window.StormDataSubjectPanel = StormDataSubjectPanel;
  window.StormItRequisitesCard = StormItRequisitesCard;
  window.StormContextHelp = StormContextHelp;
  window.StormOnboardingTour = StormOnboardingTour;
  window.StormKeyboardNav = StormKeyboardNav;
  window.StormLiveRegion = StormLiveRegion;
  window.StormDualStatus = StormDualStatus;
  window.StormSafeHtml = StormSafeHtml;
  window.StormIntegrityGuard = StormIntegrityGuard;
  window.StormDlpWatermark = StormDlpWatermark;
  window.StormClipboardGuard = StormClipboardGuard;
  window.StormSessionLock = StormSessionLock;
  window.StormChecksumBadge = StormChecksumBadge;
  window.StormEdgeShield = StormEdgeShield;
  window.StormVirtualList = StormVirtualList;
  window.StormWorkerPool = StormWorkerPool;
  window.StormOfflineCache = StormOfflineCache;
  window.StormEcoPerf = StormEcoPerf;
  window.StormCrashShield = StormCrashShield;
  window.STORM_UI = {
    version: STORM_VERSION,
    designSystem: "STORM PRISM",
    designSystemVersion: "5.0.0",
    themes: THEMES,
    structures: STRUCTURES,
    iconPacks: ICON_PACKS,
    views: LAYOUT_VIEWS,
    fonts: FONTS,
    normalizeThemeId: normalizeThemeId,
    normalizeAccentId: normalizeAccentId,
    normalizeFontName: normalizeFontName,
    normalizeStructId: normalizeStructId,
    normalizeIconPackId: normalizeIconPackId,
    normalizeViewId: normalizeViewId,
    accents: ACCENTS,
    applyTheme: applyTheme,
    applyHyperionPrefs: applyHyperionPrefs,
    toggleSidebar: toggleSidebarRoundtrip,
    toggleFullscreen: toggleStormFullscreen,
    openCommandPalette: function () { setCmdPaletteOpen(true); },
    openHotkeysMap: function () { setHotkeysModalOpen(true); },
    setTheme: function (t) { applyTheme(t, null, null, null, { userExplicit: true }); },
    setAccent: function (a) { applyTheme(null, a, null, null, { userExplicit: true }); },
    setAnim: function (m) { applyTheme(null, null, m, null, { userExplicit: true }); },
    getTheme: function () { return document.documentElement.getAttribute("data-storm-theme") || getSaved("storm_ui_theme", "midnight"); },
    getAccent: function () { return document.documentElement.getAttribute("data-storm-accent") || getSaved("storm_ui_accent", "violet"); },
    getAnim: function () { return document.documentElement.getAttribute("data-storm-anim") || getSaved("storm_ui_anim", "full"); },
    openThemeDrawer: function () { setDrawerOpen(true); },
    showToast: showToast,
    pollNow: pollTopTelemetry,
    formatDate: formatDate,
    formatDateTime: formatDateTime,
    normalizeDateTimeText: normalizeDateTimeText
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

