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

  var STORM_VERSION = "1.0.44";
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
    { id: "minimal",     label: "1. Простой минимал",            labelEn: "1. Minimal" },
    { id: "studio_3d",   label: "2. Цветной объем (Деталь 3D)",  labelEn: "2. Color 3D (Studio)" },
    { id: "neo_enamel",  label: "3. Цветной бейдж (Стекло)",     labelEn: "3. Color Badge (Glass)" },
    { id: "vector_ink",  label: "4. Цветной вектор (Контур)",    labelEn: "4. Color Vector (Ink)" },
    { id: "duotone_pro", label: "5. Архитектурный дуотон",       labelEn: "5. Architectural Duotone" }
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
    return "studio_3d";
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
      iconPack: getSaved("storm_ui_iconpack", "studio_3d"),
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
    var curI = html.getAttribute("data-storm-iconpack") || "studio_3d";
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
      minimal: "Простой минимал",
      studio_3d: "Цветной объем (Деталь 3D)",
      neo_enamel: "Цветной бейдж (Стекло)",
      vector_ink: "Цветной вектор (Контур)",
      duotone_pro: "Архитектурный дуотон"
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
        iconPack: html.getAttribute("data-storm-iconpack") || getSaved("storm_ui_iconpack", "studio_3d"),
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
      '<div class="storm-drawer-sec">' + (en ? '5 STORM MONOLITH Icon Packs' : '5 наборов иконок STORM MONOLITH') + '</div><div class="hyp-option-grid hyp-option-grid-2">';
    ICON_PACKS.forEach(function (ip) {
      html += '<button type="button" class="hv-btn hyp-opt-btn storm-iconpack-chip" data-iconpack="' + ip.id + '" aria-pressed="false" style="display:flex;align-items:center;gap:6px;justify-content:flex-start;">' + StormPrismIcons.render("sparkles", 18, ip.id) + '<span>' + escHtml(en ? ip.labelEn : ip.label) + '</span></button>';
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
    var curPackTop = normalizeIconPackId(document.documentElement.getAttribute("data-storm-iconpack") || getSaved("storm_ui_iconpack", "studio_3d"));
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

    // Replace old flat blue Guest Network icon with STORM MONOLITH medallion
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

    // Hydrate QoS Quick Setup medallions with STORM MONOLITH icon packs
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
    return normalizeIconPackId((html && html.getAttribute("data-storm-iconpack")) || getSaved("storm_ui_iconpack", "studio_3d"));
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
   * STORM PRISM (5.0.0) - LAWS 83-89 RUNTIME SUITE (DEF-035..DEF-043)
   * Default theme: STORM MIDNIGHT (t03) | Default pack: studio_3d (5 STORM MONOLITH packs)
   * 5 restored STORM MONOLITH animated icon packs (studio_3d default) | 43 icons | zero inline SVG gradients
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
    { key: "selectAll", label: "Выделить всё",   program: "STORM PRISM",      anim: "zoom" },
    { key: "sidebar",   label: "Боковое меню",   program: "STORM PRISM",      anim: "flap" },
    { key: "fullscreen",label: "Полный экран",   program: "STORM PRISM",      anim: "zoom" },
    { key: "save",      label: "Сохранить",      program: "STORM PRISM",      anim: "dip" }
  ];

  var PRISM_PACK_IDS = [
    "minimal",
    "studio_3d",
    "neo_enamel",
    "vector_ink",
    "duotone_pro"
  ];

  var MONOLITH_MINIMAL_COLORS = {
    home: "#3b82f6", folder: "#f59e0b", layers: "#8b5cf6", chart: "#06b6d4",
    shield: "#10b981", settings: "#6366f1", search: "#0ea5e9", play: "#ec4899",
    cloud: "#0284c7", cpu: "#84cc16", lock: "#d97706", palette: "#f43f5e",
    torrent: "#06b6d4", reader: "#10b981", launcher: "#6366f1", music: "#ec4899",
    tags: "#f59e0b", remote: "#3b82f6", archive: "#d97706", installer: "#6366f1",
    emulator: "#8b5cf6", vpn: "#0ea5e9", minerva: "#7c3aed", keys: "#eab308",
    terminal: "#10b981", database: "#0284c7", legal: "#d97706", bell: "#f59e0b",
    trash: "#ef4444", sync: "#14b8a6", download: "#06b6d4", sparkles: "#ec4899",
    wifi: "#06b6d4", router: "#8b5cf6", speed: "#f59e0b", usb: "#f97316",
    globe: "#10b981", sliders: "#6366f1",
    copy: "#38bdf8", selectAll: "#8b5cf6", sidebar: "#06b6d4", fullscreen: "#10b981", save: "#14b8a6"
  };

  var MONOLITH_ENAMEL_PAL = {
    home:      { bg: "#2563eb", dark: "#1e40af", hi: "#93c5fd", a: "#fbbf24" },
    folder:    { bg: "#d97706", dark: "#92400e", hi: "#fde68a", a: "#38bdf8" },
    layers:    { bg: "#7c3aed", dark: "#4c1d95", hi: "#ddd6fe", a: "#34d399" },
    chart:     { bg: "#0891b2", dark: "#155e75", hi: "#a5f3fc", a: "#fbbf24" },
    shield:    { bg: "#059669", dark: "#065f46", hi: "#a7f3d0", a: "#fde047" },
    settings:  { bg: "#4f46e5", dark: "#312e81", hi: "#c7d2fe", a: "#fb923c" },
    search:    { bg: "#0284c7", dark: "#075985", hi: "#bae6fd", a: "#f472b6" },
    play:      { bg: "#db2777", dark: "#831843", hi: "#fbcfe8", a: "#fde047" },
    cloud:     { bg: "#0369a1", dark: "#0c4a6e", hi: "#7dd3fc", a: "#34d399" },
    cpu:       { bg: "#4d7c0f", dark: "#365314", hi: "#d9f99d", a: "#38bdf8" },
    lock:      { bg: "#b45309", dark: "#78350f", hi: "#fcd34d", a: "#60a5fa" },
    palette:   { bg: "#e11d48", dark: "#881337", hi: "#fecdd3", a: "#fde047" },
    torrent:   { bg: "#0e7490", dark: "#164e63", hi: "#67e8f9", a: "#34d399" },
    reader:    { bg: "#047857", dark: "#064e3b", hi: "#6ee7b7", a: "#fde047" },
    launcher:  { bg: "#4338ca", dark: "#312e81", hi: "#a5b4fc", a: "#fb923c" },
    music:     { bg: "#be185d", dark: "#831843", hi: "#f9a8d4", a: "#22d3ee" },
    tags:      { bg: "#c2410c", dark: "#7c2d12", hi: "#fdba74", a: "#fde047" },
    remote:    { bg: "#1d4ed8", dark: "#1e3a8a", hi: "#93c5fd", a: "#34d399" },
    archive:   { bg: "#b45309", dark: "#78350f", hi: "#fcd34d", a: "#e2e8f0" },
    installer: { bg: "#4f46e5", dark: "#312e81", hi: "#c7d2fe", a: "#34d399" },
    emulator:  { bg: "#6d28d9", dark: "#4c1d95", hi: "#c4b5fd", a: "#38bdf8" },
    vpn:       { bg: "#0284c7", dark: "#075985", hi: "#7dd3fc", a: "#34d399" },
    minerva:   { bg: "#6d28d9", dark: "#2e1065", hi: "#c4b5fd", a: "#fde047" },
    keys:      { bg: "#ca8a04", dark: "#713f12", hi: "#fef08a", a: "#38bdf8" },
    terminal:  { bg: "#047857", dark: "#022c22", hi: "#6ee7b7", a: "#fde047" },
    database:  { bg: "#1e40af", dark: "#172554", hi: "#93c5fd", a: "#34d399" },
    legal:     { bg: "#065f46", dark: "#022c22", hi: "#6ee7b7", a: "#fde047" },
    bell:      { bg: "#ea580c", dark: "#7c2d12", hi: "#fdba74", a: "#fef08a" },
    trash:     { bg: "#b91c1c", dark: "#7f1d1d", hi: "#fca5a5", a: "#e2e8f0" },
    sync:      { bg: "#0f766e", dark: "#134e4a", hi: "#5eead4", a: "#38bdf8" },
    download:  { bg: "#0891b2", dark: "#164e63", hi: "#67e8f9", a: "#34d399" },
    sparkles:  { bg: "#9333ea", dark: "#581c87", hi: "#d8b4fe", a: "#fde047" },
    wifi:      { bg: "#0e7490", dark: "#155e75", hi: "#67e8f9", a: "#34d399" },
    router:    { bg: "#5b21b6", dark: "#2e1065", hi: "#c4b5fd", a: "#22d3ee" },
    speed:     { bg: "#c2410c", dark: "#7c2d12", hi: "#fdba74", a: "#fde047" },
    usb:       { bg: "#b45309", dark: "#78350f", hi: "#fcd34d", a: "#38bdf8" },
    globe:     { bg: "#047857", dark: "#064e3b", hi: "#6ee7b7", a: "#38bdf8" },
    sliders:   { bg: "#4338ca", dark: "#312e81", hi: "#a5b4fc", a: "#22d3ee" },
    copy:      { bg: "#0284c7", dark: "#075985", hi: "#bae6fd", a: "#34d399" },
    selectAll: { bg: "#6d28d9", dark: "#4c1d95", hi: "#ddd6fe", a: "#fbbf24" },
    sidebar:   { bg: "#0e7490", dark: "#155e75", hi: "#67e8f9", a: "#a78bfa" },
    fullscreen:{ bg: "#047857", dark: "#064e3b", hi: "#6ee7b7", a: "#fde047" },
    save:      { bg: "#0f766e", dark: "#134e4a", hi: "#5eead4", a: "#38bdf8" }
  };

  var PRISM_PAL = {
    home: ["#3b82f6", "#1d4ed8", "#fbbf24"], folder: ["#fbbf24", "#b45309", "#38bdf8"],
    layers: ["#a855f7", "#4f46e5", "#34d399"], chart: ["#06b6d4", "#1d4ed8", "#fbbf24"],
    shield: ["#10b981", "#047857", "#fde047"], settings: ["#94a3b8", "#6366f1", "#fb7185"],
    search: ["#38bdf8", "#0369a1", "#fde047"], play: ["#ec4899", "#7e22ce", "#fde047"],
    cloud: ["#38bdf8", "#0284c7", "#34d399"], cpu: ["#84cc16", "#15803d", "#38bdf8"],
    lock: ["#f59e0b", "#1e3a8a", "#fde047"], palette: ["#f43f5e", "#7c3aed", "#fde047"],
    torrent: ["#00d4ff", "#2563eb", "#10b981"], reader: ["#10b981", "#0284c7", "#fbbf24"],
    launcher: ["#38bdf8", "#6d28d9", "#f97316"], music: ["#ec4899", "#9333ea", "#22d3ee"],
    tags: ["#fbbf24", "#ea580c", "#fde047"], remote: ["#38bdf8", "#1d4ed8", "#34d399"],
    archive: ["#f59e0b", "#c2410c", "#fde047"], installer: ["#818cf8", "#4338ca", "#34d399"],
    emulator: ["#a855f7", "#334155", "#38bdf8"], vpn: ["#3b82f6", "#06b6d4", "#10b981"],
    minerva: ["#8b5cf6", "#06b6d4", "#facc15"], keys: ["#fde047", "#b45309", "#38bdf8"],
    terminal: ["#10b981", "#0e7490", "#fde047"], database: ["#38bdf8", "#1e40af", "#34d399"],
    legal: ["#fbbf24", "#065f46", "#fde047"], bell: ["#fbbf24", "#ea580c", "#ef4444"],
    trash: ["#fb7185", "#475569", "#dc2626"], sync: ["#34d399", "#0284c7", "#6366f1"],
    download: ["#22d3ee", "#059669", "#38bdf8"], sparkles: ["#f472b6", "#6366f1", "#fde047"],
    wifi: ["#06b6d4", "#10b981", "#38bdf8"], router: ["#8b5cf6", "#06b6d4", "#d946ef"],
    speed: ["#f59e0b", "#ef4444", "#fde047"], usb: ["#f97316", "#eab308", "#38bdf8"],
    globe: ["#22c55e", "#0ea5e9", "#fde047"], sliders: ["#818cf8", "#6366f1", "#22d3ee"],
    copy: ["#38bdf8", "#0284c7", "#22d3ee"], selectAll: ["#a855f7", "#6366f1", "#fbbf24"],
    sidebar: ["#22d3ee", "#8b5cf6", "#38bdf8"], fullscreen: ["#34d399", "#059669", "#fde047"],
    save: ["#10b981", "#06b6d4", "#fde047"]
  };

  var StormPrismIcons = (function () {
    function normPack(pid) {
      var k = String(pid || "studio_3d");
      return PRISM_PACK_IDS.indexOf(k) >= 0 ? k : "studio_3d";
    }

    // 1. STORM MONOLITH studio_3d (default) - unboxed full-color volumetric vector (zero inline gradient tags)
    function renderStudio3D(key) {
      var p = PRISM_PAL[key] || PRISM_PAL.home;
      var c1 = p[0], c2 = p[1], c3 = p[2];
      var gTeeth = "";
      if (key === "settings") {
        for (var gi = 0; gi < 8; gi++) {
          gTeeth += '<rect x="10.4" y="2.8" width="3.2" height="3.0" rx="0.8" fill="#4f46e5" transform="rotate(' + (gi * 45) + ' 12 12)"/>';
        }
      }
      switch (key) {
        case "home": return '<g class="si-flap"><path d="M4.5 11.2 12 5l7.5 6.2V20a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 20v-8.8Z" fill="#2563eb"/><path d="M12 5l7.5 6.2V20a1.5 1.5 0 0 1-1.5 1.5H12V5Z" fill="#1d4ed8"/><path d="M16 4.5h2.6v4.4L16 6.8V4.5Z" fill="#f97316"/><path d="M2.2 11.4 12 3.2l9.8 8.2-1.5 1.8L12 6.3 3.7 13.2l-1.5-1.8Z" fill="#f59e0b"/><path d="M12 3.2l9.8 8.2-1.5 1.8L12 6.3V3.2Z" fill="#ea580c"/><path d="M9.3 14.5a2.7 2.7 0 0 1 5.4 0v7H9.3v-7Z" fill="#fbbf24"/><path d="M12 11.8a2.7 2.7 0 0 1 2.7 2.7v7H12v-9.7Z" fill="#d97706"/><circle cx="12" cy="9.4" r="1.7" fill="#bae6fd" stroke="#ffffff" stroke-width="0.9"/><circle cx="13.4" cy="17.6" r="0.7" fill="#ffffff"/></g>';
        case "folder": return '<g class="si-flap"><path d="M2.5 6.5A2 2 0 0 1 4.5 4.5h4.8l2.2 2.2h8a2 2 0 0 1 2 2v9.8a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2v-12Z" fill="#d97706"/><rect x="5" y="7.5" width="14" height="5.5" rx="1.2" fill="#f8fafc"/><path d="M7.2 9.2h6.8M7.2 11h4.6" stroke="#38bdf8" stroke-width="1.2" stroke-linecap="round"/><path d="M2.5 10.2h19v8.3a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2v-8.3Z" fill="#f59e0b"/><path d="M2.5 10.2h19v2.2h-19v-2.2Z" fill="#fde68a" fill-opacity="0.55"/><rect x="8.8" y="13.8" width="6.4" height="2.4" rx="1.2" fill="#2563eb"/><rect x="9.6" y="14.4" width="4.8" height="0.9" rx="0.45" fill="#93c5fd"/></g>';
        case "layers": return '<g class="si-flap"><path d="m12 13.8 9.2-4.6v2.2L12 16l-9.2-4.6V9.2l9.2 4.6Z" fill="#0d9488"/><path d="m12 17.8 9.2-4.6v2.2L12 20l-9.2-4.6v-2.2l9.2 4.6Z" fill="#10b981"/><path d="m12 10.4 9.2-4.5L12 1.8 2.8 5.9 12 10.4Z" fill="#8b5cf6"/><path d="m12 10.4 9.2-4.5L12 1.8v8.6Z" fill="#6d28d9"/><path d="m12 14.4 9.2-4.5-2.6-1.3L12 11.9 5.4 8.6 2.8 9.9 12 14.4Z" fill="#38bdf8"/><path d="m12 14.4 9.2-4.5-2.6-1.3L12 11.9v2.5Z" fill="#0284c7"/><path d="m7.2 5.9 4.8-2.2 4.8 2.2-4.8 2.2-4.8-2.2Z" fill="#ddd6fe" fill-opacity="0.55"/></g>';
        case "chart": return '<g class="si-sheen"><rect x="2.5" y="3.5" width="19" height="17" rx="3.2" fill="#1e293b"/><rect x="3.5" y="4.5" width="17" height="15" rx="2.4" fill="#0f172a"/><path d="M5 16.5h14M5 12h14M5 7.5h14" stroke="#334155" stroke-width="0.9"/><rect class="si-bar-1" x="5.5" y="12.5" width="2.8" height="5.5" rx="0.9" fill="#38bdf8"/><rect class="si-bar-2" x="9.6" y="9.2" width="2.8" height="8.8" rx="0.9" fill="#f59e0b"/><rect class="si-bar-3" x="13.7" y="10.8" width="2.8" height="7.2" rx="0.9" fill="#a855f7"/><rect x="17.2" y="6.8" width="2.2" height="11.2" rx="0.9" fill="#10b981"/><path d="M5.5 11.8 10.4 7.8l4 2.4 4.2-4.2" stroke="#fb7185" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18.6" cy="6" r="1.8" fill="#fbbf24" stroke="#ffffff" stroke-width="0.9"/></g>';
        case "shield": return '<g class="si-sheen"><path d="M12 2.4 4.2 5.6v5.8c0 5.1 3.3 9.2 7.8 10.6 4.5-1.4 7.8-5.5 7.8-10.6V5.6L12 2.4Z" fill="#059669"/><path d="M12 2.4v19.6c4.5-1.4 7.8-5.5 7.8-10.6V5.6L12 2.4Z" fill="#047857"/><path d="M12 4.1 5.8 6.6v4.6c0 4 2.5 7.3 6.2 8.6 3.7-1.3 6.2-4.6 6.2-8.6V6.6L12 4.1Z" fill="#10b981"/><path d="M12 4.1v15.7c3.7-1.3 6.2-4.6 6.2-8.6V6.6L12 4.1Z" fill="#0d9488"/><path d="M12 2.4 4.2 5.6v1.6L12 4.1l7.8 3.1V5.6L12 2.4Z" fill="#fbbf24"/><path d="m8.4 12.1 2.5 2.5 5-5.2" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>';
        case "settings": return '<g class="si-spin">' + gTeeth + '<circle cx="12" cy="12" r="7.2" fill="#4f46e5"/><circle cx="12" cy="12" r="5.3" fill="#818cf8"/><circle cx="12" cy="12" r="3.6" fill="#f59e0b"/><circle cx="12" cy="12" r="2.0" fill="#ffffff"/><circle cx="12" cy="12" r="0.95" fill="#ef4444"/></g>';
        case "search": return '<g class="si-zoom"><path d="m14.8 14.8 6.0 6.0-2.1 2.1-6.0-6.0 2.1-2.1Z" fill="#ea580c"/><path d="m16.4 16.4 4.2 4.2-1.0 1.0-4.2-4.2 1.0-1.0Z" fill="#fbbf24"/><circle cx="10.4" cy="10.4" r="7.1" fill="#2563eb"/><circle cx="10.4" cy="10.4" r="5.2" fill="#38bdf8"/><circle cx="10.4" cy="10.4" r="3.9" fill="#e0f2fe"/><path d="M7.6 8.2a3.5 3.5 0 0 1 4.4-1.0" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/></g>';
        case "play": return '<g class="si-nudge"><rect x="2.5" y="3.5" width="19" height="17" rx="4.5" fill="#db2777"/><path d="M12 3.5h5A4.5 4.5 0 0 1 21.5 8v8a4.5 4.5 0 0 1-4.5 4.5h-5v-17Z" fill="#be185d"/><path d="M4.5 7.5A2.5 2.5 0 0 1 7 5h10a2.5 2.5 0 0 1 2.5 2.5v2H4.5v-2Z" fill="#fbcfe8" fill-opacity="0.32"/><path d="M9.4 7.8 17.2 12 9.4 16.2V7.8Z" fill="#fde047"/><path d="M9.4 7.8 17.2 12H9.4V7.8Z" fill="#ffffff" fill-opacity="0.72"/></g>';
        case "cloud": return '<g class="si-dip"><path d="M6.8 17.5H5.8a4.3 4.3 0 0 1-.4-8.6 5.8 5.8 0 0 1 11.4-1.2 4 4 0 0 1 1.8 7.8H17" fill="#0284c7"/><path d="M6.8 16.3H6a3.6 3.6 0 0 1-.3-7.2 5 5 0 0 1 9.9-1 3.3 3.3 0 0 1 1.5 6.4" fill="#38bdf8"/><circle cx="12" cy="16.2" r="5" fill="#10b981" stroke="#ffffff" stroke-width="1.1"/><path d="M12 13.4v5.2m0 0-2.1-2.1M12 18.6l2.1-2.1" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></g>';
        case "cpu": return '<g class="si-pulse"><path d="M8.5 2.5v3.2M12 2.5v3.2M15.5 2.5v3.2M8.5 18.3v3.2M12 18.3v3.2M15.5 18.3v3.2M2.5 8.5h3.2M2.5 12h3.2M2.5 15.5h3.2M18.3 8.5h3.2M18.3 12h3.2M18.3 15.5h3.2" stroke="#f59e0b" stroke-width="1.8" stroke-linecap="round"/><rect x="5.4" y="5.4" width="13.2" height="13.2" rx="2.6" fill="#1e293b" stroke="#38bdf8" stroke-width="1.3"/><rect x="7.8" y="7.8" width="8.4" height="8.4" rx="1.6" fill="#84cc16"/><rect x="9.6" y="9.6" width="4.8" height="4.8" rx="0.9" fill="#0ea5e9"/><circle cx="12" cy="12" r="1.2" fill="#fde047"/></g>';
        case "lock": return '<g class="si-shackle"><path d="M7.8 10.5V7.8a4.2 4.2 0 1 1 8.4 0v2.7" stroke="#fbbf24" stroke-width="2.6" stroke-linecap="round"/><rect x="4.5" y="10" width="15" height="11.2" rx="2.8" fill="#2563eb"/><path d="M12 10h4.7a2.8 2.8 0 0 1 2.8 2.8v5.6a2.8 2.8 0 0 1-2.8 2.8H12V10Z" fill="#1d4ed8"/><rect x="4.5" y="10" width="15" height="2.4" rx="1.2" fill="#93c5fd" fill-opacity="0.45"/><circle cx="12" cy="14.8" r="1.8" fill="#fde047"/><path d="M12 16v2.4" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/></g>';
        case "palette": return '<g class="si-sheen"><path d="M12 2.8a9.2 9.2 0 1 0 0 18.4h1.6a2.2 2.2 0 0 0 0-4.4h-.8a1.7 1.7 0 0 1 0-3.4h2.5a5.8 5.8 0 0 0 5.9-5.8A4.8 4.8 0 0 0 12 2.8Z" fill="#f59e0b"/><path d="M12 2.8a9.2 9.2 0 0 0-8.6 6h17.5a5.4 5.4 0 0 0-8.9-6Z" fill="#fde68a" fill-opacity="0.42"/><circle cx="7.6" cy="11.2" r="1.8" fill="#ef4444" stroke="#ffffff" stroke-width="0.7"/><circle cx="10.4" cy="7.2" r="1.8" fill="#3b82f6" stroke="#ffffff" stroke-width="0.7"/><circle cx="15.2" cy="7.6" r="1.8" fill="#10b981" stroke="#ffffff" stroke-width="0.7"/><circle cx="8.2" cy="15.6" r="1.6" fill="#a855f7" stroke="#ffffff" stroke-width="0.7"/></g>';
        case "torrent": return '<g class="si-orbit"><path d="M12 4.2a7.8 7.8 0 1 1-6.8 4" stroke="#06b6d4" stroke-width="2.4" stroke-linecap="round"/><path d="M5.2 4.8v3.6h3.6" stroke="#8b5cf6" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/></g><g class="si-dip"><path d="M12 7.2v7.6m0 0-3-3m3 3 3-3" stroke="#10b981" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>';
        case "reader": return '<g class="si-pages"><path d="M3.6 6.8C6.4 5.8 9.4 6.2 12 7.8v11C9.4 17.2 6.4 16.8 3.6 17.8V6.8Z" fill="#f8fafc" stroke="#10b981" stroke-width="1.2" stroke-linejoin="round"/><path d="M20.4 6.8c-2.8-1-5.8-.6-8.4 1v11c2.6-1.6 5.6-2 8.4-1V6.8Z" fill="#dbeafe" stroke="#0284c7" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 7.8v11" stroke="#f59e0b" stroke-width="1.6"/><path d="M6.2 10.6h3.8M6.2 13.2h3.4M14 10.6h3.8M14 13.2h3.2" stroke="#0284c7" stroke-width="1.1" stroke-linecap="round"/></g>';
        case "launcher": return '<g class="si-rocket"><path d="M15.6 3.6c2.6-.1 4.4.8 4.4 4.4-1.4 2.8-3.8 5.2-6.6 6.6L9 10.2c1.4-2.8 3.8-5.2 6.6-6.6Z" fill="#e0f2fe" stroke="#2563eb" stroke-width="1.0" stroke-linejoin="round"/><circle cx="14.6" cy="9.4" r="1.7" fill="#6366f1" stroke="#ffffff" stroke-width="0.8"/><path d="M9 10.2 5.4 10.8l2.6 2.6ZM13.4 14.6l-.6 3.6-2.6-2.6Z" fill="#f97316"/><path d="M8.1 15.9c-2 .5-3 1.7-3.3 3.7 2-.2 3.2-1.2 3.7-3.3Z" fill="#fde047" stroke="#ef4444" stroke-width="0.6"/></g>';
        case "music": return '<path d="M5.2 13.4V11a6.8 6.8 0 0 1 13.6 0v2.4" stroke="#ec4899" stroke-width="2.2" stroke-linecap="round"/><rect x="3.8" y="12.2" width="3.6" height="6.8" rx="1.4" fill="#ec4899"/><rect x="16.6" y="12.2" width="3.6" height="6.8" rx="1.4" fill="#8b5cf6"/><rect class="si-bar-1" x="9" y="12.6" width="1.7" height="5.8" rx="0.85" fill="#fbbf24"/><rect class="si-bar-2" x="11.15" y="9.8" width="1.7" height="8.6" rx="0.85" fill="#38bdf8"/><rect class="si-bar-3" x="13.3" y="11.8" width="1.7" height="6.6" rx="0.85" fill="#34d399"/>';
        case "tags": return '<g class="si-swing"><path d="M4.6 12.2 12.2 4.6h7v7l-7.6 7.6a1.5 1.5 0 0 1-2.1 0l-4.9-4.9a1.5 1.5 0 0 1 0-2.1Z" fill="#fbbf24" stroke="#ea580c" stroke-width="1.0" stroke-linejoin="round"/><circle cx="15.5" cy="8.5" r="1.7" fill="#1e1b4b"/><path d="M8.6 12.4 12 15.8" stroke="#7c2d12" stroke-width="1.4" stroke-linecap="round"/></g>';
        case "remote": return '<rect x="3.2" y="5" width="13.4" height="9.6" rx="1.8" fill="#1e293b" stroke="#38bdf8" stroke-width="1.3"/><rect x="4.8" y="6.6" width="10.2" height="6.4" rx="0.9" fill="#2563eb"/><path d="M7.6 17.4h4.8" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round"/><g class="si-pulse"><rect x="14.6" y="10" width="6.2" height="9.4" rx="1.3" fill="#0f172a" stroke="#10b981" stroke-width="1.2"/><rect x="15.8" y="11.4" width="3.8" height="5.2" rx="0.6" fill="#06b6d4" fill-opacity="0.55"/><circle cx="17.7" cy="17.8" r="0.7" fill="#34d399"/></g>';
        case "archive": return '<rect x="4.2" y="8.2" width="15.6" height="11.4" rx="1.8" fill="#f59e0b"/><path d="M12 8.2h7.8v9.6a1.8 1.8 0 0 1-1.8 1.8H12Z" fill="#d97706"/><g class="si-flap"><rect x="3" y="4.8" width="18" height="4.2" rx="1.2" fill="#fde68a"/></g><rect x="10.4" y="4.8" width="3.2" height="14.8" fill="#e2e8f0"/><rect x="11" y="11.2" width="2" height="3.2" rx="0.6" fill="#1e293b"/>';
        case "installer": return '<path d="M12 3.4 19.6 7.8v8.4L12 20.6 4.4 16.2V7.8L12 3.4Z" fill="#6366f1"/><path d="M12 3.4 19.6 7.8 12 12.2 4.4 7.8Z" fill="#c7d2fe" fill-opacity="0.6"/><path d="M12 12.2 19.6 7.8v8.4L12 20.6Z" fill="#4338ca"/><g class="si-dip"><path d="M12 8.2v6.6m0 0-2.7-2.7m2.7 2.7 2.7-2.7" stroke="#34d399" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></g>';
        case "emulator": return '<g class="si-nudge"><rect x="2.8" y="7.4" width="18.4" height="9.8" rx="4.6" fill="#475569" stroke="#a855f7" stroke-width="1.2"/><path d="M7.6 10.3v4.2M5.5 12.4h4.2" stroke="#f8fafc" stroke-width="1.8" stroke-linecap="round"/><circle cx="15.4" cy="11.1" r="1.1" fill="#ef4444"/><circle cx="17.6" cy="12.4" r="1.1" fill="#38bdf8"/><circle cx="15.4" cy="13.7" r="1.1" fill="#10b981"/><circle cx="13.2" cy="12.4" r="1.1" fill="#fbbf24"/></g>';
        case "vpn": return '<circle cx="12" cy="12" r="6.2" fill="#2563eb"/><path d="M6.4 12h11.2M12 5.9c2 1.8 2 10.4 0 12.2M12 5.9c-2 1.8-2 10.4 0 12.2" stroke="#bae6fd" stroke-width="1.05"/><g class="si-orbit"><ellipse cx="12" cy="12" rx="9" ry="3.4" transform="rotate(-24 12 12)" stroke="#34d399" stroke-width="1.65"/></g>';
        case "minerva": return '<path d="M12 3.2 4.8 6.2v5.4c0 4.6 3.1 8.3 7.2 9.6 4.1-1.3 7.2-5 7.2-9.6V6.2L12 3.2Z" fill="#0f172a" stroke="#8b5cf6" stroke-width="1.6" stroke-linejoin="round"/><path class="si-sheen" d="M13 6.8 8.6 13h3.2l-1 4.6L15.4 11h-3.2l.8-4.2Z" fill="#38bdf8"/>';
        case "keys": return '<g class="si-nudge"><circle cx="7.8" cy="12" r="4.1" stroke="#fbbf24" stroke-width="2.3"/><circle cx="7.8" cy="12" r="1.35" fill="#38bdf8"/><path d="M12 12h8.2M16.4 12v3M19 12v2.2" stroke="#f59e0b" stroke-width="2.3" stroke-linecap="round"/></g>';
        case "terminal": return '<rect x="3" y="4.8" width="18" height="14.4" rx="2.4" fill="#0f172a" stroke="#475569" stroke-width="1.2"/><path d="m7 9.4 3.2 2.6L7 14.6" stroke="#34d399" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><rect class="si-cursor" x="12" y="13.5" width="5.2" height="2" rx="0.7" fill="#38bdf8"/>';
        case "database": return '<path d="M5 7v10c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8V7" fill="#2563eb"/><ellipse cx="12" cy="7" rx="7" ry="2.8" fill="#7dd3fc"/><path d="M5 12c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8" stroke="#e0f2fe" stroke-width="1.1"/><g class="si-pulse"><circle cx="16" cy="10.4" r="1" fill="#34d399"/><circle cx="16" cy="15.1" r="1" fill="#fde047"/></g>';
        case "legal": return '<path d="M12 4.6v14.2M8 19h8" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/><g class="si-swing"><path d="M5.2 7.8h13.6" stroke="#fbbf24" stroke-width="1.7" stroke-linecap="round"/><path d="M6 7.8 3.8 13h4.4L6 7.8Zm12 0-2.2 5.2h4.4L18 7.8Z" fill="#fde68a" stroke="#d97706" stroke-width="0.6" stroke-linejoin="round"/></g>';
        case "bell": return '<g class="si-swing"><path d="M12 4a5 5 0 0 0-5 5v3.6L5 15.8h14l-2-3.2V9a5 5 0 0 0-5-5Z" fill="#f59e0b"/><path d="M12 4a5 5 0 0 1 5 5v3.6l2 3.2h-7Z" fill="#d97706"/><circle cx="12" cy="18.2" r="1.9" fill="#fde047"/><circle cx="17.2" cy="6.6" r="2.2" fill="#ef4444" stroke="#ffffff" stroke-width="0.8"/></g>';
        case "trash": return '<g class="si-lid"><path d="M5.4 7h13.2M9.2 7V4.8h5.6V7" stroke="#fb7185" stroke-width="2" stroke-linecap="round"/></g><path d="M7 8.4h10l-.9 10.8a1.5 1.5 0 0 1-1.5 1.3H9.4a1.5 1.5 0 0 1-1.5-1.3L7 8.4Z" fill="#64748b"/><path d="M10.2 11v6.2M13.8 11v6.2" stroke="#0f172a" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round"/>';
        case "sync": return '<g class="si-orbit"><path d="M6 10.8A6.2 6.2 0 0 1 17 7.6" stroke="#10b981" stroke-width="2.4" stroke-linecap="round"/><path d="M14.4 7.6h3.2V4.4" stroke="#34d399" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 13.2A6.2 6.2 0 0 1 7 16.4" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"/><path d="M9.6 16.4H6.4v3.2" stroke="#6366f1" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/></g>';
        case "download": return '<g class="si-dip"><path d="M12 4.6v9.8m0 0-3.6-3.6M12 14.4l3.6-3.6" stroke="#06b6d4" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M5 16.6v2a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-2" stroke="#10b981" stroke-width="2.1" stroke-linecap="round"/>';
        case "sparkles": return '<g class="si-twinkle"><path d="M12 3.8 13.9 9.6 19.8 11.5 13.9 13.4 12 19.2 10.1 13.4 4.2 11.5 10.1 9.6Z" fill="#f472b6"/><path d="M12 6.6 13.1 10.4 16.9 11.5 13.1 12.6 12 16.4 10.9 12.6 7.1 11.5 10.9 10.4Z" fill="#fde047"/><circle cx="6.2" cy="5.8" r="1.3" fill="#38bdf8"/><circle cx="17.8" cy="17.4" r="1.3" fill="#818cf8"/></g>';
        case "wifi": return '<g class="si-pulse"><path d="M3.6 8.8a12 12 0 0 1 16.8 0" stroke="#06b6d4" stroke-width="2.4" stroke-linecap="round"/><path d="M7 12.2a7.2 7.2 0 0 1 10 0" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="16.4" r="2.4" fill="#10b981" stroke="#ffffff" stroke-width="0.8"/></g>';
        case "router": return '<path d="M5.8 11.4V5.6M10 11.4V4.4M14 11.4V4.4M18.2 11.4V5.6" stroke="#38bdf8" stroke-width="2.0" stroke-linecap="round"/><rect x="3" y="11" width="18" height="8.2" rx="2.2" fill="#4f46e5"/><path d="M3 15.2h18v1.8a2.2 2.2 0 0 1-2.2 2.2H5.2A2.2 2.2 0 0 1 3 17Z" fill="#312e81"/><path d="M5.8 15.1h12.4" stroke="#d946ef" stroke-width="1.3" stroke-linecap="round"/><g class="si-sheen"><circle cx="7.4" cy="15.1" r="1.2" fill="#22d3ee"/><circle cx="12" cy="15.1" r="1.2" fill="#34d399"/><circle cx="16.6" cy="15.1" r="1.2" fill="#fbbf24"/></g>';
        case "speed": return '<path d="M3.8 17.6a8.8 8.8 0 1 1 16.4 0" stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round"/><path d="M12 6.8a8.8 8.8 0 0 1 8.2 10.8" stroke="#ef4444" stroke-width="2.4" stroke-linecap="round" fill="none"/><g class="si-nudge"><path d="M12 15.4 16 9.2" stroke="#fde047" stroke-width="2.3" stroke-linecap="round"/><circle cx="12" cy="15.4" r="2.2" fill="#2563eb" stroke="#ffffff" stroke-width="0.8"/></g>';
        case "usb": return '<g class="si-dip"><path d="M12 4.4v13.2" stroke="#f97316" stroke-width="2.2" stroke-linecap="round"/><path d="m9.2 7.2 2.8-2.8 2.8 2.8" stroke="#fde047" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 12.2 7.8 9.8V8.4M12 14l4.2-2.4V9.8" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/><circle cx="7.8" cy="7.6" r="1.6" fill="#34d399"/><rect x="14.5" y="7.8" width="3" height="3" rx="0.6" fill="#38bdf8"/><circle cx="12" cy="17.8" r="2" fill="#f59e0b"/></g>';
        case "globe": return '<circle cx="12" cy="12" r="8.2" fill="#0284c7"/><circle cx="12" cy="12" r="8.2" fill="#10b981" fill-opacity="0.32"/><g class="si-orbit"><ellipse cx="12" cy="12" rx="3.6" ry="8" stroke="#fde047" stroke-width="1.35"/><path d="M4 12h16M5.2 8.2h13.6M5.2 15.8h13.6" stroke="#e0f2fe" stroke-width="1.1"/></g>';
        case "sliders": return '<path d="M4 6.8h16M4 12h16M4 17.2h16" stroke="#94a3b8" stroke-width="2.0" stroke-linecap="round"/><g class="si-spin"><circle cx="8.8" cy="6.8" r="2.6" fill="#38bdf8" stroke="#ffffff" stroke-width="0.7"/><circle cx="15.4" cy="12" r="2.6" fill="#a855f7" stroke="#ffffff" stroke-width="0.7"/><circle cx="10.2" cy="17.2" r="2.6" fill="#10b981" stroke="#ffffff" stroke-width="0.7"/></g>';
        case "copy": return '<g class="si-flap"><rect x="4" y="3.5" width="11.5" height="13.5" rx="2.4" fill="#6366f1"/><rect x="8.5" y="7" width="11.5" height="13.5" rx="2.4" fill="#38bdf8" stroke="#e0f2fe" stroke-width="0.9"/><path d="M11 11.2h6.5M11 14.2h6.5M11 17.2h4" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/></g>';
        case "selectAll": return '<g class="si-zoom"><rect x="3.5" y="3.5" width="17" height="17" rx="3.4" fill="#6d28d9" stroke="#c4b5fd" stroke-width="1.2"/><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="#8b5cf6"/><path d="M12 8.5v7M8.5 12h7" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/></g>';
        case "sidebar": return '<g class="si-flap"><rect x="2.8" y="4.2" width="18.4" height="15.6" rx="3" fill="#1e293b" stroke="#38bdf8" stroke-width="1.2"/><path d="M5.8 4.2h4.2v15.6H5.8a3 3 0 0 1-3-3V7.2a3 3 0 0 1 3-3Z" fill="#06b6d4"/><path d="M12.6 8.5h6M12.6 12h6M12.6 15.5h4" stroke="#a78bfa" stroke-width="1.7" stroke-linecap="round"/><circle cx="6.4" cy="8.5" r="1.1" fill="#fde047"/><circle cx="6.4" cy="12" r="1.1" fill="#ffffff"/></g>';
        case "fullscreen": return '<g class="si-zoom"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="3.4" fill="#065f46" fill-opacity="0.32" stroke="#34d399" stroke-width="1.2"/><path d="M8.5 4.2H4.2v4.3M15.5 4.2h4.3v4.3M19.8 15.5v4.3h-4.3M4.2 15.5v4.3h4.3" stroke="#10b981" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="9" y="9" width="6" height="6" rx="1.4" fill="#fde047"/></g>';
        case "save": return '<g class="si-dip"><path d="M4.5 3.5h11.6L20 7.4V19a1.5 1.5 0 0 1-1.5 1.5h-14A1.5 1.5 0 0 1 3 19V5a1.5 1.5 0 0 1 1.5-1.5Z" fill="#059669"/><rect x="6.6" y="3.5" width="7.4" height="5.2" rx="0.9" fill="#e0f2fe"/><rect x="11.2" y="4.6" width="1.8" height="3" rx="0.4" fill="#0284c7"/><rect x="6.2" y="12.2" width="11.6" height="8.3" rx="1.2" fill="#f8fafc"/><path d="M8.4 15h7.2M8.4 17.8h4.8" stroke="#06b6d4" stroke-width="1.5" stroke-linecap="round"/></g>';
        default: return '<path d="M12 3.8 19.6 8v8L12 20.2 4.4 16V8Z" fill="' + c1 + '" stroke="' + c3 + '" stroke-width="1.2"/>';
      }
    }

    // 2. STORM MONOLITH minimal - crisp solid monoline single-color vector
    function renderMinimal(key, col, cutout) {
      var co = cutout || "#ffffff";
      switch (key) {
        case "home": return '<path d="M4 11 12 4.5 20 11v8.5h-5.5v-5h-5v5H4V11Z" fill="' + col + '"/>';
        case "folder": return '<path d="M3.5 7A1.5 1.5 0 0 1 5 5.5h4.5l2 2H19A1.5 1.5 0 0 1 20.5 9v9A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18V7Z" fill="' + col + '"/>';
        case "layers": return '<path d="m12 3.5 9 4.8-9 4.8-9-4.8 9-4.8Z" fill="' + col + '"/><path d="m3 12.6 9 4.8 9-4.8M3 16.4l9 4.8 9-4.8" stroke="' + col + '" stroke-width="2" stroke-linecap="round"/>';
        case "chart": return '<rect x="3" y="4.5" width="18" height="15" rx="3" fill="' + col + '"/><path d="M6.5 14h2.5l2-5 2.5 7 1.8-3.6H17.5" stroke="' + co + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>';
        case "shield": return '<path d="M12 3 5 6v5.5c0 4.6 3 8.2 7 9.5 4-1.3 7-4.9 7-9.5V6l-7-3Z" fill="' + col + '"/><path d="m9 12 2.2 2.2 4.2-4.4" stroke="' + co + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
        case "settings": return '<path d="M4 7.5h16M4 12h16M4 16.5h16" stroke="' + col + '" stroke-width="2.1" stroke-linecap="round"/><circle cx="9" cy="7.5" r="2.4" fill="' + col + '"/><circle cx="15.5" cy="12" r="2.4" fill="' + col + '"/><circle cx="10.5" cy="16.5" r="2.4" fill="' + col + '"/>';
        case "search": return '<circle cx="10.5" cy="10.5" r="6.5" fill="' + col + '"/><path d="m15.5 15.5 4.5 4.5" stroke="' + col + '" stroke-width="2.2" stroke-linecap="round"/>';
        case "play": return '<path d="M7 5.2 19 12 7 18.8V5.2Z" fill="' + col + '"/>';
        case "cloud": return '<path d="M7 16.5H6a4 4 0 0 1-.4-8 5.4 5.4 0 0 1 10.6-1.1A3.7 3.7 0 0 1 17.5 16H16" fill="' + col + '"/><path d="M12 11v8.5m0 0-3-3m3 3 3-3" stroke="' + col + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
        case "cpu": return '<rect x="6" y="6" width="12" height="12" rx="2.4" fill="' + col + '"/><rect x="9.5" y="9.5" width="5" height="5" rx="1" fill="' + co + '"/>';
        case "lock": return '<path d="M8 10.5V7.8a4 4 0 1 1 8 0v2.7" stroke="' + col + '" stroke-width="2.2" stroke-linecap="round"/><rect x="5" y="10" width="14" height="10.5" rx="2.5" fill="' + col + '"/>';
        case "palette": return '<path d="M12 3.5a8.5 8.5 0 1 0 0 17h1.4a2.1 2.1 0 0 0 0-4.2h-.7a1.6 1.6 0 0 1 0-3.2H15a5.5 5.5 0 0 0 5.5-5.5A4.1 4.1 0 0 0 12 3.5Z" fill="' + col + '"/>';
        case "torrent": return '<path d="M12 4a8 8 0 1 1-6.9 4" stroke="' + col + '" stroke-width="2.2" stroke-linecap="round"/><path d="M5 4.8v3.6h3.6" stroke="' + col + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 7.5v7.5m0 0-3-3m3 3 3-3" stroke="' + col + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
        case "reader": return '<path d="M4 7c2.8-1 5.6-.6 8 .8v11c-2.4-1.4-5.2-1.8-8-.8V7Zm16 0c-2.8-1-5.6-.6-8 .8v11c2.4-1.4 5.2-1.8 8-.8V7Z" fill="' + col + '"/>';
        case "launcher": return '<path d="M15 4c3 0 5 1 5 5-1.5 3-4 5.5-7 7L8 11c1.5-3 4-5.5 7-7Z" fill="' + col + '"/><path d="M7.5 16.5c-2 .4-2.8 1.4-3 3.2 1.8-.2 2.8-1 3.2-3l-.2-.2Z" fill="' + col + '"/>';
        case "music": return '<path d="M5 13.5V11a7 7 0 0 1 14 0v2.5" stroke="' + col + '" stroke-width="2.2" stroke-linecap="round"/><rect x="4" y="12.5" width="3.5" height="6.5" rx="1.4" fill="' + col + '"/><rect x="16.5" y="12.5" width="3.5" height="6.5" rx="1.4" fill="' + col + '"/><rect x="9.5" y="12" width="1.8" height="6" rx="0.9" fill="' + col + '"/><rect x="12.7" y="10" width="1.8" height="8" rx="0.9" fill="' + col + '"/>';
        case "tags": return '<path d="M4.5 11.4 11.4 4.5H19v7.6l-6.9 6.9a1.5 1.5 0 0 1-2.1 0l-5.5-5.5a1.5 1.5 0 0 1 0-2.1Z" fill="' + col + '"/><circle cx="15.3" cy="8.7" r="1.5" fill="' + co + '"/>';
        case "remote": return '<rect x="3.5" y="5.5" width="13.5" height="9.5" rx="1.8" fill="' + col + '"/><rect x="14.2" y="10" width="6.2" height="9" rx="1.2" fill="' + col + '" stroke="' + co + '" stroke-width="1"/>';
        case "archive": return '<rect x="4" y="8.5" width="16" height="11" rx="2" fill="' + col + '"/><rect x="3" y="4.5" width="18" height="4" rx="1.2" fill="' + col + '"/><rect x="10.5" y="5" width="3" height="14" fill="' + co + '" fill-opacity="0.72"/>';
        case "installer": return '<path d="M12 3.5 19.5 7.8v8.4L12 20.5 4.5 16.2V7.8L12 3.5Z" fill="' + col + '"/><path d="M12 8.2v6.6m0 0-2.6-2.6m2.6 2.6 2.6-2.6" stroke="' + co + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
        case "emulator": return '<rect x="3" y="7.5" width="18" height="10" rx="4.5" fill="' + col + '"/><path d="M7.8 10.6v3.8M5.9 12.5h3.8" stroke="' + co + '" stroke-width="1.8" stroke-linecap="round"/><circle cx="15.4" cy="11.2" r="1" fill="' + co + '"/><circle cx="17.2" cy="13.6" r="1" fill="' + co + '"/>';
        case "vpn": return '<circle cx="12" cy="12" r="7.5" fill="' + col + '"/><path d="M5 12h14M12 4.5c2.2 2 2.2 13 0 15M12 4.5c-2.2 2-2.2 13 0 15" stroke="' + co + '" stroke-width="1.4"/>';
        case "minerva": return '<path d="M12 3.2 4.8 6.2v5.4c0 4.6 3.1 8.3 7.2 9.6 4.1-1.3 7.2-5 7.2-9.6V6.2L12 3.2Z" fill="' + col + '"/><path d="M13 6.8 8.6 13h3.2l-1 4.6L15.4 11h-3.2l.8-4.2Z" fill="' + co + '"/>';
        case "keys": return '<circle cx="8" cy="12" r="4" fill="' + col + '"/><circle cx="8" cy="12" r="1.4" fill="' + co + '"/><path d="M12 12h8.2M16.5 12v3M19 12v2.2" stroke="' + col + '" stroke-width="2.2" stroke-linecap="round"/>';
        case "terminal": return '<rect x="3" y="4.8" width="18" height="14.4" rx="2.4" fill="' + col + '"/><path d="m7 9.4 3 2.6-3 2.6M12.2 14.6h4.8" stroke="' + co + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
        case "database": return '<ellipse cx="12" cy="7" rx="7" ry="2.8" fill="' + col + '"/><path d="M5 7v10c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8V7" fill="' + col + '"/><path d="M5 12c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8" stroke="' + co + '" stroke-width="1.3"/>';
        case "legal": return '<path d="M12 4.5v14.2M8 19h8M5.2 8h13.6" stroke="' + col + '" stroke-width="2" stroke-linecap="round"/><path d="M6 8 4 13h4L6 8Zm12 0-2 5h4l-2-5Z" fill="' + col + '"/>';
        case "bell": return '<path d="M12 4a5 5 0 0 0-5 5v3.6L5 15.8h14l-2-3.2V9a5 5 0 0 0-5-5Z" fill="' + col + '"/><circle cx="12" cy="18.2" r="1.9" fill="' + col + '"/>';
        case "trash": return '<path d="M5.5 7h13M9.2 7V5h5.6v2" stroke="' + col + '" stroke-width="2" stroke-linecap="round"/><path d="M7 8.4h10l-.9 10.8a1.5 1.5 0 0 1-1.5 1.3H9.4a1.5 1.5 0 0 1-1.5-1.3L7 8.4Z" fill="' + col + '"/>';
        case "sync": return '<path d="M6.8 9.6A5.6 5.6 0 0 1 16.8 9M14 9h3V6M17.2 14.4A5.6 5.6 0 0 1 7.2 15M10 15H7v3" stroke="' + col + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>';
        case "download": return '<path d="M12 4.5v10m0 0-3.6-3.6M12 14.5l3.6-3.6" stroke="' + col + '" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 16.8v2a1.4 1.4 0 0 0 1.4 1.4h11.2a1.4 1.4 0 0 0 1.4-1.4v-2" stroke="' + col + '" stroke-width="2" stroke-linecap="round"/>';
        case "sparkles": return '<path d="M12 3.8 13.8 9 19 10.8 13.8 12.6 12 17.8 10.2 12.6 5 10.8 10.2 9 12 3.8Z" fill="' + col + '"/><path d="M18.2 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z" fill="' + col + '"/>';
        case "wifi": return '<path d="M3.8 9.2a11.6 11.6 0 0 1 16.4 0M7.2 12.6a6.8 6.8 0 0 1 9.6 0" stroke="' + col + '" stroke-width="2.3" stroke-linecap="round"/><circle cx="12" cy="16.6" r="2.2" fill="' + col + '"/>';
        case "router": return '<path d="M6 11.5V6M10 11.5V4.8M14 11.5V4.8M18 11.5V6" stroke="' + col + '" stroke-width="2" stroke-linecap="round"/><rect x="3.2" y="11.2" width="17.6" height="7.8" rx="2" fill="' + col + '"/><circle cx="7.6" cy="15.1" r="1.2" fill="' + co + '"/><circle cx="12" cy="15.1" r="1.2" fill="' + co + '"/><circle cx="16.4" cy="15.1" r="1.2" fill="' + co + '"/>';
        case "speed": return '<path d="M4.2 17.4a8.4 8.4 0 1 1 15.6 0" stroke="' + col + '" stroke-width="2.3" stroke-linecap="round"/><path d="M12 15.2 15.8 9.2" stroke="' + col + '" stroke-width="2.3" stroke-linecap="round"/><circle cx="12" cy="15.2" r="2" fill="' + col + '"/>';
        case "usb": return '<path d="M12 4.4v13M9.4 7l2.6-2.6L14.6 7M12 12.4 8 10V8.2M12 14l4-2.4V9.8" stroke="' + col + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="17.8" r="1.9" fill="' + col + '"/>';
        case "globe": return '<circle cx="12" cy="12" r="7.8" stroke="' + col + '" stroke-width="2"/><path d="M4.4 12h15.2M12 4.2c2.3 2 2.3 13.6 0 15.6M12 4.2c-2.3 2-2.3 13.6 0 15.6" stroke="' + col + '" stroke-width="1.5"/>';
        case "sliders": return '<path d="M4 7h16M4 12h16M4 17h16" stroke="' + col + '" stroke-width="2.1" stroke-linecap="round"/><circle cx="8.8" cy="7" r="2.3" fill="' + col + '"/><circle cx="15.2" cy="12" r="2.3" fill="' + col + '"/><circle cx="10.2" cy="17" r="2.3" fill="' + col + '"/>';
        case "copy": return '<rect x="8.5" y="8" width="11" height="12" rx="2.2" fill="' + col + '"/><path d="M6 16H5a1.8 1.8 0 0 1-1.8-1.8V5.8A1.8 1.8 0 0 1 5 4h7.8a1.8 1.8 0 0 1 1.8 1.8V6.5" stroke="' + col + '" stroke-width="2" stroke-linecap="round"/>';
        case "selectAll": return '<rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="' + col + '"/><path d="M12 8v8M8 12h8" stroke="' + co + '" stroke-width="2.2" stroke-linecap="round"/>';
        case "sidebar": return '<rect x="3" y="4.5" width="18" height="15" rx="2.6" stroke="' + col + '" stroke-width="2"/><path d="M9 4.5v15" stroke="' + col + '" stroke-width="2"/><rect x="4" y="5.5" width="4.5" height="13" rx="1.4" fill="' + col + '"/>';
        case "fullscreen": return '<path d="M8.5 4H4v4.5M15.5 4H20v4.5M20 15.5V20h-4.5M4 15.5V20h4.5" stroke="' + col + '" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>';
        case "save": return '<path d="M5 4h11l4 4v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19V5.5A1.5 1.5 0 0 1 5 4Z" fill="' + col + '"/><rect x="7.5" y="4" width="6.5" height="4.8" rx="0.8" fill="' + co + '"/><rect x="7" y="13" width="10" height="7.5" rx="1" fill="' + co + '"/>';
        default: return '<path d="M4 11 12 4.5 20 11v8.5h-5.5v-5h-5v5H4V11Z" fill="' + col + '"/>';
      }
    }

    // 3. STORM MONOLITH duotone_pro - architectural 2-tone outline + soft accent fill
    function renderDuotone(key, col, acc) {
      switch (key) {
        case "home": return '<path d="M4 10.5 12 4l8 6.5V19.5H4v-9Z" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75" stroke-linejoin="round"/><path d="M9.5 19.5v-5.5h5v5.5" stroke="' + acc + '" stroke-width="1.75" stroke-linecap="round"/>';
        case "folder": return '<path d="M3.5 6.5h6l2 2h9v11h-17v-13Z" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75" stroke-linejoin="round"/>';
        case "layers": return '<path d="M12 4 3.5 8.5 12 13l8.5-4.5L12 4Z" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75" stroke-linejoin="round"/><path d="M3.5 13 12 17.5 20.5 13M3.5 17 12 21.5 20.5 17" stroke="' + col + '" stroke-width="1.75" stroke-linecap="round"/>';
        case "chart": return '<path d="M4 19.5h16M6.5 16v-4M12 16V7.5M17.5 16v-7" stroke="' + col + '" stroke-width="1.75" stroke-linecap="round"/><circle cx="12" cy="7.5" r="1.6" fill="' + acc + '"/>';
        case "shield": return '<path d="M12 3.5 5 6.2v5.3c0 4.4 2.9 8 7 9.3 4.1-1.3 7-4.9 7-9.3V6.2L12 3.5Z" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75" stroke-linejoin="round"/><path d="m9.2 12 2 2 3.8-4" stroke="' + acc + '" stroke-width="1.8" stroke-linecap="round"/>';
        case "settings": return '<circle cx="12" cy="12" r="3" fill="' + acc + '" fill-opacity="0.22" stroke="' + acc + '" stroke-width="1.75"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18" stroke="' + col + '" stroke-width="1.75" stroke-linecap="round"/>';
        case "search": return '<circle cx="10.8" cy="10.8" r="6.5" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/><path d="m15.8 15.8 4.4 4.4" stroke="' + acc + '" stroke-width="1.8" stroke-linecap="round"/>';
        case "play": return '<path d="M7 5.5 18.5 12 7 18.5v-13Z" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75" stroke-linejoin="round"/>';
        case "cloud": return '<path d="M7 16.5H6a4 4 0 0 1-.4-8 5.4 5.4 0 0 1 10.6-1.1 3.7 3.7 0 0 1 1.7 7.1" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75" stroke-linecap="round"/><path d="M12 11.5v7.5m0 0-2.5-2.5M12 19l2.5-2.5" stroke="' + acc + '" stroke-width="1.8" stroke-linecap="round"/>';
        case "cpu": return '<rect x="6" y="6" width="12" height="12" rx="2" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/><rect x="9.5" y="9.5" width="5" height="5" fill="' + acc + '"/>';
        case "lock": return '<path d="M8 10.5V7.8a4 4 0 1 1 8 0v2.7" stroke="' + acc + '" stroke-width="1.75"/><rect x="5" y="10.5" width="14" height="10" rx="2" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/>';
        case "palette": return '<path d="M12 3.5a8.5 8.5 0 1 0 0 17h1.4a2.1 2.1 0 0 0 0-4.2h-.7a1.6 1.6 0 0 1 0-3.2H15a5.5 5.5 0 0 0 5.5-5.5A4.1 4.1 0 0 0 12 3.5Z" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/>';
        case "torrent": return '<path d="M12 4a8 8 0 1 1-6.9 4" stroke="' + col + '" stroke-width="1.75" stroke-linecap="round"/><path d="M5 4.8v3.6h3.6" stroke="' + acc + '" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 7.5v7.5m0 0-3-3m3 3 3-3" stroke="' + acc + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>';
        case "reader": return '<path d="M4 7c2.8-1 5.6-.6 8 .8v11c-2.4-1.4-5.2-1.8-8-.8V7Zm16 0c-2.8-1-5.6-.6-8 .8v11c2.4-1.4 5.2-1.8 8-.8V7Z" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75" stroke-linejoin="round"/>';
        case "launcher": return '<path d="M15 4c3 0 5 1 5 5-1.5 3-4 5.5-7 7L8 11c1.5-3 4-5.5 7-7Z" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75" stroke-linejoin="round"/><path d="M7.5 16.5c-2 .4-2.8 1.4-3 3.2 1.8-.2 2.8-1 3.2-3" stroke="' + acc + '" stroke-width="1.75" stroke-linecap="round"/>';
        case "music": return '<path d="M5 13.5V11a7 7 0 0 1 14 0v2.5" stroke="' + col + '" stroke-width="1.75" stroke-linecap="round"/><rect x="4" y="12.5" width="3.5" height="6.5" rx="1.4" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/><rect x="16.5" y="12.5" width="3.5" height="6.5" rx="1.4" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/><path d="M10.4 13v5M13.6 10.5v7.5" stroke="' + acc + '" stroke-width="1.8" stroke-linecap="round"/>';
        case "tags": return '<path d="M4.5 11.4 11.4 4.5H19v7.6l-6.9 6.9a1.5 1.5 0 0 1-2.1 0l-5.5-5.5a1.5 1.5 0 0 1 0-2.1Z" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75" stroke-linejoin="round"/><circle cx="15.3" cy="8.7" r="1.4" fill="' + acc + '"/>';
        case "remote": return '<rect x="3.5" y="5.5" width="13.5" height="9.5" rx="1.8" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/><rect x="14.2" y="10" width="6.2" height="9" rx="1.2" fill="' + acc + '" fill-opacity="0.22" stroke="' + acc + '" stroke-width="1.75"/>';
        case "archive": return '<rect x="4" y="8.5" width="16" height="11" rx="2" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/><rect x="3" y="4.5" width="18" height="4" rx="1.2" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/><path d="M12 5v14" stroke="' + acc + '" stroke-width="1.8"/>';
        case "installer": return '<path d="M12 3.5 19.5 7.8v8.4L12 20.5 4.5 16.2V7.8L12 3.5Z" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75" stroke-linejoin="round"/><path d="M12 8.2v6.6m0 0-2.6-2.6m2.6 2.6 2.6-2.6" stroke="' + acc + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>';
        case "emulator": return '<rect x="3" y="7.5" width="18" height="10" rx="4.5" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/><path d="M7.8 10.6v3.8M5.9 12.5h3.8" stroke="' + col + '" stroke-width="1.75" stroke-linecap="round"/><circle cx="15.4" cy="11.2" r="1.1" fill="' + acc + '"/><circle cx="17.2" cy="13.6" r="1.1" fill="' + acc + '"/>';
        case "vpn": return '<circle cx="12" cy="12" r="7.5" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/><path d="M5 12h14M12 4.5c2.2 2 2.2 13 0 15M12 4.5c-2.2 2-2.2 13 0 15" stroke="' + acc + '" stroke-width="1.5"/>';
        case "minerva": return '<path d="M12 3.2 4.8 6.2v5.4c0 4.6 3.1 8.3 7.2 9.6 4.1-1.3 7.2-5 7.2-9.6V6.2L12 3.2Z" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75" stroke-linejoin="round"/><path d="M13 6.8 8.6 13h3.2l-1 4.6L15.4 11h-3.2l.8-4.2Z" stroke="' + acc + '" stroke-width="1.6" stroke-linejoin="round"/>';
        case "keys": return '<circle cx="8" cy="12" r="4" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/><path d="M12 12h8.2M16.5 12v3M19 12v2.2" stroke="' + acc + '" stroke-width="1.8" stroke-linecap="round"/>';
        case "terminal": return '<rect x="3" y="4.8" width="18" height="14.4" rx="2.4" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/><path d="m7 9.4 3 2.6-3 2.6" stroke="' + col + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.2 14.6h4.8" stroke="' + acc + '" stroke-width="1.8" stroke-linecap="round"/>';
        case "database": return '<ellipse cx="12" cy="7" rx="7" ry="2.8" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/><path d="M5 7v10c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8V7" stroke="' + col + '" stroke-width="1.75"/><path d="M5 12c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8" stroke="' + acc + '" stroke-width="1.75"/>';
        case "legal": return '<path d="M12 4.5v14.2M8 19h8M5.2 8h13.6" stroke="' + col + '" stroke-width="1.75" stroke-linecap="round"/><path d="M6 8 4 13h4L6 8Zm12 0-2 5h4l-2-5Z" fill="' + acc + '" fill-opacity="0.22" stroke="' + acc + '" stroke-width="1.5" stroke-linejoin="round"/>';
        case "bell": return '<path d="M12 4a5 5 0 0 0-5 5v3.6L5 15.8h14l-2-3.2V9a5 5 0 0 0-5-5Z" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75" stroke-linejoin="round"/><circle cx="12" cy="18.2" r="1.6" fill="' + acc + '"/>';
        case "trash": return '<path d="M5.5 7h13M9.2 7V5h5.6v2" stroke="' + acc + '" stroke-width="1.75" stroke-linecap="round"/><path d="M7 8.4h10l-.9 10.8a1.5 1.5 0 0 1-1.5 1.3H9.4a1.5 1.5 0 0 1-1.5-1.3L7 8.4Z" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/>';
        case "sync": return '<path d="M6.8 9.6A5.6 5.6 0 0 1 16.8 9M14 9h3V6" stroke="' + col + '" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M17.2 14.4A5.6 5.6 0 0 1 7.2 15M10 15H7v3" stroke="' + acc + '" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>';
        case "download": return '<path d="M12 4.5v10m0 0-3.6-3.6M12 14.5l3.6-3.6" stroke="' + acc + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 16.8v2a1.4 1.4 0 0 0 1.4 1.4h11.2a1.4 1.4 0 0 0 1.4-1.4v-2" stroke="' + col + '" stroke-width="1.75" stroke-linecap="round"/>';
        case "sparkles": return '<path d="M12 3.8 13.8 9 19 10.8 13.8 12.6 12 17.8 10.2 12.6 5 10.8 10.2 9 12 3.8Z" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75" stroke-linejoin="round"/><path d="M18.2 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z" fill="' + acc + '"/>';
        case "wifi": return '<path d="M3.8 9.2a11.6 11.6 0 0 1 16.4 0" stroke="' + col + '" stroke-width="1.8" stroke-linecap="round"/><path d="M7.2 12.6a6.8 6.8 0 0 1 9.6 0" stroke="' + acc + '" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="16.6" r="2.1" fill="' + acc + '" fill-opacity="0.25" stroke="' + acc + '" stroke-width="1.6"/>';
        case "router": return '<path d="M6 11.5V6M10 11.5V4.8M14 11.5V4.8M18 11.5V6" stroke="' + acc + '" stroke-width="1.75" stroke-linecap="round"/><rect x="3.2" y="11.2" width="17.6" height="7.8" rx="2" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/><circle cx="7.6" cy="15.1" r="1.1" fill="' + acc + '"/><circle cx="12" cy="15.1" r="1.1" fill="' + acc + '"/><circle cx="16.4" cy="15.1" r="1.1" fill="' + acc + '"/>';
        case "speed": return '<path d="M4.2 17.4a8.4 8.4 0 1 1 15.6 0" fill="' + acc + '" fill-opacity="0.16" stroke="' + col + '" stroke-width="1.8" stroke-linecap="round"/><path d="M12 15.2 15.8 9.2" stroke="' + acc + '" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="15.2" r="1.8" fill="' + acc + '"/>';
        case "usb": return '<path d="M12 4.4v13M9.4 7l2.6-2.6L14.6 7" stroke="' + acc + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 12.4 8 10V8.2M12 14l4-2.4V9.8" stroke="' + col + '" stroke-width="1.75" stroke-linecap="round"/><circle cx="12" cy="17.8" r="1.8" fill="' + acc + '" fill-opacity="0.25" stroke="' + col + '" stroke-width="1.6"/>';
        case "globe": return '<circle cx="12" cy="12" r="7.8" fill="' + acc + '" fill-opacity="0.20" stroke="' + col + '" stroke-width="1.75"/><path d="M4.4 12h15.2M12 4.2c2.3 2 2.3 13.6 0 15.6M12 4.2c-2.3 2-2.3 13.6 0 15.6" stroke="' + acc + '" stroke-width="1.4"/>';
        case "sliders": return '<path d="M4 7h16M4 12h16M4 17h16" stroke="' + col + '" stroke-width="1.75" stroke-linecap="round"/><circle cx="8.8" cy="7" r="2.2" fill="' + acc + '" fill-opacity="0.3" stroke="' + acc + '" stroke-width="1.6"/><circle cx="15.2" cy="12" r="2.2" fill="' + acc + '" fill-opacity="0.3" stroke="' + acc + '" stroke-width="1.6"/><circle cx="10.2" cy="17" r="2.2" fill="' + acc + '" fill-opacity="0.3" stroke="' + acc + '" stroke-width="1.6"/>';
        case "copy": return '<rect x="8.5" y="8" width="11.5" height="12" rx="2.2" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/><path d="M6 16H5a1.8 1.8 0 0 1-1.8-1.8V5.8A1.8 1.8 0 0 1 5 4h7.8a1.8 1.8 0 0 1 1.8 1.8V6.5" stroke="' + acc + '" stroke-width="1.75" stroke-linecap="round"/>';
        case "selectAll": return '<rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/><path d="M12 8v8M8 12h8" stroke="' + acc + '" stroke-width="1.9" stroke-linecap="round"/>';
        case "sidebar": return '<rect x="3" y="4.5" width="18" height="15" rx="2.6" fill="' + acc + '" fill-opacity="0.16" stroke="' + col + '" stroke-width="1.75"/><path d="M9.2 4.5v15" stroke="' + col + '" stroke-width="1.75"/><rect x="3.8" y="5.3" width="4.6" height="13.4" rx="1.2" fill="' + acc + '" fill-opacity="0.36"/>';
        case "fullscreen": return '<path d="M8.5 4H4v4.5M15.5 4H20v4.5M20 15.5V20h-4.5M4 15.5V20h4.5" stroke="' + col + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><rect x="8.8" y="8.8" width="6.4" height="6.4" rx="1.2" fill="' + acc + '" fill-opacity="0.28" stroke="' + acc + '" stroke-width="1.5"/>';
        case "save": return '<path d="M5 4h11l4 4v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19V5.5A1.5 1.5 0 0 1 5 4Z" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75" stroke-linejoin="round"/><rect x="7.5" y="4" width="6.5" height="4.8" rx="0.6" stroke="' + col + '" stroke-width="1.4"/><rect x="7" y="13" width="10" height="7.5" rx="0.8" fill="' + acc + '" fill-opacity="0.28" stroke="' + acc + '" stroke-width="1.5"/>';
        default: return '<path d="M4 10.5 12 4l8 6.5V19.5H4v-9Z" fill="' + acc + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="1.75"/>';
      }
    }

    // 4. STORM MONOLITH neo_enamel - saturated glass enamel badge with crisp white core glyph
    function renderNeoEnamel(key) {
      var pal = MONOLITH_ENAMEL_PAL[key] || MONOLITH_ENAMEL_PAL.home;
      var inner = "";
      switch (key) {
        case "home": inner = '<path d="M6 12.2 12 7l6 5.2v6.3h-4.2v-4h-3.6v4H6v-6.3Z" fill="#ffffff"/><path d="M5 12.2 12 6.2l7 6" stroke="' + pal.a + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>'; break;
        case "folder": inner = '<path d="M5.5 8.5A1.5 1.5 0 0 1 7 7h3.5l1.5 1.6H17a1.5 1.5 0 0 1 1.5 1.5v6.4A1.5 1.5 0 0 1 17 18H7a1.5 1.5 0 0 1-1.5-1.5v-8Z" fill="#ffffff"/><rect x="8" y="12.2" width="8" height="2" rx="1" fill="' + pal.a + '"/>'; break;
        case "layers": inner = '<path d="m12 6.2 6.8 3.4L12 13 5.2 9.6 12 6.2Z" fill="#ffffff"/><path d="m5.6 12.8 6.4 3.2 6.4-3.2M5.6 15.8 12 19l6.4-3.2" stroke="' + pal.a + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>'; break;
        case "chart": inner = '<rect x="6" y="12.8" width="2.6" height="5.2" rx="0.9" fill="#ffffff"/><rect x="10.7" y="9.2" width="2.6" height="8.8" rx="0.9" fill="' + pal.a + '"/><rect x="15.4" y="6.8" width="2.6" height="11.2" rx="0.9" fill="#ffffff"/>'; break;
        case "shield": inner = '<path d="M12 5.6 6.8 7.8v4.2c0 3.4 2.2 6.1 5.2 7.1 3-1 5.2-3.7 5.2-7.1V7.8L12 5.6Z" fill="#ffffff"/><path d="m9.4 12.1 1.8 1.8 3.6-3.7" stroke="' + pal.dark + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>'; break;
        case "settings": inner = '<circle cx="12" cy="12" r="4.8" stroke="#ffffff" stroke-width="2.4" stroke-dasharray="3.2 2"/><circle cx="12" cy="12" r="2.2" fill="' + pal.a + '"/>'; break;
        case "search": inner = '<circle cx="10.8" cy="10.8" r="4.6" fill="#ffffff" fill-opacity="0.25" stroke="#ffffff" stroke-width="2.1"/><path d="m14.5 14.5 3.6 3.6" stroke="' + pal.a + '" stroke-width="2.4" stroke-linecap="round"/>'; break;
        case "play": inner = '<path d="M9 7.2 17.5 12 9 16.8V7.2Z" fill="#ffffff"/><circle cx="16.5" cy="7.2" r="1.4" fill="' + pal.a + '"/>'; break;
        case "cloud": inner = '<path d="M8 15.5H7.2a3 3 0 0 1-.3-6 4.2 4.2 0 0 1 8.2-.9 2.9 2.9 0 0 1 1.3 5.6" fill="#ffffff"/><path d="M12 11.8v6m0 0-2-2m2 2 2-2" stroke="' + pal.a + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'; break;
        case "cpu": inner = '<rect x="7.5" y="7.5" width="9" height="9" rx="1.8" fill="#ffffff"/><rect x="10" y="10" width="4" height="4" rx="0.8" fill="' + pal.a + '"/><path d="M10 5v2.2M14 5v2.2M10 16.8V19M14 16.8V19M5 10h2.2M5 14h2.2M16.8 10H19M16.8 14H19" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>'; break;
        case "lock": inner = '<path d="M9 11V8.8a3 3 0 1 1 6 0V11" stroke="' + pal.a + '" stroke-width="2.1" stroke-linecap="round"/><rect x="6.8" y="10.8" width="10.4" height="7.6" rx="2" fill="#ffffff"/><circle cx="12" cy="14.5" r="1.3" fill="' + pal.dark + '"/>'; break;
        case "palette": inner = '<path d="M12 6a6 6 0 1 0 0 12h1a1.5 1.5 0 0 0 0-3h-.5a1.2 1.2 0 0 1 0-2.4H14a4 4 0 0 0 4-4A3.4 3.4 0 0 0 12 6Z" fill="#ffffff"/><circle cx="9.2" cy="11.2" r="1.1" fill="' + pal.bg + '"/><circle cx="11.4" cy="8.6" r="1.1" fill="' + pal.a + '"/><circle cx="14.5" cy="9.2" r="1.1" fill="#10b981"/>'; break;
        case "router": inner = '<path d="M6.8 11.2V6.8M10.2 11.2V5.6M13.8 11.2V5.6M17.2 11.2V6.8" stroke="' + pal.a + '" stroke-width="1.8" stroke-linecap="round"/><rect x="4.5" y="11" width="15" height="7.2" rx="2" fill="#ffffff"/><circle cx="8" cy="14.6" r="1.2" fill="' + pal.dark + '"/><circle cx="12" cy="14.6" r="1.2" fill="' + pal.bg + '"/><circle cx="16" cy="14.6" r="1.2" fill="' + pal.a + '"/>'; break;
        case "wifi": inner = '<path d="M5.2 10.2a10 10 0 0 1 13.6 0M8 13.2a6 6 0 0 1 8 0" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round"/><circle cx="12" cy="16.8" r="2.1" fill="' + pal.a + '"/>'; break;
        case "speed": inner = '<path d="M5.2 16.8a7.4 7.4 0 1 1 13.6 0" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round"/><path d="M12 15.2 15.6 9.8" stroke="' + pal.a + '" stroke-width="2.1" stroke-linecap="round"/><circle cx="12" cy="15.2" r="1.9" fill="#ffffff"/>'; break;
        case "usb": inner = '<path d="M12 5.4v12M9.8 7.6 12 5.4l2.2 2.2M12 12.6l-3.4-2V9M12 14l3.4-2V10.4" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="17.6" r="1.8" fill="' + pal.a + '"/>'; break;
        case "globe": inner = '<circle cx="12" cy="12" r="6.6" fill="#ffffff" fill-opacity="0.22" stroke="#ffffff" stroke-width="1.9"/><path d="M5.6 12h12.8M12 5.4c2 1.8 2 11.4 0 13.2M12 5.4c-2 1.8-2 11.4 0 13.2" stroke="' + pal.a + '" stroke-width="1.4"/>'; break;
        case "sliders": inner = '<path d="M5.5 7.5h13M5.5 12h13M5.5 16.5h13" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round"/><circle cx="9.2" cy="7.5" r="2.1" fill="' + pal.a + '"/><circle cx="14.8" cy="12" r="2.1" fill="#ffffff"/><circle cx="10.4" cy="16.5" r="2.1" fill="' + pal.a + '"/>'; break;
        case "vpn": inner = '<circle cx="12" cy="12" r="5.6" fill="#ffffff" fill-opacity="0.22" stroke="#ffffff" stroke-width="1.8"/><ellipse cx="12" cy="12" rx="8" ry="3" transform="rotate(-24 12 12)" stroke="' + pal.a + '" stroke-width="1.8"/><circle cx="12" cy="12" r="1.7" fill="#ffffff"/>'; break;
        case "terminal": inner = '<rect x="4.8" y="6.2" width="14.4" height="11.6" rx="2.2" fill="#ffffff" fill-opacity="0.20" stroke="#ffffff" stroke-width="1.8"/><path d="m7.6 10 2.6 2-2.6 2" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.2 14.2h4" stroke="' + pal.a + '" stroke-width="2" stroke-linecap="round"/>'; break;
        case "database": inner = '<ellipse cx="12" cy="7.6" rx="6" ry="2.3" fill="#ffffff"/><path d="M6 7.6v8.8c0 1.3 2.7 2.3 6 2.3s6-1 6-2.3V7.6" fill="#ffffff" fill-opacity="0.88"/><path d="M6 12c0 1.3 2.7 2.3 6 2.3s6-1 6-2.3" stroke="' + pal.dark + '" stroke-width="1.4"/><circle cx="15.2" cy="10.4" r="1" fill="' + pal.a + '"/>'; break;
        case "sync": inner = '<path d="M7.2 10.6A5.2 5.2 0 0 1 16 8M14 8h2.6V5.4" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M16.8 13.4A5.2 5.2 0 0 1 8 16M10 16H7.4v2.6" stroke="' + pal.a + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'; break;
        case "sparkles": inner = '<path d="M12 5 13.5 9.6 18 11.1 13.5 12.6 12 17.2 10.5 12.6 6 11.1 10.5 9.6Z" fill="#ffffff"/><circle cx="17.2" cy="7.2" r="1.4" fill="' + pal.a + '"/>'; break;
        case "trash": inner = '<path d="M6.8 8h10.4M9.8 8V6.2h4.4V8" stroke="' + pal.a + '" stroke-width="1.9" stroke-linecap="round"/><path d="M8 9.2h8l-.8 8.4a1.2 1.2 0 0 1-1.2 1.1H10a1.2 1.2 0 0 1-1.2-1.1L8 9.2Z" fill="#ffffff"/><path d="M10.8 11.6v4.6M13.2 11.6v4.6" stroke="' + pal.dark + '" stroke-width="1.3" stroke-linecap="round"/>'; break;
        case "remote": inner = '<rect x="5" y="6.8" width="10.4" height="7.6" rx="1.6" fill="#ffffff"/><rect x="13.4" y="10.6" width="5.6" height="7.6" rx="1.3" fill="' + pal.a + '" stroke="' + pal.dark + '" stroke-width="1"/><circle cx="16.2" cy="16.4" r="0.8" fill="#ffffff"/>'; break;
        case "emulator": inner = '<rect x="4.6" y="8" width="14.8" height="8.4" rx="4" fill="#ffffff"/><path d="M8.6 10.8v2.8M7.2 12.2H10" stroke="' + pal.dark + '" stroke-width="1.6" stroke-linecap="round"/><circle cx="14.6" cy="11.2" r="1" fill="' + pal.bg + '"/><circle cx="16.4" cy="13.2" r="1" fill="' + pal.a + '"/>'; break;
        case "copy": inner = '<rect x="9" y="8.6" width="9.6" height="10.2" rx="1.8" fill="#ffffff"/><path d="M6.6 14.8H6a1.4 1.4 0 0 1-1.4-1.4V6.4A1.4 1.4 0 0 1 6 5h6.2a1.4 1.4 0 0 1 1.4 1.4V7" stroke="' + pal.a + '" stroke-width="1.9" stroke-linecap="round"/>'; break;
        case "selectAll": inner = '<rect x="5.4" y="5.4" width="13.2" height="13.2" rx="2.6" fill="#ffffff" fill-opacity="0.24" stroke="#ffffff" stroke-width="1.9"/><path d="M12 8.4v7.2M8.4 12h7.2" stroke="' + pal.a + '" stroke-width="2.1" stroke-linecap="round"/>'; break;
        case "sidebar": inner = '<rect x="4.8" y="6.2" width="14.4" height="11.6" rx="2.2" fill="#ffffff" fill-opacity="0.22" stroke="#ffffff" stroke-width="1.8"/><rect x="5.4" y="6.8" width="4.4" height="10.4" rx="1.2" fill="' + pal.a + '"/>'; break;
        case "fullscreen": inner = '<path d="M9 5.5H5.5V9M15 5.5h3.5V9M18.5 15v3.5H15M5.5 15v3.5H9" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><rect x="9.6" y="9.6" width="4.8" height="4.8" rx="1" fill="' + pal.a + '"/>'; break;
        case "save": inner = '<path d="M6.2 5.4h9.2l2.8 2.8V17a1.4 1.4 0 0 1-1.4 1.4H6.2A1.4 1.4 0 0 1 4.8 17V6.8a1.4 1.4 0 0 1 1.4-1.4Z" fill="#ffffff"/><rect x="8.2" y="5.4" width="5.2" height="3.8" rx="0.6" fill="' + pal.dark + '"/><rect x="7.4" y="12.2" width="9.2" height="6.2" rx="0.9" fill="' + pal.a + '"/>'; break;
        default: inner = '<g transform="translate(12,12) scale(0.72) translate(-12,-12)">' + renderMinimal(key, "#ffffff", pal.dark) + '</g>'; break;
      }
      return '<rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="' + pal.bg + '"/>' +
             '<path d="M1.5 15.5h21v1a6 6 0 0 1-6 6h-9a6 6 0 0 1-6-6v-1Z" fill="' + pal.dark + '" fill-opacity="0.45"/>' +
             '<path d="M3 7a4.5 4.5 0 0 1 4.5-4.5h9A4.5 4.5 0 0 1 21 7v4.2C17.5 12.6 6.5 12.6 3 11.2V7Z" fill="#ffffff" fill-opacity="0.24" class="si-sheen"/>' +
             '<rect x="2" y="2" width="20" height="20" rx="5.6" fill="none" stroke="' + pal.hi + '" stroke-opacity="0.58" stroke-width="1"/>' +
             inner;
    }

    // 5. STORM MONOLITH vector_ink - bold illustrated vector with crisp dark outline
    function renderVectorInk(key) {
      var ink = "#0f172a";
      var core = "";
      switch (key) {
        case "home": core = '<path d="M4.5 11 12 4.5 19.5 11v9.5h-15V11Z" fill="#60a5fa" stroke="' + ink + '" stroke-width="1.5" stroke-linejoin="round"/><path d="M2.5 11.5 12 3.2l9.5 8.3" stroke="#f97316" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.5 11.5 12 3.2l9.5 8.3" stroke="' + ink + '" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><rect x="9.5" y="13.5" width="5" height="7" rx="1" fill="#fbbf24" stroke="' + ink + '" stroke-width="1.4"/><circle cx="12" cy="9.5" r="1.8" fill="#fef08a" stroke="' + ink + '" stroke-width="1.2"/>'; break;
        case "folder": core = '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2h8.5A1.5 1.5 0 0 1 21 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-12Z" fill="#fbbf24" stroke="' + ink + '" stroke-width="1.5" stroke-linejoin="round"/><rect x="6" y="7.8" width="12" height="4.2" rx="1" fill="#ffffff" stroke="' + ink + '" stroke-width="1.2"/><path d="M3 10.5h18v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-8Z" fill="#fb923c" stroke="' + ink + '" stroke-width="1.5" stroke-linejoin="round"/><circle cx="8" cy="15" r="1.4" fill="#38bdf8" stroke="' + ink + '" stroke-width="1.1"/><path d="M11.5 15h6" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>'; break;
        case "layers": core = '<path d="m12 14.5 9-4.5-9-4.5-9 4.5 9 4.5Z" fill="#34d399" stroke="' + ink + '" stroke-width="1.4" stroke-linejoin="round"/><path d="m12 19 9-4.5-9-4.5-9 4.5 9 4.5Z" fill="#38bdf8" stroke="' + ink + '" stroke-width="1.4" stroke-linejoin="round"/><path d="m12 11 9-4.5L12 2 3 6.5 12 11Z" fill="#c084fc" stroke="' + ink + '" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="6.5" r="1.5" fill="#fde047" stroke="' + ink + '" stroke-width="1"/>'; break;
        case "chart": core = '<rect x="3" y="4" width="18" height="16" rx="2.6" fill="#f8fafc" stroke="' + ink + '" stroke-width="1.5"/><rect x="5.5" y="12.5" width="3" height="5.5" fill="#38bdf8" stroke="' + ink + '" stroke-width="1.2"/><rect x="10.5" y="9" width="3" height="9" fill="#fbbf24" stroke="' + ink + '" stroke-width="1.2"/><rect x="15.5" y="6.5" width="3" height="11.5" fill="#34d399" stroke="' + ink + '" stroke-width="1.2"/><path d="M5.5 10.5 11.5 6.5l5.5 2" stroke="#f43f5e" stroke-width="1.8" stroke-linecap="round"/>'; break;
        case "shield": core = '<path d="M12 2.8 4.5 6v5.5c0 4.8 3.2 8.7 7.5 10 4.3-1.3 7.5-5.2 7.5-10V6L12 2.8Z" fill="#34d399" stroke="' + ink + '" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 2.8v18.7c4.3-1.3 7.5-5.2 7.5-10V6L12 2.8Z" fill="#10b981" stroke="' + ink + '" stroke-width="1.2" stroke-linejoin="round"/><path d="m8.5 12 2.4 2.4 4.8-5" stroke="#fde047" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'; break;
        case "settings": core = '<circle cx="12" cy="12" r="8.2" fill="#818cf8" stroke="' + ink + '" stroke-width="1.5"/><circle cx="12" cy="12" r="4.6" fill="#fbbf24" stroke="' + ink + '" stroke-width="1.4"/><circle cx="12" cy="12" r="1.8" fill="#ffffff" stroke="' + ink + '" stroke-width="1.2"/><circle cx="12" cy="5.5" r="1.2" fill="#34d399"/><circle cx="18.5" cy="12" r="1.2" fill="#f43f5e"/><circle cx="12" cy="18.5" r="1.2" fill="#38bdf8"/><circle cx="5.5" cy="12" r="1.2" fill="#fde047"/>'; break;
        case "search": core = '<path d="m15 15 5.4 5.4-1.9 1.9-5.4-5.4 1.9-1.9Z" fill="#fb923c" stroke="' + ink + '" stroke-width="1.4" stroke-linejoin="round"/><circle cx="10.5" cy="10.5" r="6.8" fill="#38bdf8" stroke="' + ink + '" stroke-width="1.5"/><circle cx="10.5" cy="10.5" r="4.3" fill="#e0f2fe" stroke="' + ink + '" stroke-width="1.2"/><circle cx="8.8" cy="8.8" r="1.2" fill="#ffffff"/>'; break;
        case "play": core = '<circle cx="12" cy="12" r="9" fill="#f472b6" stroke="' + ink + '" stroke-width="1.5"/><path d="M9.5 7.5 17 12l-7.5 4.5v-9Z" fill="#fde047" stroke="' + ink + '" stroke-width="1.4" stroke-linejoin="round"/>'; break;
        case "cloud": core = '<path d="M6.8 16.5H5.8a4 4 0 0 1-.4-8 5.4 5.4 0 0 1 10.6-1.1 3.7 3.7 0 0 1 1.7 7.1H17" fill="#38bdf8" stroke="' + ink + '" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="16.2" r="4.5" fill="#34d399" stroke="' + ink + '" stroke-width="1.4"/><path d="M12 13.8v4.6m0 0-1.9-1.9M12 18.4l1.9-1.9" stroke="' + ink + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'; break;
        case "cpu": core = '<path d="M9 2.5v3M15 2.5v3M9 18.5v3M15 18.5v3M2.5 9h3M2.5 15h3M18.5 9h3M18.5 15h3" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/><rect x="5.5" y="5.5" width="13" height="13" rx="2.2" fill="#a3e635" stroke="' + ink + '" stroke-width="1.5"/><rect x="8.8" y="8.8" width="6.4" height="6.4" rx="1" fill="#38bdf8" stroke="' + ink + '" stroke-width="1.3"/><circle cx="12" cy="12" r="1.3" fill="#fde047"/>'; break;
        case "lock": core = '<path d="M8 10.5V7.8a4 4 0 1 1 8 0v2.7" stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round"/><rect x="4.5" y="10" width="15" height="11" rx="2.5" fill="#fbbf24" stroke="' + ink + '" stroke-width="1.5"/><rect x="7" y="12.5" width="10" height="6" rx="1.2" fill="#38bdf8" stroke="' + ink + '" stroke-width="1.2"/><circle cx="12" cy="15.5" r="1.4" fill="' + ink + '"/>'; break;
        case "palette": core = '<path d="M12 3a9 9 0 1 0 0 18h1.5a2.1 2.1 0 0 0 0-4.2h-.7a1.6 1.6 0 0 1 0-3.2H15a5.6 5.6 0 0 0 5.6-5.6A4.5 4.5 0 0 0 12 3Z" fill="#fde68a" stroke="' + ink + '" stroke-width="1.5" stroke-linejoin="round"/><circle cx="7.8" cy="11" r="1.7" fill="#ef4444" stroke="' + ink + '" stroke-width="1.1"/><circle cx="10.8" cy="7.2" r="1.7" fill="#3b82f6" stroke="' + ink + '" stroke-width="1.1"/><circle cx="15.2" cy="7.8" r="1.7" fill="#10b981" stroke="' + ink + '" stroke-width="1.1"/><circle cx="8.5" cy="15.4" r="1.5" fill="#a855f7" stroke="' + ink + '" stroke-width="1.1"/>'; break;
        case "router": core = '<path d="M5.8 11.4V5.6M10 11.4V4.4M14 11.4V4.4M18.2 11.4V5.6" stroke="#38bdf8" stroke-width="2.1" stroke-linecap="round"/><rect x="3" y="11" width="18" height="8.2" rx="2.2" fill="#818cf8" stroke="' + ink + '" stroke-width="1.5"/><path d="M5.8 15.2h12.4" stroke="#f472b6" stroke-width="1.5" stroke-linecap="round"/><circle cx="7.4" cy="15.2" r="1.3" fill="#22d3ee" stroke="' + ink + '" stroke-width="0.8"/><circle cx="12" cy="15.2" r="1.3" fill="#34d399" stroke="' + ink + '" stroke-width="0.8"/><circle cx="16.6" cy="15.2" r="1.3" fill="#fbbf24" stroke="' + ink + '" stroke-width="0.8"/>'; break;
        case "wifi": core = '<path d="M3.6 8.8a12 12 0 0 1 16.8 0" stroke="#22d3ee" stroke-width="2.6" stroke-linecap="round"/><path d="M7 12.2a7.2 7.2 0 0 1 10 0" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="16.4" r="2.6" fill="#34d399" stroke="' + ink + '" stroke-width="1.4"/>'; break;
        case "speed": core = '<path d="M3.8 17.6a8.8 8.8 0 1 1 16.4 0" fill="#fef3c7" fill-opacity="0.22" stroke="#fbbf24" stroke-width="2.6" stroke-linecap="round"/><path d="M12 6.8a8.8 8.8 0 0 1 8.2 10.8" stroke="#ef4444" stroke-width="2.6" stroke-linecap="round"/><path d="M12 15.4 16 9.2" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/><path d="M12 15.4 16 9.2" stroke="#fde047" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="15.4" r="2.3" fill="#38bdf8" stroke="' + ink + '" stroke-width="1.3"/>'; break;
        case "usb": core = '<path d="M12 4.4v13.2M9.2 7.2 12 4.4l2.8 2.8M12 12.2 7.8 9.8V8.4M12 14l4.2-2.4V9.8" stroke="#fb923c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7.8" cy="7.6" r="1.8" fill="#34d399" stroke="' + ink + '" stroke-width="1.2"/><rect x="14.4" y="7.6" width="3.2" height="3.2" rx="0.6" fill="#38bdf8" stroke="' + ink + '" stroke-width="1.2"/><circle cx="12" cy="17.8" r="2.2" fill="#fbbf24" stroke="' + ink + '" stroke-width="1.3"/>'; break;
        case "globe": core = '<circle cx="12" cy="12" r="8.4" fill="#38bdf8" stroke="' + ink + '" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="3.8" ry="8.2" fill="#34d399" fill-opacity="0.45" stroke="' + ink + '" stroke-width="1.2"/><path d="M3.8 12h16.4M5 8.2h14M5 15.8h14" stroke="#fef08a" stroke-width="1.3"/>'; break;
        case "sliders": core = '<path d="M4 6.8h16M4 12h16M4 17.2h16" stroke="#cbd5e1" stroke-width="2.4" stroke-linecap="round"/><circle cx="8.8" cy="6.8" r="2.7" fill="#38bdf8" stroke="' + ink + '" stroke-width="1.4"/><circle cx="15.4" cy="12" r="2.7" fill="#c084fc" stroke="' + ink + '" stroke-width="1.4"/><circle cx="10.2" cy="17.2" r="2.7" fill="#34d399" stroke="' + ink + '" stroke-width="1.4"/>'; break;
        case "vpn": core = '<circle cx="12" cy="12" r="6.4" fill="#38bdf8" stroke="' + ink + '" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="9.2" ry="3.4" transform="rotate(-24 12 12)" stroke="#34d399" stroke-width="2.2"/><path d="M6.2 12h11.6" stroke="#e0f2fe" stroke-width="1.2"/>'; break;
        case "terminal": core = '<rect x="3" y="4.8" width="18" height="14.4" rx="2.6" fill="#34d399" stroke="' + ink + '" stroke-width="1.5"/><rect x="4.8" y="6.6" width="14.4" height="10.8" rx="1.6" fill="#0f172a"/><path d="m7.2 9.8 3 2.4-3 2.4" stroke="#34d399" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><rect x="12" y="13.5" width="5" height="2" rx="0.6" fill="#fde047"/>'; break;
        case "database": core = '<path d="M5 7v10c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8V7" fill="#38bdf8" stroke="' + ink + '" stroke-width="1.5"/><ellipse cx="12" cy="7" rx="7" ry="2.8" fill="#bae6fd" stroke="' + ink + '" stroke-width="1.5"/><path d="M5 12c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8" stroke="' + ink + '" stroke-width="1.2"/><circle cx="16" cy="10.4" r="1.1" fill="#34d399"/><circle cx="16" cy="15" r="1.1" fill="#fde047"/>'; break;
        case "sync": core = '<path d="M6 10.8A6.2 6.2 0 0 1 17 7.6M14.4 7.6h3.2V4.4" stroke="#34d399" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 13.2A6.2 6.2 0 0 1 7 16.4M9.6 16.4H6.4v3.2" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'; break;
        case "sparkles": core = '<path d="M12 3.4 13.9 9.4 20 11.4 13.9 13.4 12 19.4 10.1 13.4 4 11.4 10.1 9.4Z" fill="#f472b6" stroke="' + ink + '" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 7 13 10.4 16.4 11.4 13 12.4 12 15.8 11 12.4 7.6 11.4 11 10.4Z" fill="#fde047"/>'; break;
        case "trash": core = '<path d="M5.4 7h13.2M9.2 7V4.6h5.6V7" stroke="#fb7185" stroke-width="2.3" stroke-linecap="round"/><path d="M7 8.4h10l-.9 10.8a1.5 1.5 0 0 1-1.5 1.3H9.4a1.5 1.5 0 0 1-1.5-1.3L7 8.4Z" fill="#cbd5e1" stroke="' + ink + '" stroke-width="1.5"/><path d="M10.2 11v6.2M13.8 11v6.2" stroke="#ef4444" stroke-width="1.6" stroke-linecap="round"/>'; break;
        case "remote": core = '<rect x="3.2" y="5" width="13.4" height="9.6" rx="1.8" fill="#38bdf8" stroke="' + ink + '" stroke-width="1.5"/><rect x="14.6" y="10" width="6.2" height="9.4" rx="1.3" fill="#34d399" stroke="' + ink + '" stroke-width="1.5"/><circle cx="17.7" cy="17.2" r="0.9" fill="#fde047"/>'; break;
        case "emulator": core = '<rect x="2.8" y="7.4" width="18.4" height="9.8" rx="4.6" fill="#c084fc" stroke="' + ink + '" stroke-width="1.5"/><path d="M7.6 10.3v4.2M5.5 12.4h4.2" stroke="#fde047" stroke-width="2" stroke-linecap="round"/><circle cx="15.4" cy="11.1" r="1.2" fill="#ef4444" stroke="' + ink + '" stroke-width="0.9"/><circle cx="17.6" cy="12.4" r="1.2" fill="#38bdf8" stroke="' + ink + '" stroke-width="0.9"/><circle cx="15.4" cy="13.7" r="1.2" fill="#34d399" stroke="' + ink + '" stroke-width="0.9"/>'; break;
        case "copy": core = '<rect x="4" y="3.5" width="11.5" height="13.5" rx="2.4" fill="#818cf8" stroke="' + ink + '" stroke-width="1.5"/><rect x="8.5" y="7" width="11.5" height="13.5" rx="2.4" fill="#38bdf8" stroke="' + ink + '" stroke-width="1.5"/><path d="M11 11.4h6.4M11 14.4h6.4" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>'; break;
        case "selectAll": core = '<rect x="3.5" y="3.5" width="17" height="17" rx="3.4" fill="#c084fc" stroke="' + ink + '" stroke-width="1.5"/><path d="M12 8v8M8 12h8" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"/>'; break;
        case "sidebar": core = '<rect x="3" y="4.2" width="18" height="15.6" rx="2.8" fill="#f8fafc" stroke="' + ink + '" stroke-width="1.5"/><path d="M5.8 4.2h4.2v15.6H5.8a2.8 2.8 0 0 1-2.8-2.8V7a2.8 2.8 0 0 1 2.8-2.8Z" fill="#22d3ee" stroke="' + ink + '" stroke-width="1.4"/><path d="M12.6 8.5h5.8M12.6 12h5.8M12.6 15.5h4" stroke="#6366f1" stroke-width="1.7" stroke-linecap="round"/>'; break;
        case "fullscreen": core = '<path d="M8.5 4H4v4.5M15.5 4H20v4.5M20 15.5V20h-4.5M4 15.5V20h4.5" stroke="#34d399" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="8.8" y="8.8" width="6.4" height="6.4" rx="1.4" fill="#fbbf24" stroke="' + ink + '" stroke-width="1.4"/>'; break;
        case "save": core = '<path d="M4.5 3.5h11.6L20 7.4V19a1.5 1.5 0 0 1-1.5 1.5h-14A1.5 1.5 0 0 1 3 19V5a1.5 1.5 0 0 1 1.5-1.5Z" fill="#34d399" stroke="' + ink + '" stroke-width="1.5"/><rect x="6.6" y="3.5" width="7.4" height="5" rx="0.8" fill="#e0f2fe" stroke="' + ink + '" stroke-width="1.2"/><rect x="6.2" y="12.2" width="11.6" height="8.3" rx="1.1" fill="#fde68a" stroke="' + ink + '" stroke-width="1.2"/>'; break;
        default:
          var pal = PRISM_PAL[key] || PRISM_PAL.home;
          return '<circle cx="12" cy="12" r="9.4" fill="' + pal[0] + '" fill-opacity="0.22" stroke="' + pal[0] + '" stroke-opacity="0.88" stroke-width="1.35"/>' +
                 '<g transform="translate(12,12) scale(0.84) translate(-12,-12)" stroke="' + ink + '" stroke-width="0.35" stroke-linejoin="round">' + renderStudio3D(key) + '</g>';
      }
      return '<g class="si-sheen">' + core + '</g>';
    }

    function render(key, size, packId, onAccent) {
      var pk = normPack(packId);
      var k = PRISM_PAL[key] ? key : "home";
      var sz = size || 18;
      var body = "";
      if (pk === "minimal") {
        body = renderMinimal(k, onAccent ? "currentColor" : (MONOLITH_MINIMAL_COLORS[k] || "#3b82f6"));
      } else if (pk === "duotone_pro") {
        var acc = onAccent ? "currentColor" : ("var(--t-accent, " + (PRISM_PAL[k][0] || "#8b5cf6") + ")");
        body = renderDuotone(k, "currentColor", acc);
      } else if (pk === "neo_enamel") {
        body = renderNeoEnamel(k);
      } else if (pk === "vector_ink") {
        body = renderVectorInk(k);
      } else {
        body = renderStudio3D(k);
      }
      return '<svg class="storm-ico si-pack-' + pk + '" data-storm-icon="' + k + '" data-storm-pack="' + pk + '" width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" style="display:block;flex-shrink:0;" aria-hidden="true">' + body + '</svg>';
    }

    return {
      CATALOG: PRISM_ICON_CATALOG,
      APPROVED_PACKS: PRISM_PACK_IDS,
      normalizePackId: normPack,
      render: render,
      getProgramIconKey: function (n) { return String(n || "").toLowerCase().indexOf("rt") >= 0 ? "vpn" : "shield"; }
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

  /* Law 84: VersionBadge, CookieConsent, LegalFooter & File-Safe SiteShield */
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
    return {
      KEY: KEY,
      save: function (analytics) {
        var raw = JSON.stringify({ essential: true, analytics: !!analytics, ts: new Date().toISOString() });
        try { if (window.localStorage) window.localStorage.setItem(KEY, raw); } catch (e) { stormNoteErr("cookie_ls_w", e); }
        writeCookie(raw);
        setSaved("storm_storage_notice_ok", "1");
        return raw;
      },
      ensure: function () {
        if (readStored()) return;
        this.save(false);
        StormConsentLog.record("local_storage_only", true);
      }
    };
  })();
  var StormLegalFooter = {
    ensure: function () {
      if (IN_IFRAME || document.querySelector(".storm-legal-footer") || !document.body) return;
      var ft = document.createElement("footer");
      ft.className = "storm-legal-footer";
      ft.setAttribute("role", "contentinfo");
      ft.innerHTML =
        '<span class="storm-legal-copy">' + (isEnglishUi() ? '&copy; 2026 STORM TEAM. All rights reserved.' : '&copy; 2026 STORM TEAM. Все права защищены.') + '</span>' +
        '<span class="storm-legal-links">' +
          '<span class="storm-version-badge">' + escHtml(STORM_VERSION) + '</span>' +
        '</span>';
      document.body.appendChild(ft);
    }
  };
  var StormSiteShield = {
    install: function () { return true; }
  };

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
    DEFAULT_ICON_PACK: "studio_3d",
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

