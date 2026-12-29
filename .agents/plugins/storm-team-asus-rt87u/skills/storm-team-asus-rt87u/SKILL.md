---
name: storm-team-asus-rt87u
description: Проектный AAA-совет STORM TEAM v7.0 для STORM ASUS RT-87U (44 Master/Principal/Tier-1 специалистов, Rust-First по подтверждению, утвержденный дизайн STORM HYPER VELVET 2.0.0 + межпроектная сверка audit-design, 3-фазный цикл Audit->Build->Verify).
---

# STORM TEAM Project Council: STORM ASUS RT-87U (44 специалистов, Tier-1)

> **СТАНДАРТ КОМАНДЫ**: Все специалисты во всех 97 отдельных профильных командах (11 дивизионов) соответствуют исключительно высочайшему профессиональному уровню (Master / Principal / Tier-1), обладают безупречной репутацией, глубокой экспертизой, культурой речи и способностью выдавать результат мирового класса.

- **Архетип(ы)**: `os_firmware`
- **Стек**: `Docker, HTML/CSS Web UI, Python, TypeScript/JavaScript`
- **Баланс SoD**: `GOVERNANCE=8`, `AUTHOR=21`, `VERIFIER=13`, `OPS=2`
- **Кластер(ы) синергии**: Кластер C: Системные утилиты ОС, Сети/VPN/Прокси, Устройства и Оптимизация
- **Смежные продукты STORM**: STORM CONNECT, STORM LIMITS, STORM DRIVER, STORM RECOVERY, STORM KEYS, STORM WINDOS, STORM COMPUTER, STORM UGOOS AM9 PRO
- **Мастер-реестр**: `F:\STORM TEAM\` (v7.0, 11 дивизионов, 97 отдельных профильных команд, 426 ролей; каноническая беседа `bcb38095-c393-475d-ab88-9268f8d087c9`)

## Обязательные инварианты
1. **Стандарт Master / Principal / Tier-1**: каждый специалист работает на уровне мирового класса, с безупречной репутацией, культурой речи и проверяемыми фактами.
2. **Стратегия Rust-First (с обязательным подтверждением)**: целевой стек экосистемы - `Rust` (включая перевод решений с других движков), но переписывать существующий проект на Rust разрешено СТРОГО после явного подтверждения пользователя; без запроса продолжаем развивать текущий стек.
3. **Утвержденный дизайн `STORM HYPER VELVET 2.0.0` и межпроектная сверка** (`F:\STORM TEAM\standards\ECOSYSTEM_UNIFICATION.md`, `design_system_manifest.json`, `storm_hyper_velvet.css`, `storm_uniform_icon_grid.js`): `STORM AURORA FLUID NEXT` = компактность `HYPER COMPACT PRO` (`30px` контролы, `7px` радиус, `28px` статусбар) + выделение `VELVET NEUMORPH` + **тонкая `1px` видимая огранка полей** (`--f-width: 1px`), всегда **жирные названия полей и столбцов** (`.hv-field-label`), гармоничные цвета кнопок с единым белым текстом `#ffffff` (0 резких перепадов цвета текста), **0 сокращений** (`Синхронизация`, не `Синхр.`), **плитки иконок до 3 строк по полным словам с единым авторазмером**, уникальные многоцветные иконки `--ico-*` (`16x16..1024x1024`, Закон 61, 0 дублирования), 60-120 FPS (`prefers-reduced-motion`), 9 тем ALL CAPS, 13 акцентов, 11 шрифтов, 16 языков + RTL (`auto` ОС), установщик `STORM CONNECT`, Single-Instance, корректное `[X]`, память окон, версии без `v`. Обязательна межпроектная сверка `python "F:\STORM TEAM\tools\storm_team_cli.py" audit-design --projects <DIR_A> <DIR_B>`.
4. **Синергия программ** (`F:\STORM TEAM\standards\SYNERGY_MATRIX.md`): объединяй смежные сценарии и общие библиотеки/крейты с соседними продуктами STORM вместо дублирования.
5. **3-фазный AAA-цикл с Separation of Duties**: `Phase 1: Audit & Blueprint` -> `Phase 2: Build & Integrate (AUTHOR)` -> `Phase 3: Verify & Release Gate (VERIFIER + OPS)`. Автор никогда не закрывает свой собственный тикет.
6. **Тихий фон и лимиты**: `STORM_QA_SILENT_BG=1`, `BelowNormal`, >=1 свободное ядро ЦП, только ASCII `-` (`#2093`).

<!-- STORM_INOCULATION_START -->
## Активный реестр нулевого повтора ошибок (`G-ZERO-REPEAT-ERRORS`, epoch=24)
- **Безусловное Always-On подключение (`G-STORM-TEAM-ALWAYS-ON`) и 0 пропущенных находок (`G-ZERO-DROPPED-FINDINGS`)**: совет подключается при КАЖДЫХ изменениях; 100% находок `P0/P1/P2` закрываются и сверяются `verify-ledger --strict`.
- **Автономный цикл самопроверки (`G-AUTONOMOUS-SELF-VERIFY-LOOP`)**: до показа результата пользователю ОБЯЗАТЕЛЕН цикл `AUTHOR -> независимый VERIFIER -> verify-release --strict -> исправление -> повторная проверка` до `0 P0 / 0 P1 / 0 P2`.
- **Жесткий предрелизный гейт (`G-PRE-DELIVERY-HARD-GATE`)**: `python "F:\STORM TEAM\tools\storm_team_cli.py" verify-release --project-dir "<PROJECT_DIR>" [--ui-target "<URL_OR_HTML>"] [--test-cmd "<CMD>"] --strict`.
- **Запрет повтора исторических ошибок (обязательный чек-лист для каждого `AUTHOR` и `VERIFIER`)**:
  - `DEF-001` (`P0`, Law 71, `DRAG_DROP_PROMPT_WITHOUT_HANDLER`): Dead Drag-and-Drop prompt without working desktop/UIPI drop pipeline - Never display Drag-and-Drop invitation text without an end-to-end verified drop pipeline (standard + elevated UIPI + Leave/Drop overlay cleanup) or replace with honest 'Выберите файл'.
  - `DEF-002` (`P1`, Law 74 / Law 61, `MONOCHROME_UI_ICONS_VIOLATION`): Dropped P1/P2 specialist findings and monochrome SVG icon blind spot (P1-023 class) - Capture 100% of P0/P1/P2 audit findings via init-ledger, close 100% in Phase 2, require independent VERIFIER sign-off (verified_by != fixed_by), pass verify-ledger --strict, and enforce var(--ico-*) full-color SVGs.
  - `DEF-003` (`P0`, Law 72, `CHECKBOX_SHAPE_DRIFT_VIOLATION`): Drifted checkboxes, native scrollbars, and unbordered/uncentered tables - Enforce 1-to-1 STORM control parity across checkboxes, switches, radios, selects, sliders, both V+H scrollbars with themed corner, and gridlined tables with centered bold headers.
  - `DEF-004` (`P0`, Law 73, `BLOCK_OVERLAP_COLLISION`): Overlapping/zero-gap blocks, clipped panels, and corrupted Cyrillic font decode - Maintain >=6-10px inter-block clearance and run silent headless storm_ui_runtime_audit.py (--strict) checking DOM overlaps, zero-gaps, viewport/container clipping, and Cyrillic decode sanity.
  - `DEF-005` (`P0`, Law 75, `CARD_ERGONOMICS_VIOLATION`): Cramped fixed sidebar and card text-on-badge or button clipping collisions - Require comfortable desktop sidebar (>=224-272px) with bounded drag .sidebar-resizer + dblclick reset and organic card tiers verified live via storm_ui_runtime_audit.py.
  - `DEF-006` (`P0`, Law 76, `EXTERNAL_CDN_SCRIPT_DEPENDENCY`): Offline external CDN failure, middot leakage, capsule bloat, and indistinct light themes - Guarantee 100% offline self-contained assets (0 failed network requests, 0 console errors), 0 U+00B7 middots, <=8px UI radii, pure #000000/#ffffff Century Gothic contrast, and >=30 RGB separation across DAY/DREAM/CITY.
  - `DEF-007` (`P0`, Law 76, `COLLAPSED_SIDEBAR_CONTAINMENT_VIOLATION`): Collapsed icon-only sidebar chopped brand, glued label+value, button text bleed, and sidebar scrollbar - Enforce overflow-x:hidden and hide all non-icon brand/theme/status/button labels in collapsed sidebars (<=68px), check Range.getBoundingClientRect() text bleed on every button page-wide, and auto-probe collapsed state in headless Edge.
  - `DEF-008` (`P0`, Law 76, `UI_MATRIX_EXHAUSTIVE_SWEEP_VIOLATION`): Single-state happy-path QA missing mobile 390px overflow, alternate tab breaks, and ragged button grids - Run storm_ui_runtime_audit.py audit-matrix --strict across Desktop Expanded, Desktop Collapsed, clickable Tabs, Light+Dark Themes, and Mobile 390x844 with 0 console/network/overflow/geometry errors and SHA-256 visual proof screenshots.
  - `DEF-009` (`P0`, Law 76, `POPOVER_OCCLUDED_BY_FOREIGN_ELEMENT`): Dropdown or popover menu sliced or occluded by sibling toolbar/chip stacking context - Keep sticky header/filter toolbars strictly above sibling workspace shells (z-index >= 900) and open dropdowns/popovers at z-index >= 9500 (or body-portaled), verified live via elementFromPoint grid hit-testing in storm_ui_runtime_audit.py.
  - `DEF-010` (`P0`, Law 76, `EXCESSIVE_PILL_RADIUS_VIOLATION`): Bright solid selection drowning icons, selection/focus outline clipping, capsule pill radius >6px/>8px, fake web Snap Layouts, duplicate Settings/About, and unrequested gimmicks - Use soft translucent accent tint (color-mix 12% / rgba 0.12) + 1.5px solid var(--accent) + #000000/#ffffff text for all active selections (icons 100% visible, >=3-4px inner buffer so focus/selection borders never clip), enforce <=6px max radius on buttons/badges/chips/filters and <=8px on panels/modals (ban 999px/14px..24px/50% on rectangles), restrict window controls and Windows 11 Snap strictly to native desktop maximize buttons (never websites), keep Big Picture/Eco-Shader/UI Sound/decorative 3D PBR opt-in disabled by default, and never duplicate Settings/About modal triggers.
  - `DEF-011` (`P0`, Law 76, `HORIZONTAL_PAGE_OVERFLOW`): Mobile 390x844 table horizontal scroll, tabs/KPI edge overflow, text clipping, and bottom-nav overlap on pagination - Enforce 0px horizontal scroll on 390x844 (switch tables to responsive card/stacked layout on narrow screens), contain all tabs/KPI grids within 100% viewport width without text clipping, and add >=64px bottom clearance above mobile bottom navigation so pagination and actions are never overlapped.
  - `DEF-012` (`P0`, Law 76, `AMBIGUOUS_INLINE_TOGGLE_ROW_VIOLATION`): Chaotic ragged option button rows, unnecessary background canvas shaders, ambiguous inline multi-toggle rows, and redundant website footers - Use equal-column CSS Grids (.hyp-option-grid repeat(N, minmax(0, 1fr))) for all option button groups, remove background canvas shaders / Eco-shader / UI micro-sounds by default, wrap every toggle switch in its own bordered card (.hyp-switch-card with clear title + description + right-aligned switch), and remove redundant web page footers while keeping a clean ergonomic pagination bar.
  - `DEF-013` (`P0`, Law 76 + Ecosystem Unification Section 5, `ECOSYSTEM_PROFILE_EXPLICIT_USER_ONLY_AND_PURE_STORM_HUB`): Silent background ecosystem_profile.json theme hijack and non-STORM apps inside STORM Ecosystem Hub - Write ecosystem_profile.json ONLY on explicit user appearance changes stamped with change_source=user_appearance and monotonic appearance_rev; ignore non-user/background overwrites in startup and live watchers; restrict STORM Ecosystem Hub strictly to STORM apps with version-stripped titles and unique multicolor var(--ico-*) SVG icons
  - `DEF-014` (`P0`, Law 11 + Law 70 + Law 76, `WINDOW_CONTROLS_SNAP_AND_MODE_EXIT_VIOLATION`): Compact mode exit button hidden by narrow media query, unframed window controls, and missing Win11 Snap Layouts HTMAXBUTTON - Never hide active mode-exit controls like #btnCompact at narrow widths; style Minimize/Maximize/Close identically 1-to-1 across all STORM desktop apps (34x28px / 28x26px compact, 6px radius, 1px bevel border + inner highlight, left divider, accent hover/snap-hover, crimson Close gradient, dynamic Maximize/Restore SVG); wire native Win11 Snap Layouts (min_inner_size <= 500px, app-region: drag on #btnWinMax when no modal open, in-process child HTTRANSPARENT pass-through, top-level WM_NCHITTEST -> HTMAXBUTTON + non-client hover/press/toggle sync)
  - `DEF-015` (`P0`, Law 70, `WEBVIEW2_SNAP_APP_REGION_HTTRANSPARENT_TRAP`): WebView2 Snap Layouts broken by app-region drag and HTTRANSPARENT child subclassing - For WebView2/tao/wry frameless windows, never put app-region: drag on #btnWinMax and never return HTTRANSPARENT from WebView2 child HWNDs; create a direct transparent native WS_CHILD overlay (dwExStyle=0 without WS_EX_TRANSPARENT, NULL_BRUSH, WM_ERASEBKGND=1, WM_PAINT=BeginPaint/EndPaint, HWND_TOP, WM_NCHITTEST=HTMAXBUTTON, WM_SETCURSOR=IDC_HAND, SW_HIDE on modals) and verify live Z-order, ChildWindowFromPointEx, WM_NCHITTEST==9, and PrintWindow pixels
  - `DEF-016` (`P0`, Law 70, `WEBVIEW2_STARTUP_PLACEMENT_CLIENT_SYNC_VIOLATION`): Frameless WebView2 startup off-screen shift, DPI overflow, and bottom white strip - Clamp startup and restored bounds to target monitor rcWork via clamp_rect_to_work_area (x>=rcWork.left, y>=rcWork.top, x+w<=rcWork.right, y+h<=rcWork.bottom); create window with .with_resizable(true), enforce WS_THICKFRAME|WS_MAXIMIZEBOX|WS_MINIMIZEBOX+SWP_FRAMECHANGED, defer set_maximized(true) until set_visible(true), call sync_webview_to_client_rect(hwnd) (WRY_WEBVIEW to GetClientRect + WM_SIZE with AtomicBool re-entrancy guard) on UiReady/maximize/restore/ScaleFactorChanged (NEVER inside WindowEvent::Resized - see DEF-019), and guard normal bounds persistence with >=600ms post-show grace period and should_persist_normal_bounds
  - `DEF-017` (`P0`, Law 76, `MOBILE_SCROLL_VIEWPORT_CRUSHED_VIOLATION+DARK_THEME_LOW_CONTRAST_BRAND_OR_CONTROL_VIOLATION`): Mobile scrollable vertical list crushed below 50% viewport by sticky chrome, dark-mode invisible brand title, and white checkboxes - On mobile viewports (<=640px, both 390x844 and large high-res 430x932), scrollable vertical lists MUST ALWAYS occupy strictly >50% of viewport height (fixed/sticky top + bottom chrome <50%): unstick multi-row filter/search toolbars on mobile and collapse filter chips behind a toggleable drawer; remove -webkit-text-fill-color:transparent from brand titles (solid high-contrast var(--t-fg) >=4.5:1); style unchecked checkboxes with themed dark surface (var(--t-bg2)); and sync meta[name=color-scheme] (only light / only dark) + meta[name=theme-color] per active STORM theme
  - `DEF-018` (`P0`, Law 76 + Q30 Eternity (K22/K23/K28/K57-K60), `UNIVERSAL_ART_16_OF_16_PIXEL_RULER_MISSING`): Logos, covers, sprites, patterns and fonts shipped outside game localizations without 16/16 Art Director & pixel-ruler verification - Auto-attach Team 125 (master-logo-emblem-nanobanana-artist + independent-16-of-16-art-director-critic + independent-type-ruler-pattern-pixel-metrologist) across ALL projects (games, books, apps, websites, emulators, translations): create logos/emblems/covers via Nano Banana with reference-lock (0 PIL/TTF procedural logos) and pass independent 16/16 pixel-ruler sign-off (x-height, cap-height, baseline, descenders >=25%, L/l cc=1, Z/E & I/N XOR>=4px, pattern symmetry, 0 RGB>20 on alpha=0, 1G palettes, 2D centering <=1px).
  - `DEF-019` (`P0`, Law 70, `WEBVIEW2_RESIZED_REENTRANT_WM_SIZE_FREEZE_TRAP`): Re-entrant WM_SIZE / SWP_FRAMECHANGED inside tao WindowEvent::Resized freezes WebView2 app hidden at 100% CPU - Never call sync_webview_to_client_rect, SendMessageW(hwnd, WM_SIZE), or SWP_FRAMECHANGED inside WindowEvent::Resized; split ScaleFactorChanged into its own match arm, use non-reentrant child-only WRY_WEBVIEW resize on Resized, guard sync_webview_to_client_rect with an AtomicBool re-entrancy lock, and gate desktop releases with a real headless binary --startup-smoke-test asserting UiReady, WM_NULL responsiveness, bounded Resized count, and WRY_WEBVIEW client-rect parity
  - `DEF-020` (`P0`, G-ZERO-REPEAT-ERRORS, `CHECK-ANDROID-CFG-PARITY`): Platform-gated cfg(target_os = android) struct-field drift - Delegate state mutation from platform-gated JNI/Win32 wrappers to platform-neutral controller methods covered by unit tests, and run cargo check --lib --target aarch64-linux-android
  - `DEF-021` (`P0`, Law 77, `MISSING_F11_FULLSCREEN_HOTKEY_VIOLATION+MISSING_KEYBOARD_HOTKEY_SUPPORT_VIOLATION`): Missing full keyboard hotkey support or broken F11 fullscreen toggle/restore - Implement Law 77 (G-FULL-HOTKEYS-AND-F11-FULLSCREEN) in EVERY STORM program: bind F11 (WebView2 keydown IPC + native VK_F11 / WinForms-WinUI Keys.F11 / browser requestFullscreen+exitFullscreen) with pre-fullscreen state snapshot and exact restore on second F11 (and Esc fallback), support full standardized hotkey matrix with physical e.code RU/EN layout parity, protect text inputs via isTypingTarget, and include a localized Hotkey Map (F1/?)
  - `DEF-022` (`P0`, Law 60 + Law 75 + Law 76, `SIDEBAR_TOGGLE_NO_WIDTH_CHANGE_VIOLATION+SIDEBAR_COLLAPSE_HID_ICON_ITEMS_VIOLATION+SIDEBAR_TOGGLE_RESTORE_FAILED_VIOLATION`): Sidebar toggle button trapped narrow by icon_only_nav and hides entity/account icons on collapse - Clicking #btnToggleSidebar (or Ctrl+B) MUST perform a real width round-trip (expanded >=224px <-> collapsed 58..68px): expanding from any narrow state (sidebar_collapsed or icon_only_nav/data-icon-only) MUST clear BOTH flags, and collapsing MUST hide only text labels/bars/headers while preserving all navigation and entity/account icon tiles (.sidebar-accounts display:flex !important); enforced live in storm_ui_runtime_audit.py
  - `DEF-023` (`P0`, Law 78, `UNIFIED_HYPERION_AUTO_UPDATER_LAW78_VIOLATION`): Update confirm button leaves modal stuck with silent error, blocked SGW query URL, ignored API SHA-256, or missing installer update flags - Enforce Law 78 in EVERY STORM desktop app: allow single-valued SGW query download URLs (blocking traversal/userinfo/non-443/reparse points); resolve SHA-256 from SGW sha256 / GitHub digest + release notes table + leaf-pinned Authenticode; keep .toast-stack z-index >= 1100 (top-anchored in compact mode); render live 3-step stepper (Download->Verify->Install), speed/ETA, indeterminate bar when total==0, inline error box with 1-click alternate mirror retry, true cancel_update + concurrency lock + active-stage Esc guard; launch StormInstaller via SetLastError(0)+ShellExecuteW with --silent --auto --update [--portable] /D=<dir> handling UAC cancel cleanly without killing the app; support --update/--portable/graceful wait/LaunchAppDeElevated in StormInstaller; use 3-pass stormSelectLocalizedNotes and live language re-sync on open modal.
  - `DEF-024` (`P0`, Law 76, `BUTTON_CHILD_OVERFLOW_VIOLATION`): Button or sidebar nav-item child badge/counter overflows container border at minimum width - Enforce min-width: 0; max-width: 100%; overflow: hidden on .sidebar .nav-item, min-width: 0; flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap on .nav-lbl, and flex: 0 0 auto; margin-left: auto on .hyp-nav-cnt/badges; verify live in storm_ui_runtime_audit.py (BUTTON_CHILD_OVERFLOW_VIOLATION) across default width, 224px sidebar_min_width probe, and all UI states.
<!-- STORM_INOCULATION_END -->

## Состав совета по профильным командам

### Команда 2: Команда продюсирования, проектного и программного менеджмента (Production, TPM & Delivery)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-product-manager` | Продуктовые менеджеры и владельцы продуктов | `GOVERNANCE` | `README.md, release/, overlay/www/STORM_Center.asp` |
| `asus-rt87u-producer-tpm-delivery` | Продюсеры и программные менеджеры | `GOVERNANCE` | `scripts/bump_version.py, scripts/build_in_docker.sh, release/BUILD_MANIFEST.json` |

### Команда 4: Команда юридического сопровождения, регистрации бизнеса и комплаенса (Legal & Corporate Incorporation)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-copyright-media-oss-licensing-lawyer` | Юристы по авторскому праву, СМИ, кино, архивам и лицензированию | `VERIFIER` | `LICENSE, THIRD-PARTY-NOTICES.md, README.md, scripts/extract_stock_blobs.py` |

### Команда 6: Команда технической документации, инструкций, регламентов и базы знаний (Documentation, Manuals & SOPs)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-technical-writer` | Технические писатели | `AUTHOR` | `README.md, THIRD-PARTY-NOTICES.md, overlay/www/STORM_Center.asp` |

### Команда 10: Команда разработки игровых консолей (Game Console System Engineering)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-lead-system-architect` | Главный системный архитектор | `GOVERNANCE` | `scripts/apply_storm_patches.py, overlay/usr/sbin/, overlay/www/` |

### Команда 11: Команда проектирования кремния, процессоров и видеокарт (Silicon, CPU, GPU, SoC & ASIC)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-silicon-soc-architect` | Архитекторы кремния и микроэлектроники | `AUTHOR` | `overlay/usr/sbin/storm-oc-boot, overlay/usr/sbin/storm-oc-apply, overlay/usr/sbin/storm-thermal-guard` |

### Команда 12: Команда схемотехники, питания, охлаждения, акустики и радиосвязи (PCB, Power, Thermal, Acoustic & RF)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-thermal-hardware-acoustic-engineer` | Теплоинженеры и акустики железа | `AUTHOR` | `overlay/usr/sbin/storm-thermal-guard, overlay/usr/sbin/storm-oc-boot, overlay/www/STORM_Center.asp` |
| `asus-rt87u-rf-wireless-engineer` | RF-инженеры и инженеры связи | `AUTHOR` | `scripts/apply_storm_patches.py (patch_wifi_unlocker), overlay/usr/sbin/storm-thermal-guard, overlay/www/STORM_Center.asp` |

### Команда 18: Команда валидации железа, сертификации и сервисного обслуживания (Hardware Validation, Compliance & RMA)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-hw-validation-dvt-pvt-engineer` | Инженеры валидации железа и роботов | `VERIFIER` | `scripts/verify_firmware.py, overlay/usr/sbin/storm-oc-boot, overlay/usr/sbin/storm-thermal-guard` |
| `asus-rt87u-rma-service-repair-engineer` | Инженеры сервиса и ремонтопригодности | `OPS` | `overlay/usr/sbin/storm-ops, README.md, scripts/apply_storm_patches.py (diag_bundle)` |

### Команда 19: Команда разработки собственных операционных систем, ядра и драйверов (Custom OS, Kernel & Drivers)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-os-architect` | Архитекторы операционных систем | `GOVERNANCE` | `scripts/apply_storm_patches.py, scripts/build_in_docker.sh, overlay/usr/sbin/storm-lib.sh` |
| `asus-rt87u-firmware-bootloader-engineer` | Инженеры загрузчиков и встроенного ПО | `AUTHOR` | `overlay/usr/sbin/storm-oc-boot, overlay/usr/sbin/storm-oc-apply, scripts/verify_firmware.py` |
| `asus-rt87u-kernel-hypervisor-fs-engineer` | Разработчики ядра, гипервизоров и файловых систем | `AUTHOR` | `scripts/integrate_382_blobs.py, overlay/usr/sbin/storm-net-tune, overlay/usr/sbin/storm-game-boost` |
| `asus-rt87u-drivers-graphics-stack-engineer` | Инженеры драйверов устройств и графического стека | `AUTHOR` | `scripts/extract_stock_blobs.py, scripts/integrate_382_blobs.py, release/blob_integration_report.json` |
| `asus-rt87u-os-shell-runtime-engineer` | Разработчики графических оболочек и системных служб ОС | `AUTHOR` | `overlay/usr/sbin/storm-lib.sh, overlay/usr/sbin/storm-*, scripts/apply_storm_patches.py (services.c, firewall.c, web.c)` |
| `asus-rt87u-compiler-sdk-devkit-engineer` | Инженеры системных SDK, DevKit и компиляторов | `AUTHOR` | `scripts/apply_storm_patches.py, scripts/build_in_docker.sh, .gitattributes` |

### Команда 22: Команда разработки под Linux (все дистрибутивы и SteamOS) (Dedicated Linux Engineering - All Distros & SteamOS)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-linux-native-systems-rust-posix-engineer` | Ведущие разработчики Linux (C, C++, Rust, Python, POSIX, systemd, D-Bus) | `AUTHOR` | `overlay/usr/sbin/storm-lib.sh, overlay/usr/sbin/storm-ops, overlay/usr/sbin/storm-alerts, overlay/usr/sbin/storm-net-tools` |

### Команда 26: Команда создания и дизайна сайтов (Web Design & Website Development)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-web-designer-architect` | Веб-дизайнеры и архитекторы сайтов | `AUTHOR` | `overlay/www/STORM_Center.asp, overlay/www/storm/storm-login.css, scripts/apply_storm_patches.py (Main_Login/QIS)` |
| `asus-rt87u-frontend-layout-engineer` | Фронтенд-разработчики и верстальщики | `AUTHOR` | `overlay/www/storm/storm-aurora.css, overlay/www/storm/storm-ui.js, overlay/www/storm/storm-uniform-icon-grid.js` |
| `asus-rt87u-web-perf-a11y-specialist` | Инженеры производительности и доступности веба | `VERIFIER` | `overlay/www/storm/storm-aurora.css, overlay/www/storm/storm-ui.js, overlay/www/STORM_Center.asp` |

### Команда 28: Команда оптимизации, портирования и обратной совместимости (Performance Optimization & Porting)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-low-level-performance-engineer` | Инженеры низкоуровневой оптимизации | `AUTHOR` | `overlay/usr/sbin/storm-game-boost, overlay/usr/sbin/storm-net-tune, overlay/usr/sbin/storm-speedtest` |
| `asus-rt87u-legacy-os-compat-engineer` | Инженеры поддержки устаревших ОС | `AUTHOR` | `overlay/usr/sbin/storm-lib.sh, overlay/www/storm/storm-ui.js, scripts/apply_storm_patches.py` |

### Команда 31: Команда разработки и эксплуатации VPN, прокси и геораспределенных сервисов (VPN, Proxy & Multi-Region Access)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-principal-vpn-proxy-protocol-architect` | Архитекторы VPN, прокси и защищенных туннелей | `GOVERNANCE` | `overlay/usr/sbin/storm-vpn-director, scripts/apply_storm_patches.py (vpnrouting.sh, firewall.c)` |
| `asus-rt87u-selfhosted-mesh-vpn-zerotrust-engineer` | Инженеры приватного доступа к собственным сервисам | `AUTHOR` | `overlay/usr/sbin/storm-iot-led, overlay/usr/sbin/storm-net-tools, scripts/apply_storm_patches.py (lan.c, wanduck.c)` |
| `asus-rt87u-crossplatform-vpn-proxy-client-sdk-dev` | Разработчики клиентских VPN/прокси-приложений и встраиваемых SDK | `AUTHOR` | `overlay/usr/sbin/storm-adblock, overlay/usr/sbin/storm-alerts, assets/ca-certificates.crt` |
| `asus-rt87u-network-resilience-loadbalance-engineer` | Инженеры производительности, отказоустойчивости и стабильности каналов | `AUTHOR` | `overlay/usr/sbin/storm-dualwan-guard, overlay/usr/sbin/storm-speedtest` |
| `asus-rt87u-privacy-ramonly-network-security-auditor` | Инженеры сетевой приватности, криптографии и аудита | `VERIFIER` | `overlay/usr/sbin/storm-vpn-director, overlay/usr/sbin/storm-adblock, overlay/usr/sbin/storm-iot-led, overlay/usr/sbin/storm-alerts` |

### Команда 34: Команда облачной инфраструктуры, дата-центров, DevOps и SRE (Cloud, Data Centers, DevOps & SRE)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-devops-cicd-release-engineer` | DevOps и инженеры сборки/релизов | `OPS` | `scripts/build_in_docker.sh, scripts/bump_version.py, .gitignore, release/BUILD_MANIFEST.json` |
| `asus-rt87u-sre-reliability-engineer` | Инженеры надежности | `VERIFIER` | `overlay/usr/sbin/storm-lib.sh, overlay/usr/sbin/storm-ops, overlay/usr/sbin/storm-oc-boot, overlay/usr/sbin/storm-thermal-guard` |

### Команда 36: Команда кибербезопасности, криптографии, DRM и античита (Cybersecurity, AppSec & Anti-Cheat)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-hardware-security-crypto-architect` | Архитекторы аппаратной безопасности и криптографы | `AUTHOR` | `scripts/extract_stock_blobs.py, assets/ca-certificates.crt, overlay/usr/sbin/storm-lib.sh` |
| `asus-rt87u-red-team-pentester` | Red Team | `VERIFIER` | `scripts/apply_storm_patches.py (httpd.c, web.c), overlay/www/STORM_Center.asp, overlay/usr/sbin/storm-ops` |
| `asus-rt87u-appsec-devsecops-engineer` | Инженеры AppSec, DevSecOps и Cloud Security | `VERIFIER` | `scripts/apply_storm_patches.py, overlay/usr/sbin/storm-*, overlay/www/STORM_Center.asp` |

### Команда 37: Команда корпоративной безопасности, защиты от утечек и непрерывности бизнеса (Corporate Security & Anti-Leak)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-antileak-dlp-ip-protection-officer` | Специалисты по защите от утечек и охране коммерческой тайны | `VERIFIER` | `.gitignore, overlay/www/STORM_Center.asp, overlay/usr/sbin/storm-ops, overlay/usr/sbin/storm-alerts` |

### Команда 48: Команда единого дизайна экосистемы, совместной работы, современных цветных иконок и текстур (Unified Ecosystem Design, Color Icons & Textures)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-chief-unified-design-ecosystem-architect` | Главные архитекторы единого дизайна и визуальной экосистемы | `GOVERNANCE` | `overlay/www/storm/storm-aurora.css, overlay/www/STORM_Center.asp, .agents/storm_design_parity.json` |
| `asus-rt87u-master-modern-fullcolor-iconographer` | Мастера современных красивых цветных иконок | `AUTHOR` | `overlay/www/storm/storm-ui.js, overlay/www/storm/storm-aurora.css, assets/storm_logo.svg, scripts/build_brand_assets.py` |
| `asus-rt87u-master-surface-ui-pbr-texture-artist` | Мастера цифровых, интерфейсных и художественных текстур | `AUTHOR` | `overlay/www/storm/storm-aurora.css, overlay/www/storm/storm-login.css, overlay/www/storm/storm-bg-*.webp` |
| `asus-rt87u-design-tokens-asset-consistency-auditor` | Хранители дизайн-токенов, библиотек и визуальной целостности | `VERIFIER` | `overlay/www/storm/storm-aurora.css, overlay/www/storm/storm-login.css, .agents/storm_design_parity.json` |

### Команда 49: Команда улучшения, аудита и полировки интерфейсов (UI/UX Audit, Polish & Design Systems)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-ui-ux-audit-polish-cro-designer` | Специалисты по аудиту, редизайну и полировке интерфейсов | `VERIFIER` | `overlay/www/STORM_Center.asp, overlay/www/storm/storm-aurora.css, overlay/www/storm/storm-ui.js` |
| `asus-rt87u-design-systems-typography-motion-engineer` | Инженеры дизайн-систем, типографики и микроанимаций UI | `GOVERNANCE` | `overlay/www/storm/storm-aurora.css, overlay/www/storm/storm-ui.js, assets/fonts/storm-fonts.css` |

### Команда 50: Команда QA, кроссплатформенного тестирования, совместимости и исследований (QA, Compatibility & User Research)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-qa-functional-systems-tester` | Функциональные, системные, веб- и игровые QA-инженеры | `VERIFIER` | `overlay/usr/sbin/storm-*, overlay/www/storm/storm-ui.js, overlay/www/STORM_Center.asp` |
| `asus-rt87u-qa-automation-sdet` | Инженеры автоматизации и нагрузочного тестирования | `VERIFIER` | `scripts/test_storm_logic.py, scripts/verify_firmware.py, release/verify_report.json` |

### Команда 65: Команда локализации и интернационализации игр, ПО, сайтов и медиа (Localization & I18n)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-i18n-l10n-cat-engineer` | Инженеры интернационализации, локализации и CAT/TMS | `AUTHOR` | `scripts/apply_storm_patches.py (RU.dict, EN.dict), overlay/www/storm/storm-ui.js, overlay/www/STORM_Center.asp` |
| `asus-rt87u-lqa-lead-tester` | Тестировщики и лиды локализации | `VERIFIER` | `scripts/apply_storm_patches.py (RU.dict, EN.dict), overlay/www/STORM_Center.asp, README.md` |

### Команда 95: Команда лаборатории доступности и ассистивных технологий (Accessibility & Assistive Tech Lab)

| Agent ID | Роль (RU) | SoD | Фокус |
| :--- | :--- | :---: | :--- |
| `asus-rt87u-a11y-digital-architect` | Специалисты по цифровой доступности игр, ОС, книг, журналов и веба | `GOVERNANCE` | `overlay/www/storm/storm-aurora.css, overlay/www/storm/storm-login.css, overlay/www/STORM_Center.asp` |

## Протокол запуска
- Вызывай профильных агентов через `invoke_subagent` (`Model="flash"` для сбора фактов и аудита) или параллельно через `run_workflow`.
- Заменяет устаревший глобальный плагин `storm-rt87u-council` (все 44 роли привязаны к точным путям проекта `F:\STORM ASUS RT-87U`).
- Проверяй валидность плагина командой: `python "F:\STORM TEAM\tools\storm_team_cli.py" validate --target "<PLUGIN_DIR>"`.

### Расширенный пул независимых верификаторов (v8.1.0)
- `asus-rt87u-independent-pixel-screenshot-verifier` (`VERIFIER` - expanded independent QA & verification bench)
- `asus-rt87u-independent-redteam-defect-hunter` (`VERIFIER` - expanded independent QA & verification bench)

### Расширенный пул независимых верификаторов (v8.1.0)
- `asus-rt87u-qa-exploratory-edge-case-tester` (`VERIFIER` - expanded independent QA & verification bench)
- `asus-rt87u-live-visual-matrix-geometry-verifier` (`VERIFIER` - expanded independent QA & verification bench)

### Расширенный пул независимых верификаторов (v8.1.0)
- `asus-rt87u-independent-security-appsec-verifier` (`VERIFIER` - expanded independent QA & verification bench)
- `asus-rt87u-independent-release-veto-ombudsman` (`VERIFIER` - expanded independent QA & verification bench)

### Универсальная 16/16 Арт-критика (Команда 125) и независимые верификаторы (v9.0.0)
- `asus-rt87u-master-logo-emblem-nanobanana-artist` (`AUTHOR` - Команда 125 - Мастер логотипов, эмблем, вордмарков и обложек (Nano Banana / Reference-Locked Glyph DNA))
- `asus-rt87u-independent-16-of-16-art-director-critic` (`VERIFIER` - Команда 125 - Независимый 16/16 Арт-директор-критик с контролем «по линеечке» (высота шрифтов, узоры, Glyph DNA, альфа, палитры))
- `asus-rt87u-independent-type-ruler-pattern-pixel-metrologist` (`VERIFIER` - Команда 125 - Независимый пиксельный метролог шрифтовой линейки, узоров, обложек и спрайтов (All-Domain Visual Ruler))
