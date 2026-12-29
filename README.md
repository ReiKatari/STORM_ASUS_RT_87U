<p align="center">
  <img src="assets/icon.png" alt="STORM ASUS RT-87U" width="128" height="128"/>
</p>

<h1 align="center">STORM ASUS RT-87U</h1>

<p align="center">
  <img src="https://img.shields.io/badge/Router-ASUS%20RT--AC87U-0EA5E9?style=for-the-badge" alt="Router"/>
  <img src="https://img.shields.io/badge/SoC-BCM4709%20%2B%20Quantenna-2563EB?style=for-the-badge" alt="SoC"/>
  <img src="https://img.shields.io/badge/UI-STORM%20HYPERION%202026-06B6D4?style=for-the-badge" alt="STORM AURORA FLUID"/>
  <img src="https://img.shields.io/badge/Themes-13%20%2B%2013%20Accents-8B5CF6?style=for-the-badge" alt="Themes"/>
  <img src="https://img.shields.io/badge/Wi--Fi-Unlocker%20ALL-10B981?style=for-the-badge" alt="Wi-Fi Unlocker"/>
  <img src="https://img.shields.io/badge/Overclock-Safe%201200%2F800-EC4899?style=for-the-badge" alt="Safe Overclock"/>
</p>

## Описание

Кастомная высокопроизводительная прошивка для маршрутизатора **ASUS RT-AC87U**, собранная из исходного кода на базе **Asuswrt-Merlin** с интеграцией актуальных бинарных драйверов из последней официальной сборки ASUS и единой дизайн-системой **STORM HYPERION 2026** (наследие **STORM AURORA FLUID**).

Ссылки: [Страница на STORM GAMES WORLD](https://stormgamesworld.ru/programs?repo=STORM_ASUS_RT_87U) | [Репозиторий GitHub](https://github.com/ReiKatari/STORM_ASUS_RT_87U).

## Ключевые особенности

- **Единый дизайн STORM HYPERION 2026 (STORM AURORA FLUID)**:
  - Уникальная объёмная иконка, фавикон, брендинг шапки и переработанный экран входа.
  - 13 динамических тем оформления (`STORM DAY` по умолчанию, `STORM NIGHT`, `STORM MIDNIGHT`, `STORM DREAM`, `STORM ELEMENTS`, `STORM GOTHIC`, `STORM ENERGY`, `STORM BLADE`, `STORM ELECTRO`, `STORM FANTASY`, `STORM CYBERPUNK 2077`, `STORM WARHAMMER 40K`, `STORM CITY`), 13 канонических акцентов (WCAG AA >= 4.5:1), 5 структур навигации, 5 наборов иконок, 4 вида макета и 11 шрифтов с переключением без перезагрузки, живым предпросмотром и ресайзом боковой панели (`224-420 px`).
  - Полная поддержка горячих клавиш (`F11` полный экран и возврат, `Ctrl+K` палитра команд, `Ctrl+,` оформление, `Ctrl+B` сайдбар, `F1` карта клавиш, `Ctrl+1..5`, `Alt+1..5`, `Esc`) и адаптивный мобильный режим без горизонтальной прокрутки.
  - Локальные шрифты **Century Gothic** (Regular и Bold в формате WOFF2, латиница + кириллица), работающие полностью автономно без доступа к интернету.
  - Уникальные цветные векторные SVG-иконки меню (`--ico-*` для тёмных и светлой тем), 3-строчная сетка быстрых плиток без сокращений, тонкая 1px огранка полей и режим снижения анимаций.
- **STORM CENTER - живая телеметрия и контроль**:
  - Опрос всех 3 аппаратных датчиков температуры в реальном времени: CPU Broadcom BCM4709 (`/proc/dmu/temperature`), радиомодуль 2.4 ГГц BCM4360 (`phy_tempsense`) и сопроцессор 5 ГГц Quantenna QSR1000 (`qcsapi_sockrpc`).
  - Интерактивный SVG-график истории температур и нагрузки CPU (данные хранятся строго в RAM `/tmp` без износа NAND-памяти).
- **Безопасный разгон по умолчанию и STORM Thermal Guard**:
  - Базовый профиль разгона `1200,800` (+20% к частоте CPU Broadcom Cortex-A9) с **жёсткой блокировкой памяти DDR3 на 800 МГц** для полной защиты от циклической перезагрузки загрузчика CFE.
  - Автоматический **Boot-Rollback Watchdog**: при нестабильном старте профиль автоматически откатывается на безопасный сток `1000,800`.
  - 3-уровневая активная термозащита **STORM Thermal Guard**: мягкое охлаждение (снижение мощности TX и приоритета фоновых служб), троттлинг и аварийный программный сброс частоты на `1000,800` при длительном перегреве.
  - Переключатель профилей в веб-интерфейсе: `1000 МГц (ШТАТНЫЙ)` / `1200 МГц (ОПТИМАЛЬНЫЙ)` / `1400 МГц (МАКСИМУМ)`.
- **Улучшенная агрегация Dual WAN (2 провайдера / WAN + USB 4G LTE)**:
  - Быстрые профили балансировки нагрузки (`1:1`, `3:1`) и резервирования (`Failover / Failback`) прямо из `STORM CENTER`.
  - Фоновый сторожевой демон `storm-dualwan-guard`: независимый мониторинг пинга, потерь и скорости по обоим каналам, автоматический перезапуск зависшего USB 4G/LTE модема и сброс зависших NAT-сессий при переключении канала.
- **Пакет функций из новых поколений ASUSWRT (5-вкладочный Центр STORM)**:
  - **VPN Director / VPN Fusion + Kill Switch** (`storm-vpn-director`): выборочная маршрутизация отдельных устройств и подсетей через `OpenVPN 1-5`, `WAN1` или `WAN2` с автоматической блокировкой утечек трафика при обрыве туннеля и многоисточниковым IPv6 Kill Switch (ARP, DHCP leases, `dhcp_staticlist`, RAM-кеш и периодическая синхронизация `sync-ks6`).
  - **STORM AdBlock + DNS-over-TLS в 1 клик** (`storm-adblock`): сетевая блокировка рекламы и трекеров на уровне `dnsmasq` с белым/чёрным списками, выделенным ограниченным логом DNS-запросов в RAM (`/tmp/storm_adblock_dns.log`, <= 256 КБ, без засорения `syslog.log`), автообновлением баз + 6 профилей шифрованного DNS (`Cloudflare`, `AdGuard DNS`, `Quad9`, `Google`, `NextDNS`) на базе `stubby`.
  - **Встроенный Speedtest** (`storm-speedtest`): прямой замер Download / Upload / Ping / Jitter раздельно для `WAN1` и `WAN2` с историей замеров и графиком.
  - **Game Boost, Anti-Bufferbloat и Open NAT** (`storm-game-boost`): планировщик `fq_codel`, приоритезация игровых ПК и консолей через `DSCP EF/CS4` и каталог из 9 игровых пресетов проброса портов (`PS5`, `Xbox`, `Steam`, `CS2`, `Dota 2`, `Valorant`, `Call of Duty`, `Minecraft`, `Plex`).
  - **Мастер изолированной IoT-сети и Ночной режим LED (Stealth Mode)** (`storm-iot-led`): быстрый запуск изолированной 2.4 ГГц сети для умного дома с лимитом скорости + автоматическое отключение светодиодов RT-AC87U (включая 5 ГГц Quantenna LED) по расписанию или кнопкой.
  - **Контроль устройств и диагностика сети нового поколения** (`storm-net-tools`): живой список клиентов с Wake-on-LAN, временной паузой и мгновенной блокировкой доступа по MAC, плюс комплексная проверка Ping / потерь / Path MTU / DNS и состояния каналов Dual WAN.
  - **Уведомления в Telegram** (`storm-alerts`): безопасная отправка событий (`boot`, `rollback`, `reboot`, `wan`, `new_mac`, `thermal`, `vpn`, `test`) с защитой токена через временный `curl -K` конфиг (`0600`) и антиспам-задержками.
  - **Умная ночная перезагрузка и контроль новых устройств** (`storm-ops`): плановая перезагрузка только при простое WAN ниже порога трафика и мониторинг появления неизвестных MAC-адресов в локальной сети.
- **Разблокированный функционал и оптимизация**:
  - Пользовательские скрипты JFFS, поддержка **Entware (USB)**, **DNS-over-TLS (Stubby)**, **Smart QoS (`fq_codel`)**, выборочная маршрутизация VPN, SSH (Dropbear).
  - Сетевой тюнинг `storm-net-tune`: увеличенные буферы TCP/UDP, оптимизация `nf_conntrack`, балансировка прерываний IRQ и RPS между двумя ядрами CPU при сохранении аппаратного ускорения **CTF + FA**.

## Установка прошивки

1. Скачайте готовый образ `.trx` и файл `SHA256SUMS.txt` со страницы [GitHub Releases](https://github.com/ReiKatari/STORM_ASUS_RT_87U/releases) или витрины [STORM GAMES WORLD](https://stormgamesworld.ru/programs?repo=STORM_ASUS_RT_87U).
2. Сверьте контрольную сумму перед прошивкой:
   - Windows (PowerShell): `Get-FileHash -Algorithm SHA256 STORM_ASUS_RT-87U_*.trx`
   - Linux / macOS: `sha256sum -c SHA256SUMS.txt`
3. Откройте веб-интерфейс роутера (`Администрирование -> Обновление микропрограммы`) и загрузите файл `.trx`.
4. Дождитесь завершения прошивки и перезагрузки (3-5 минут). При переходе с официальной прошивки ASUS рекомендуется выполнить сброс настроек к заводским после установки для чистой инициализации NVRAM.
5. После первого запуска роутер автоматически активирует профиль `1200,800` с защитой `STORM Thermal Guard` и проверит стабильность старта. При использовании режима Wi-Fi Unlocker `ALL` (отключение DFS/CAC) соблюдайте локальные нормы радиочастотного регулирования.

## Откат на стоковую прошивку и аварийное восстановление (CFE Recovery)

Перед возвратом на официальную прошивку ASUS рекомендуется перевести частоту процессора в штатный режим (`1000 МГц`, `clkfreq=1000,800`) в `STORM CENTER`, а после прошивки выполнить сброс NVRAM к заводским настройкам.

Если требуется восстановить роутер через загрузчик CFE:
1. Выключите питание роутера.
2. Зажмите кнопку **Reset** на задней панели и включите питание, удерживая кнопку 8-10 секунд до медленного мигания индикатора питания.
3. Подключите ПК кабелем в порт **LAN2** (статический IP `192.168.1.10`, маска `255.255.255.0`).
4. Откройте в браузере `http://192.168.1.1` (CFE MiniWeb Server) или используйте утилиту **ASUS Firmware Restoration** и загрузите нужный `.trx` образ.

## Диагностика и RMA

- Сформировать обезличенный диагностический архив (без паролей, PSK, токенов и PEM-ключей) можно в веб-интерфейсе `Центр STORM -> Обслуживание` или по SSH: `storm-ops diag-bundle` (архив `/tmp/storm_rma_bundle.tar.gz`, права `0600`).
- Проверить состояние телеметрии и защитных демонов по SSH: `cat /tmp/storm_telemetry.json /tmp/storm_arch_health.json`.

## Структура проекта

- `docker/` - воспроизводимая среда сборки Ubuntu LTS (32/64-bit) для кросс-компиляции ARMv7.
- `assets/` - уникальная иконка, фавиконы, векторный логотип и локальные шрифты WOFF2.
- `overlay/` - 13 системных демонов и общая библиотека `storm-lib.sh` (`storm-lib.sh`, `storm-oc-boot`, `storm-oc-apply`, `storm-thermal-guard`, `storm-dualwan-guard`, `storm-net-tune`, `storm-vpn-director`, `storm-adblock`, `storm-speedtest`, `storm-game-boost`, `storm-iot-led`, `storm-net-tools`, `storm-alerts`, `storm-ops`) и файлы интерфейса **STORM HYPERION 2026**.
- `scripts/` - скрипты извлечения бинарных блобов, применения патчей, сборки и автоматической верификации образа.
- `release/` - локальный каталог вывода сборки (`.trx` исключены из Git и публикуются в GitHub Releases / STORM GAMES WORLD вместе с `SHA256SUMS.txt`).
