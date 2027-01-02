<p align="center">
  <img src="assets/icon.png" alt="STORM ASUS RT-87U" width="128" height="128"/>
</p>

<h1 align="center">STORM ASUS RT-87U</h1>

<p align="center">
  <img src="https://img.shields.io/badge/Router-ASUS_RT--AC87U-3b82f6?style=for-the-badge" alt="Router ASUS RT-AC87U"/>
  <img src="https://img.shields.io/badge/SoC-BCM4709_%2B_Quantenna-6366f1?style=for-the-badge" alt="SoC BCM4709 + Quantenna"/>
  <img src="https://img.shields.io/badge/UI-STORM_PRISM-06b6d4?style=for-the-badge" alt="UI STORM PRISM"/>
  <img src="https://img.shields.io/badge/Themes-13_%2B_13_Accents-8b5cf6?style=for-the-badge" alt="Themes 13 + 13 Accents"/>
  <img src="https://img.shields.io/badge/Wi--Fi-Unlocker_ALL-10b981?style=for-the-badge" alt="Wi-Fi Unlocker ALL"/>
  <img src="https://img.shields.io/badge/Overclock-Safe_1200%2F800_MHz-ec4899?style=for-the-badge" alt="Overclock Safe 1200/800 MHz"/>
  <img src="https://img.shields.io/badge/Build-Docker_ARMv7-f59e0b?style=for-the-badge&logo=python&logoColor=white" alt="Build Docker ARMv7"/>
</p>

## Описание

**STORM ASUS RT-87U** - кастомная высокопроизводительная прошивка для маршрутизатора ASUS RT-AC87U, собранная из исходного кода на базе Asuswrt-Merlin с интеграцией актуальных бинарных драйверов из последней официальной сборки ASUS и единой дизайн-системой STORM PRISM (профиль STORM AURORA FLUID). Прошивка объединяет безопасный разгон процессора с автоматическим откатом, 3-уровневую термозащиту, живую телеметрию трёх аппаратных датчиков в RAM, агрегацию Dual WAN со сторожевым демоном и 5-вкладочный Центр STORM с возможностями современных поколений ASUSWRT.

## Происхождение и форки

**Происхождение проекта**: сборка создана на базе открытого исходного кода Asuswrt-Merlin специально для маршрутизатора ASUS RT-AC87U с интеграцией актуальных бинарных драйверов из последней официальной прошивки ASUS, 13 собственных системных демонов и библиотеки `storm-lib.sh`, а также с воспроизводимой кросс-компиляцией ARMv7 в Docker-окружении Ubuntu LTS.

## Описание технологического стека

- **Системные демоны и скрипты (POSIX/BusyBox Shell)**: 13 модульных служб и общая библиотека `storm-lib.sh` в каталоге `overlay/` (`storm-oc-boot`, `storm-oc-apply`, `storm-thermal-guard`, `storm-dualwan-guard`, `storm-net-tune`, `storm-vpn-director`, `storm-adblock`, `storm-speedtest`, `storm-game-boost`, `storm-iot-led`, `storm-net-tools`, `storm-alerts`, `storm-ops`).
- **Автоматизация сборки и верификации (Python)**: 8 сценариев в каталоге `scripts/` для извлечения бинарных блобов, применения патчей, сборки образа `.trx` и автоматической верификации релизных артефактов.
- **Веб-интерфейс STORM AURORA FLUID (CSS / JavaScript / SVG / WOFF2)**: кастомные стили, интерактивная телеметрия, SVG-графики в реальном времени, векторные иконки `--ico-*` и 13 динамических тем (STORM MIDNIGHT по умолчанию), 13 акцентов, 5 структур навигации, 5 наборов иконок STORM MONOLITH (studio_3d по умолчанию), 4 вида, автономные локальные шрифты Century Gothic, ресайз сайдбара, горячие клавиши (F11, Ctrl+K, F1), пропорциональные окна 90% x 90% с размытием, единые таблицы, 12-сегментный LED-индикатор и тематические ПКМ-меню.
- **Сетевой и системный стек прошивки**: ядро и патчи Asuswrt-Merlin, `dnsmasq`, `stubby` (DNS-over-TLS), `OpenVPN`, `fq_codel`, `nf_conntrack`, Dropbear SSH, JFFS, Entware (USB) и аппаратное ускорение `CTF + FA`.

## Ключевые возможности

- **Единый дизайн STORM PRISM (STORM AURORA FLUID)**: переработанный экран входа, объёмная иконка и брендинг, 13 динамических тем (STORM MIDNIGHT по умолчанию, DAY, NIGHT, DREAM, ELEMENTS, GOTHIC, ENERGY, BLADE, ELECTRO, FANTASY, CYBERPUNK 2077, WARHAMMER 40K, CITY), 13 акцентов (WCAG AA >= 4.5:1), 11 шрифтов с живым переключением без перезагрузки, локальные WOFF2-шрифты Century Gothic (латиница + кириллица), цветные векторные SVG-иконки (--ico-*), 3-строчная сетка плиток без сокращений, 1px огранка полей и сворачиваемый сайдбар.
- **STORM CENTER - живая телеметрия без износа NAND**: опрос в реальном времени всех 3 датчиков температуры - CPU Broadcom BCM4709 (/proc/dmu/temperature), радиомодуля 2.4 ГГц BCM4360 (phy_tempsense) и сопроцессора 5 ГГц Quantenna QSR1000 (qcsapi_sockrpc), плюс интерактивный SVG-график температур и нагрузки CPU с хранением истории строго в RAM (/tmp).
- **Безопасный разгон, Boot-Rollback и STORM Thermal Guard**: профиль по умолчанию 1200,800 (+20% к частоте CPU Cortex-A9) с жёсткой блокировкой памяти DDR3 на 800 МГц от циклической перезагрузки CFE, автоматический откат на 1000,800 при нестабильном старте, переключатель профилей в UI (1000 / 1200 / 1400 МГц) и 3-уровневая активная термозащита.
- **Агрегация Dual WAN и сторожевой демон storm-dualwan-guard**: быстрые профили балансировки (1:1, 3:1) и резервирования (Failover / Failback) для двух провайдеров или WAN + USB 4G LTE, мониторинг пинга, потерь и скорости, автоматический перезапуск зависшего USB-модема и сброс NAT-сессий при переключении канала.
- **VPN Director / VPN Fusion + IPv6 Kill Switch (storm-vpn-director)**: выборочная маршрутизация отдельных устройств и подсетей через OpenVPN 1-5, WAN1 или WAN2 с блокировкой утечек при обрыве туннеля и многоисточниковым IPv6 Kill Switch (ARP, DHCP leases, dhcp_staticlist, RAM-кеш и синхронизация sync-ks6).
- **STORM AdBlock + DNS-over-TLS в 1 клик (storm-adblock)**: сетевая блокировка рекламы и трекеров на уровне dnsmasq с белым/чёрным списками, ограниченным RAM-логом запросов (/tmp/storm_adblock_dns.log <= 256 КБ), автообновлением баз и 6 профилями шифрованного DNS (Cloudflare, AdGuard DNS, Quad9, Google, NextDNS) через stubby.
- **Встроенный Speedtest и Game Boost / Open NAT**: раздельные замеры Download / Upload / Ping / Jitter для WAN1 и WAN2 с историей (storm-speedtest), плюс планировщик fq_codel, приоритезация игрового трафика по DSCP EF/CS4 и 9 готовых пресетов проброса портов (PS5, Xbox, Steam, CS2, Dota 2, Valorant, Call of Duty, Minecraft, Plex) в storm-game-boost.
- **Изолированная IoT-сеть, Stealth LED, контроль клиентов и Telegram-оповещения**: мастер гостевой 2.4 ГГц сети для умного дома с лимитом скорости и отключением светодиодов по расписанию (storm-iot-led), Wake-on-LAN, пауза/блокировка по MAC и диагностика Ping/MTU/DNS (storm-net-tools), защищённые уведомления в Telegram через временный curl -K конфиг 0600 (storm-alerts), умная ночная перезагрузка по простою WAN (storm-ops) и диагностический архив RMA без секретов.
- **Разблокированные функции и сетевой тюнинг**: пользовательские скрипты JFFS, поддержка Entware (USB), Wi-Fi Unlocker ALL, SSH (Dropbear) и демон storm-net-tune с расширенными буферами TCP/UDP, оптимизацией nf_conntrack и балансировкой IRQ/RPS между двумя ядрами CPU при сохранении аппаратного ускорения CTF + FA.

## Поддерживаемые платформы и форматы

- **Аппаратная платформа**: маршрутизатор ASUS RT-AC87U на базе двухъядерного процессора Broadcom BCM4709 (Cortex-A9 ARMv7) с радиомодулем 2.4 ГГц BCM4360 и сопроцессором 5 ГГц Quantenna QSR1000.
- **Режимы прошивки и восстановления**: установка стандартного образа `.trx` через веб-интерфейс или аварийная прошивка через загрузчик CFE MiniWeb Server и утилиту ASUS Firmware Restoration.
- **Среда сборки**: воспроизводимый Docker-контейнер Ubuntu LTS (32/64-bit) для кросс-компиляции ARMv7 с автоматической проверкой и формированием `SHA256SUMS.txt`, `BUILD_MANIFEST.json`, `verify_report.json` и `blob_integration_report.json`.

## Установка и запуск

- **Скачивание и проверка образа**: загрузите готовый файл `STORM_ASUS_RT-87U_*.trx` и `SHA256SUMS.txt` из раздела GitHub Releases или со страницы на STORM GAMES WORLD и проверьте контрольную сумму (`Get-FileHash -Algorithm SHA256 STORM_ASUS_RT-87U_*.trx` в Windows PowerShell или `sha256sum -c SHA256SUMS.txt` в Linux/macOS).
- **Прошивка через веб-интерфейс**: откройте панель управления роутера (`Администрирование -> Обновление микропрограммы`), загрузите образ `.trx` и дождитесь завершения обновления и перезагрузки (3-5 минут). При переходе со стоковой прошивки ASUS выполните сброс к заводским настройкам для чистой инициализации NVRAM.
- **Первый старт и профиль Wi-Fi**: после запуска автоматически активируется безопасный профиль `1200,800` с контролем Boot-Rollback Watchdog и STORM Thermal Guard. При использовании режима Wi-Fi Unlocker ALL соблюдайте местные нормы радиочастотного регулирования.
- **Откат на сток и аварийное восстановление CFE**: перед возвратом на официальную прошивку переключите CPU в режим `1000 МГц` (`clkfreq=1000,800`) в STORM CENTER и сбросьте NVRAM после прошивки. Для CFE Recovery зажмите кнопку Reset на выключенном роутере и включите питание, удерживая кнопку 8-10 секунд до медленного мигания индикатора, подключите ПК к порту LAN2 (`192.168.1.10 / 255.255.255.0`) и загрузите `.trx` через `http://192.168.1.1` или утилиту ASUS Firmware Restoration.
- **Диагностика и RMA по SSH/UI**: обезличенный диагностический пакет (без паролей, PSK, токенов и PEM-ключей) создаётся в разделе `Центр STORM -> Обслуживание` или командой `storm-ops diag-bundle` (`/tmp/storm_rma_bundle.tar.gz`, права `0600`), а состояние телеметрии проверяется через `cat /tmp/storm_telemetry.json /tmp/storm_arch_health.json`.

## Благодарности

- **Базовая прошивка и драйверы**: исходный код проекта Asuswrt-Merlin и официальные бинарные драйверы маршрутизатора ASUS RT-AC87U.
- **Сетевые компоненты и утилиты**: OpenVPN, dnsmasq, stubby (DNS-over-TLS), планировщик fq_codel, SSH-сервер Dropbear и поддержка пакетов Entware.
- **Инструменты сборки и типографика**: среда контейнеризации Docker (Ubuntu LTS, кросс-компиляция ARMv7), Python, POSIX/BusyBox Shell и локальные шрифты Century Gothic (WOFF2).
- **Дизайн-система и экосистема**: единый стандарт оформления STORM PRISM и профиль интерфейса STORM AURORA FLUID для маршрутизаторов STORM.

## Локализация и описание на 16 языках

<details>
<summary><strong>Deutsch</strong></summary>

<div>

**Leistungsstarke Custom-Firmware für den ASUS RT-AC87U auf Basis von Asuswrt-Merlin mit aktuellen ASUS-Treibern und der STORM AURORA FLUID Oberfläche.**

- STORM PRISM (STORM AURORA FLUID) Design mit 13 Themes (STORM MIDNIGHT Standard), 13 Akzentfarben, 11 Schriftarten, 5 STORM MONOLITH SVG-Icon-Pakete (studio_3d) und lokalen WOFF2-Century-Gothic-Schriften.
- Echtzeit-Telemetrie aller drei Temperatursensoren (BCM4709, BCM4360, Quantenna QSR1000) samt SVG-Verlaufsdiagramm im RAM ohne NAND-Verschleiss.
- Sicheres Standard-Overclocking (1200,800 MHz) mit fester 800-MHz-DDR3-Sperre, automatischem Boot-Rollback-Watchdog und 3-stufigem STORM Thermal Guard.
- Dual-WAN-Aggregation mit Watchdog, VPN Director samt IPv6 Kill Switch, dnsmasq-AdBlock, DNS-over-TLS (stubby) und integriertem WAN1/WAN2-Speedtest.
- Game Boost mit fq_codel und Open-NAT-Presets, isoliertes 2,4-GHz-IoT-Netz, Stealth-LED-Zeitplan, Client-Sperre, Telegram-Alarme und anonymes RMA-Diagnosepaket.

Laden Sie das .trx-Image samt SHA256SUMS.txt herunter, prüfen Sie die Prüfsumme und installieren Sie die Firmware über die Router-Weboberflaeche oder im Notfall per CFE Recovery.

</div>

</details>

<details>
<summary><strong>English</strong></summary>

<div>

**Custom high-performance firmware for the ASUS RT-AC87U router built on Asuswrt-Merlin with updated ASUS binary drivers and the STORM AURORA FLUID interface.**

- STORM PRISM (STORM AURORA FLUID) UI featuring 13 themes (STORM MIDNIGHT default), 13 WCAG AA accents, 11 fonts, 10 STORM PRISM crisp unboxed SVG icon packs (sculpted_toy_hd), and offline WOFF2 Century Gothic typography.
- Live RAM-backed telemetry across all 3 hardware thermal sensors (BCM4709 CPU, BCM4360 2.4 GHz, Quantenna QSR1000 5 GHz) with interactive SVG charts.
- Safe default 1200,800 MHz CPU overclock with strict 800 MHz DDR3 lock, automatic Boot-Rollback Watchdog, and 3-tier STORM Thermal Guard protection.
- Dual WAN balancing/failover daemon, policy-based VPN Director with multi-source IPv6 Kill Switch, dnsmasq AdBlock, stubby DNS-over-TLS, and dual-WAN Speedtest.
- fq_codel Game Boost with 9 Open NAT presets, isolated 2.4 GHz IoT network, Stealth LED mode, client controls, secure Telegram alerts, and scrubbed RMA diagnostics.

Download the .trx image and SHA256SUMS.txt, verify the SHA-256 hash, flash via the router firmware upgrade page, and reset NVRAM when migrating from stock ASUS firmware.

</div>

</details>

<details>
<summary><strong>Español</strong></summary>

<div>

**Firmware personalizado de alto rendimiento para el router ASUS RT-AC87U basado en Asuswrt-Merlin con controladores binarios de ASUS e interfaz STORM AURORA FLUID.**

- Interfaz STORM PRISM (STORM AURORA FLUID) con 13 temas, 13 acentos, 11 fuentes, iconos SVG vectoriales y fuentes locales Century Gothic WOFF2.
- Telemetria en tiempo real de los 3 sensores termicos (BCM4709, BCM4360 y Quantenna QSR1000) con graficos SVG almacenados unicamente en RAM.
- Overclock seguro por defecto a 1200,800 MHz con bloqueo DDR3 a 800 MHz, watchdog Boot-Rollback y proteccion termica STORM Thermal Guard de 3 niveles.
- Dual WAN con demonio de respaldo, VPN Director con Kill Switch IPv6, STORM AdBlock en dnsmasq, DNS-over-TLS (stubby) y Speedtest por cada WAN.
- Game Boost con fq_codel y 9 perfiles Open NAT, red IoT de 2.4 GHz aislada, modo LED nocturno, control de clientes, alertas en Telegram y diagnostico RMA.

Descarga la imagen .trx y SHA256SUMS.txt, verifica la suma SHA-256, instala desde la interfaz web del router y restablece NVRAM si vienes del firmware oficial de ASUS.

</div>

</details>

<details>
<summary><strong>Français</strong></summary>

<div>

**Micrologiciel personnalise haute performance pour le routeur ASUS RT-AC87U base sur Asuswrt-Merlin avec pilotes binaires ASUS et interface STORM AURORA FLUID.**

- Interface STORM PRISM (STORM AURORA FLUID) avec 13 themes, 13 accents, 11 polices, icones SVG vectorielles et polices locales Century Gothic WOFF2.
- Telemetrie en direct des 3 capteurs thermiques (BCM4709, BCM4360, Quantenna QSR1000) avec graphiques SVG stockes en RAM sans usure de la memoire NAND.
- Overclocking securise par defaut a 1200,800 MHz avec verrouillage DDR3 a 800 MHz, watchdog Boot-Rollback et protection thermique STORM Thermal Guard a 3 niveaux.
- Agregation Dual WAN avec surveillance active, VPN Director avec Kill Switch IPv6, STORM AdBlock sous dnsmasq, DNS-over-TLS (stubby) et Speedtest integre.
- Game Boost fq_codel avec 9 profils Open NAT, reseau IoT 2,4 GHz isole, mode Stealth LED, controle des clients, alertes Telegram securisees et diagnostic RMA.

Telechargez l'image .trx et SHA256SUMS.txt, verifiez l'empreinte SHA-256, flashez depuis l'interface d'administration du routeur et reinitialisez la NVRAM apres un firmware officiel.

</div>

</details>

<details>
<summary><strong>Italiano</strong></summary>

<div>

**Firmware personalizzato ad alte prestazioni per ASUS RT-AC87U basato su Asuswrt-Merlin con driver binari ASUS aggiornati e interfaccia STORM AURORA FLUID.**

- Interfaccia STORM PRISM (STORM AURORA FLUID) con 13 temi, 13 accenti, 11 font, icone SVG vettoriali e font locali Century Gothic WOFF2.
- Telemetria in tempo reale dei 3 sensori termici (BCM4709, BCM4360, Quantenna QSR1000) con grafici SVG salvati in RAM per evitare usura della NAND.
- Overclock sicuro predefinito a 1200,800 MHz con blocco DDR3 a 800 MHz, watchdog Boot-Rollback automatico e protezione termica STORM Thermal Guard a 3 livelli.
- Aggregazione Dual WAN con demone di controllo, VPN Director con Kill Switch IPv6, STORM AdBlock su dnsmasq, DNS-over-TLS (stubby) e Speedtest integrato.
- Game Boost fq_codel con 9 preset Open NAT, rete IoT 2.4 GHz isolata, modalita Stealth LED, controllo client, avvisi Telegram sicuri e diagnostica RMA.

Scarica l'immagine .trx e SHA256SUMS.txt, verifica l'hash SHA-256, carica il firmware dall'interfaccia web del router ed esegui un ripristino NVRAM dopo il firmware ufficiale.

</div>

</details>

<details>
<summary><strong>Português (Brasil)</strong></summary>

<div>

**Firmware personalizado de alto desempenho para o roteador ASUS RT-AC87U baseado no Asuswrt-Merlin com drivers ASUS atualizados e visual STORM AURORA FLUID.**

- Interface STORM PRISM (STORM AURORA FLUID) com 13 temas, 13 cores de destaque, 11 fontes, icones SVG vetoriais e fontes Century Gothic WOFF2 locais.
- Telemetria em tempo real dos 3 sensores termicos (BCM4709, BCM4360 e Quantenna QSR1000) com graficos SVG mantidos apenas na RAM sem desgaste da NAND.
- Overclock seguro padrao em 1200,800 MHz com trava DDR3 em 800 MHz, watchdog Boot-Rollback automatico e protecao termica STORM Thermal Guard de 3 niveis.
- Agregacao Dual WAN com daemon de monitoramento, VPN Director com Kill Switch IPv6, STORM AdBlock no dnsmasq, DNS-over-TLS (stubby) e Speedtest por WAN.
- Game Boost fq_codel com 9 perfis Open NAT, rede IoT 2.4 GHz isolada, modo noturno LED, controle de clientes, alertas no Telegram e diagnostico RMA.

Baixe a imagem .trx e o arquivo SHA256SUMS.txt, confira o hash SHA-256, atualize pela interface web do roteador e restaure a NVRAM ao migrar do firmware oficial.

</div>

</details>

<details>
<summary><strong>Tiếng Việt</strong></summary>

<div>

**Firmware tuy chinh hieu nang cao cho router ASUS RT-AC87U dua tren Asuswrt-Merlin voi driver ASUS cap nhat va giao dien STORM AURORA FLUID.**

- Giao dien STORM PRISM (STORM AURORA FLUID) voi 13 chu de, 13 mau nhan, 11 phong chu, bieu tuong SVG va font Century Gothic WOFF2 cuc bo.
- Theo doi nhiet do thoi gian thuc tu 3 cam bien (BCM4709, BCM4360, Quantenna QSR1000) va tai CPU voi du lieu bieu do luu hoan toan tren RAM.
- Ep xung an toan mac dinh 1200,800 MHz khoa DDR3 o 800 MHz, tu dong khoi phuc Boot-Rollback Watchdog va bao ve nhiet 3 cap STORM Thermal Guard.
- Cong gop Dual WAN kem daemon giam sat, VPN Director voi IPv6 Kill Switch, STORM AdBlock tren dnsmasq, DNS-over-TLS (stubby) va Speedtest tich hop.
- Game Boost fq_codel kem 9 ho so Open NAT, mang IoT 2.4 GHz co lap, che do den LED ban dem, kiem soat thiet bi, canh bao Telegram va chan doan RMA.

Tai tep .trx va SHA256SUMS.txt, kiem tra ma bam SHA-256, cap nhat qua giao dien web cua router va khoi phuc cai dat goc NVRAM neu nang cap tu firmware ASUS goc.

</div>

</details>

<details>
<summary><strong>Беларуская</strong></summary>

<div>

**Кастамная высокапрадукцыйная прашыўка для маршрутызатара ASUS RT-AC87U на базе Asuswrt-Merlin з інтэрфейсам STORM AURORA FLUID і пашыранымі сеткавымі дэманамі.**

- Дызайн STORM PRISM (STORM AURORA FLUID): 13 тэм, 13 акцэнтаў, 11 шрыфтоў, лакальныя WOFF2 Century Gothic і вектарныя SVG-абразкі.
- Жывая тэлеметрыя трох датчыкаў тэмпературы (BCM4709, BCM4360, Quantenna QSR1000) і нагрузка CPU з захоўваннем гісторыі ў RAM.
- Бяспечны разгон 1200,800 МГц з фіксацыяй DDR3 на 800 МГц, аўтаматычным адкатам Boot-Rollback і 3-ўзроўневай тэрмаабаронай.
- Агрэгацыя Dual WAN (1:1, 3:1, Failover), VPN Director з IPv6 Kill Switch, STORM AdBlock на dnsmasq, DNS-over-TLS (stubby) і Speedtest.
- Game Boost (fq_codel, DSCP, Open NAT), ізаляваная сетка IoT, начны рэжым LED, кантроль кліентаў, абвесткі ў Telegram і дыягностыка RMA.

Спампуйце выяву .trx і SHA256SUMS.txt, праверце кантрольную суму, загрузіце прашыўку праз вэб-інтэрфейс роўтара і пры неабходнасці аднаўляйце праз CFE Recovery.

</div>

</details>

<details>
<summary><strong>Русский</strong></summary>

<div>

**Кастомная высокопроизводительная прошивка для роутера ASUS RT-AC87U на базе Asuswrt-Merlin с актуальными драйверами ASUS и дизайном STORM AURORA FLUID.**

- Единый интерфейс STORM PRISM (STORM AURORA FLUID): 13 тем, 13 акцентов, 11 шрифтов, SVG-иконки и автономные WOFF2-шрифты Century Gothic.
- Живая телеметрия трёх температурных датчиков (BCM4709, BCM4360, Quantenna QSR1000) и нагрузки CPU с хранением истории в RAM без износа NAND.
- Безопасный разгон 1200,800 МГц с блокировкой DDR3 на 800 МГц, автоматическим откатом Boot-Rollback и 3-уровневой термозащитой STORM Thermal Guard.
- Агрегация Dual WAN со сторожевым демоном, VPN Director с IPv6 Kill Switch, STORM AdBlock на dnsmasq, DNS-over-TLS (stubby) и встроенный Speedtest.
- Game Boost (fq_codel, Open NAT), изолированная IoT-сеть 2.4 ГГц, ночной режим LED, контроль клиентов, уведомления в Telegram и диагностика RMA.

Скачайте образ .trx и SHA256SUMS.txt, проверьте хэш SHA-256, прошейте через веб-интерфейс роутера и сбросьте NVRAM при переходе со стоковой прошивки ASUS.

</div>

</details>

<details>
<summary><strong>Українська</strong></summary>

<div>

**Кастомна високопродуктивна прошивка для маршрутизатора ASUS RT-AC87U на базі Asuswrt-Merlin з драйверами ASUS та інтерфейсом STORM AURORA FLUID.**

- Дизайн STORM PRISM (STORM AURORA FLUID): 13 тем, 13 акцентів, 11 шрифтів, локальні шрифти Century Gothic WOFF2 та векторні SVG-іконки.
- Жива телеметрія трьох датчиків температури (BCM4709, BCM4360, Quantenna QSR1000) і навантаження CPU зі збереженням історії в RAM без зносу NAND.
- Безпечний розгін 1200,800 МГц із жорсткою фіксацією DDR3 на 800 МГц, авто-відкатом Boot-Rollback та 3-рівневим термозахистом STORM Thermal Guard.
- Агрегація Dual WAN зі сторожовим демоном, VPN Director з IPv6 Kill Switch, STORM AdBlock на dnsmasq, DNS-over-TLS (stubby) та вбудований Speedtest.
- Game Boost (fq_codel, 9 пресетів Open NAT), ізольована IoT-мережа 2.4 ГГц, нічний режим LED, контроль клієнтів, сповіщення в Telegram і діагностика RMA.

Завантажте образ .trx і SHA256SUMS.txt, перевірте хеш SHA-256, прошийте через вебінтерфейс роутера та скиньте NVRAM при переході зі стокової прошивки ASUS.

</div>

</details>

<details>
<summary><strong>اردو</strong></summary>

<div dir="rtl">

**Asuswrt-Merlin پر مبنی ASUS RT-AC87U راؤٹر کے لیے اعلیٰ کارکردگی والا کسٹم فرم ویئر جس میں جدید ASUS ڈرائیورز اور STORM AURORA FLUID ڈیزائن شامل ہے۔**

- 13 تھیمز، 13 ایکسنٹس، 11 فونٹس، ویکٹر SVG آئیکنز اور آف لائن WOFF2 Century Gothic کے ساتھ STORM PRISM (STORM AURORA FLUID) انٹرفیس۔
- تینوں درجہ حرارت سینسرز (BCM4709، BCM4360، Quantenna QSR1000) اور CPU لوڈ کی لائیو ٹیلی میٹری جو NAND کی حفاظت کے لیے صرف RAM میں محفوظ ہوتی ہے۔
- 800 MHz DDR3 لاک کے ساتھ محفوظ 1200,800 MHz اوور کلاک، خودکار Boot-Rollback واچ ڈاگ اور 3 سطحی STORM Thermal Guard تحفظ۔
- Dual WAN بیلنسنگ اور فیل اوور ڈیمن، IPv6 Kill Switch کے ساتھ VPN Director، dnsmasq AdBlock، stubby DNS-over-TLS اور بلٹ ان Speedtest۔
- fq_codel اور Open NAT پری سیٹس کے ساتھ Game Boost، الگ تھلگ 2.4 GHz IoT نیٹ ورک، Stealth LED شیڈول، Telegram الرٹس اور محفوظ RMA تشخیص۔

.trx امیج اور SHA256SUMS.txt ڈاؤن لوڈ کریں، SHA-256 چیکسم کی تصدیق کریں، راؤٹر کے ویب UI سے فلیش کریں اور اسٹاک ASUS فرم ویئر سے آنے پر NVRAM ری سیٹ کریں۔

</div>

</details>

<details>
<summary><strong>العربية</strong></summary>

<div dir="rtl">

**برنامج ثابت مخصص عالي الأداء لموجه ASUS RT-AC87U يجمع بين Asuswrt-Merlin والتصميم الموحد STORM AURORA FLUID وميزات الشبكة والحماية المتقدمة.**

- تصميم STORM PRISM (STORM AURORA FLUID) مع 13 سمات و13 لونا مميزا و11 خطا وأيقونات SVG وخطوط Century Gothic المحلية.
- مراقبة فورية لثلاثة مستشعرات حرارة (BCM4709 وBCM4360 وQuantenna QSR1000) في الذاكرة العشوائية RAM دون استهلاك ذاكرة NAND.
- كسر سرعة آمن افتراضي 1200,800 ميجاهرتز مع قفل DDR3 على 800 ميجاهرتز وآلية Boot-Rollback وحماية حرارية ثلاثية المستويات.
- دعم Dual WAN وVPN Director مع مفتاح إيقاف IPv6 وحظر الإعلانات dnsmasq مع DNS-over-TLS عبر stubby واختبار السرعة وGame Boost.
- شبكة IoT معزولة بتردد 2.4 جيجاهرتز ووضع ليلي لمؤشرات LED وأدوات التحكم بالأجهزة وإشعارات Telegram الآمنة وحزمة تشخيص RMA.

قم بتنزيل ملف .trx وSHA256SUMS.txt وتحقق من البصمة الرقمية ثم ارفع الصورة من صفحة تحديث البرنامج الثابت في واجهة الموجه وأعد ضبط المصنع عند الترقية من النظام الرسمي.

</div>

</details>

<details>
<summary><strong>हिन्दी</strong></summary>

<div>

**ASUS RT-AC87U राउटर के लिए Asuswrt-Merlin पर आधारित उच्च-प्रदर्शन कस्टम फर्मवेयर, जिसमें नवीनतम ASUS ड्राइवर और STORM AURORA FLUID डिजाइन शामिल हैं।**

- 13 थीम, 13 एक्सेंट, 11 फॉन्ट, वेक्टर SVG आइकन और ऑफलाइन WOFF2 Century Gothic टाइपोग्राफी के साथ STORM PRISM (STORM AURORA FLUID) इंटरफेस।
- तीनों थर्मल सेंसर (BCM4709, BCM4360, Quantenna QSR1000) और CPU लोड की लाइव टेलीमेट्री, जो NAND सेफ्टी के लिए केवल RAM में सहेजी जाती है।
- 800 MHz DDR3 लॉक के साथ सुरक्षित 1200,800 MHz ओवरक्लॉक, ऑटोमैटिक Boot-Rollback वॉचडॉग और 3-स्तरीय STORM Thermal Guard सुरक्षा।
- Dual WAN बैलेंसिंग और फेलओवर डेमन, IPv6 Kill Switch के साथ VPN Director, dnsmasq AdBlock, stubby DNS-over-TLS और बिल्ट-इन Speedtest।
- fq_codel और 9 Open NAT प्रीसेट वाला Game Boost, आइसोलेटेड 2.4 GHz IoT नेटवर्क, Stealth LED शेड्यूल, Telegram अलर्ट और सुरक्षित RMA डायग्नोस्टिक्स।

.trx इमेज और SHA256SUMS.txt डाउनलोड करें, SHA-256 जांचें, राउटर वेब UI से फ्लैश करें और स्टॉक ASUS फर्मवेयर से आने पर फैक्ट्री रीसेट करें।

</div>

</details>

<details>
<summary><strong>বাংলা</strong></summary>

<div>

**Asuswrt-Merlin ভিত্তিক ASUS RT-AC87U রাউটারের জন্য উচ্চ-ক্ষমতাসম্পন্ন কাস্টম ফার্মওয়্যার, যাতে STORM AURORA FLUID ইন্টারফেস এবং উন্নত নেটওয়ার্ক সুরক্ষা যুক্ত রয়েছে।**

- STORM PRISM (STORM AURORA FLUID) UI: 13টি থিম, 13টি অ্যাকসেন্ট, 11টি ফন্ট, SVG আইকন এবং অফলাইন WOFF2 Century Gothic ফন্ট।
- BCM4709, BCM4360 এবং Quantenna QSR1000 সেন্সরের রিয়েল-টাইম তাপমাত্রা ও CPU টেলিমেট্রি, যা NAND ক্ষয় এড়াতে RAM-এ সংরক্ষিত হয়।
- 800 MHz DDR3 লকসহ নিরাপদ 1200,800 MHz ওভারক্লক, স্বয়ংক্রিয় Boot-Rollback এবং 3-স্তরের STORM Thermal Guard সুরক্ষা।
- Dual WAN ব্যালেন্সিং/ফেইলওভার, IPv6 Kill Switch-সহ VPN Director, dnsmasq-ভিত্তিক AdBlock, stubby DNS-over-TLS এবং বিল্ট-ইন Speedtest।
- fq_codel ও Open NAT-সহ Game Boost, বিচ্ছিন্ন 2.4 GHz IoT নেটওয়ার্ক, Stealth LED, Telegram সতর্কতা এবং নিরাপদ RMA ডায়াগনস্টিকস।

.trx ফাইল এবং SHA256SUMS.txt ডাউনলোড করে চেকসাম যাচাই করুন, রাউটারের ফার্মওয়্যার আপডেট পৃষ্ঠায় আপলোড করুন এবং স্টক ফার্মওয়্যার থেকে এলে ফ্যাক্টরি রিসেট দিন।

</div>

</details>

<details>
<summary><strong>日本語</strong></summary>

<div>

**Asuswrt-Merlinをベースに最新ASUSバイナリドライバとSTORM AURORA FLUIDデザインを統合したASUS RT-AC87U向け高性能カスタムファームウェア。**

- 13種類のテーマ(STORM MIDNIGHT 標準)、13色のアクセント、11種類のフォント、10種のSTORM PRISM SVGアイコンパック(sculpted_toy_hd)、オフラインCentury Gothic WOFF2を備えたSTORM PRISM UI。
- 3つのハードウェア温度センサー(BCM4709、BCM4360、Quantenna QSR1000)とCPU負荷をRAM上でリアルタイム監視し、NANDフラッシュ摩耗を防止。
- 800MHz DDR3固定による安全な1200,800MHzオーバークロック、Boot-Rollbackウォッチドッグ、3段階STORM Thermal Guard保護を搭載。
- Dual WAN負荷分散・フェイルオーバー監視、IPv6 Kill Switch付きVPN Director、dnsmasq AdBlock、stubby DNS-over-TLS、回線別Speedtestを統合。
- fq_codelとOpen NATプリセット対応Game Boost、分離型2.4GHz IoTネットワーク、Stealth LED、クライアント制御、Telegram通知、RMA診断アーカイブ。

.trxイメージとSHA256SUMS.txtを取得してハッシュ検証後、ルーター管理画面から書き込み、純正ファームウェアからの移行時はNVRAM初期化を行ってください。

</div>

</details>

<details>
<summary><strong>简体中文</strong></summary>

<div>

**基于 Asuswrt-Merlin 源码构建的 ASUS RT-AC87U 高性能定制固件，集成官方驱动、安全超频与 STORM AURORA FLUID 统一界面。**

- 采用 STORM PRISM (STORM AURORA FLUID) 界面，内置 13 套主题、13 种强调色、11 种字体、矢量 SVG 图标和本地 Century Gothic WOFF2 字体。
- 实时采集三大硬件温度传感器(BCM4709、BCM4360、Quantenna QSR1000)与 CPU 负载，交互式 SVG 图表数据仅存放在 RAM 中以保护 NAND 闪存。
- 默认安全超频至 1200,800 MHz 并锁定 DDR3 在 800 MHz，配备 Boot-Rollback 自动回滚看门狗与三级 STORM Thermal Guard 主动温控保护。
- 集成 Dual WAN 负载均衡与故障转移守护进程、带 IPv6 Kill Switch 的 VPN Director、dnsmasq 广告拦截、stubby DoT 加密 DNS 与内置测速工具。
- 提供 fq_codel 与 9 组 Open NAT 预设的 Game Boost、隔离型 2.4 GHz IoT 网络、定时关闭 LED、设备管控、安全 Telegram 告警及脱敏 RMA 诊断打包。

下载 .trx 固件镜像与 SHA256SUMS.txt 并校验 SHA-256，通过路由器管理界面刷入，若从官方 ASUS 固件迁移建议重置 NVRAM。

</div>

</details>
