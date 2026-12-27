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
