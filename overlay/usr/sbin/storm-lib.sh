#!/bin/sh
# STORM ASUS RT-87U - Shared BusyBox ash Library (1.0.32)
# Compatible with BusyBox 1.25.1 ash (no bashisms, no timeout, no mktemp).

STORM_NL='
'
[ -z "$LOG_TAG" ] && LOG_TAG="STORM"

HAS_USLEEP=0
command -v usleep >/dev/null 2>&1 && HAS_USLEEP=1

log_msg() {
    logger -t "${LOG_TAG:-STORM}" "$1" 2>/dev/null
}

json_esc() {
    printf '%s' "$1" | tr '\r\n\t' '   ' | tr -d '\001-\037' | sed 's/\\/\\\\/g; s/"/\\"/g'
}

strip_spaces() {
    case "$1" in
        *' '*|*'	'*) printf '%s' "$1" | tr -d ' \t' ;;
        *) printf '%s' "$1" ;;
    esac
}

valid_mac() {
    case "$1" in
        ''|*"$STORM_NL"*|*[!0-9A-Fa-f:]*) return 1 ;;
    esac
    printf '%s\n' "$1" | grep -Eq '^([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}$'
}

valid_ip() {
    case "$1" in
        ''|*"$STORM_NL"*|*[!0-9.]*) return 1 ;;
    esac
    printf '%s\n' "$1" | awk -F'.' '
    NF == 4 {
        for (i = 1; i <= 4; i++) {
            if ($i !~ /^(0|[1-9][0-9]*)$/ || $i + 0 > 255) exit 1;
        }
        if ($1 + 0 == 0 || $1 + 0 == 127 || $1 + 0 >= 224) exit 1;
        exit 0;
    }
    { exit 1 }'
}

valid_cidr() {
    case "$1" in
        ''|*"$STORM_NL"*|*[!0-9./]*) return 1 ;;
    esac
    printf '%s\n' "$1" | awk '
    {
        split($0, p, "/");
        if (length(p) > 2) exit 1;
        if (length(p) == 2 && (p[2] !~ /^(0|[1-9][0-9]*)$/ || p[2] + 0 > 32)) exit 1;
        if (split(p[1], o, ".") != 4) exit 1;
        for (i = 1; i <= 4; i++) {
            if (o[i] !~ /^(0|[1-9][0-9]*)$/ || o[i] + 0 > 255) exit 1;
        }
        exit 0;
    }'
}

run_timeout() {
    _TO="$1"
    shift
    "$@" &
    _PID=$!
    if [ "$HAS_USLEEP" = "1" ]; then
        _LIM=$((_TO * 50))
        _SLP="usleep 20000"
    else
        _LIM="$_TO"
        _SLP="sleep 1"
    fi
    _I=0
    while [ "$_I" -lt "$_LIM" ]; do
        if ! kill -0 "$_PID" 2>/dev/null; then
            wait "$_PID" 2>/dev/null
            return $?
        fi
        $_SLP
        _I=$((_I + 1))
    done
    if kill -0 "$_PID" 2>/dev/null; then
        kill "$_PID" 2>/dev/null
        kill -9 "$_PID" 2>/dev/null
        wait "$_PID" 2>/dev/null
        return 124
    fi
    wait "$_PID" 2>/dev/null
    return $?
}

acquire_lock() {
    _LNAME="$1"
    _LMAX="${2:-50}"
    _LMODE="${3:-wait}"
    _LDIR="/var/run/storm_${_LNAME}.lock"
    mkdir -p /var/run 2>/dev/null
    _LW=0
    _LEMPTY=0
    while ! mkdir "$_LDIR" 2>/dev/null; do
        _LP="$(cat "$_LDIR/pid" 2>/dev/null)"
        if [ -n "$_LP" ] && ! kill -0 "$_LP" 2>/dev/null; then
            rm -rf "$_LDIR" 2>/dev/null
            continue
        fi
        if [ -z "$_LP" ]; then
            _LEMPTY=$((_LEMPTY + 1))
            if [ "$_LEMPTY" -ge 5 ]; then
                rm -rf "$_LDIR" 2>/dev/null
                _LEMPTY=0
                continue
            fi
            if [ "$HAS_USLEEP" = "1" ]; then
                usleep 50000 2>/dev/null || sleep 1
            else
                sleep 1
            fi
            continue
        fi
        if [ "$_LMODE" = "nowait" ]; then
            return 1
        fi
        _LW=$((_LW + 1))
        if [ "$_LW" -ge "$_LMAX" ]; then
            rm -rf "$_LDIR" 2>/dev/null
            mkdir "$_LDIR" 2>/dev/null || return 1
            break
        fi
        if [ "$HAS_USLEEP" = "1" ]; then
            usleep 100000 2>/dev/null || sleep 1
        else
            sleep 1
        fi
    done
    echo $$ > "$_LDIR/pid" 2>/dev/null
    _STORM_LOCK_DIR="$_LDIR"
    return 0
}

release_lock() {
    if [ -n "$1" ]; then
        _RLDIR="/var/run/storm_${1}.lock"
    else
        _RLDIR="${_STORM_LOCK_DIR:-}"
    fi
    if [ -n "$_RLDIR" ] && [ -d "$_RLDIR" ] && [ "$(cat "$_RLDIR/pid" 2>/dev/null)" = "$$" ]; then
        rm -rf "$_RLDIR" 2>/dev/null
    fi
}
