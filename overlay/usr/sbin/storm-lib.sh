#!/bin/sh
# STORM ASUS RT-87U - Shared BusyBox ash Library (1.0.39)
# Compatible with BusyBox 1.25.1 ash (no bashisms, no timeout, no mktemp).

STORM_NL='
'
[ -z "${LOG_TAG:-}" ] && LOG_TAG="STORM"

HAS_USLEEP=0
command -v usleep >/dev/null 2>&1 && HAS_USLEEP=1

# Resolve actual process PID without subshell forks (safe inside BusyBox ash subshells where $$ stays parent PID)
resolve_current_pid() {
    _CURRENT_PID=""
    if [ -r /proc/self/stat ]; then
        read _CURRENT_PID _CP_REST < /proc/self/stat 2>/dev/null || _CURRENT_PID=""
    fi
    case "$_CURRENT_PID" in
        ''|*[!0-9]*) _CURRENT_PID="$$" ;;
    esac
}

log_msg() {
    logger -t "${LOG_TAG:-STORM}" "$1" 2>/dev/null
}

STORM_CR="$(printf '\r')"
STORM_CTRL_SET="$(printf '\001\002\003\004\005\006\007\010\011\012\013\014\015\016\017\020\021\022\023\024\025\026\027\030\031\032\033\034\035\036\037')"

json_esc() {
    case "$1" in
        *'"'*|*'\'*|*"$STORM_CR"*|*"$STORM_NL"*|*["$STORM_CTRL_SET"]*)
            printf '%s' "$1" | tr '\r\n\t' '   ' | tr -d '\001-\037' | sed 's/\\/\\\\/g; s/"/\\"/g'
            ;;
        *)
            printf '%s' "$1"
            ;;
    esac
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

# Double-fork helper to spawn fire-and-forget jobs from long-running daemons with 0 zombies
spawn_detached() {
    ( "$@" </dev/null >/dev/null 2>&1 & )
}

# Atomic file write helper: atomic_write <target_path> <content>
atomic_write() {
    _AW_DST="$1"
    _AW_VAL="$2"
    _AW_TMP="${_AW_DST}.tmp.$$"
    printf '%s\n' "$_AW_VAL" > "$_AW_TMP" 2>/dev/null && mv -f "$_AW_TMP" "$_AW_DST" 2>/dev/null
}

# Fail-closed CA bundle lookup (/etc first, /rom fallback)
storm_ca_file() {
    for _CA in /etc/ssl/certs/ca-certificates.crt /rom/etc/ssl/certs/ca-certificates.crt /rom/etc/ssl/cert.pem; do
        if [ -r "$_CA" ] && [ -s "$_CA" ]; then
            printf '%s' "$_CA"
            return 0
        fi
    done
    return 1
}

# Measure 64 KB NVRAM usage/free bytes (RT-AC87U NVRAM_SPACE = 65536)
nvram_usage_stats() {
    _NV_OUT="$(nvram show 2>&1 | awk '
        /^size:/ {
            if (match($0, /[0-9]+/)) used = substr($0, RSTART, RLENGTH) + 0;
            if (match($0, /\([0-9]+ left\)/)) {
                s = substr($0, RSTART + 1, RLENGTH - 6) + 0;
                left = s;
            }
        }
        END {
            if (used > 0 || left > 0) {
                printf "%d %d\n", used + 0, left + 0;
            }
        }')"
    if [ -n "$_NV_OUT" ]; then
        printf '%s\n' "$_NV_OUT"
        return 0
    else
        echo "-1 0"
        return 1
    fi
}

# Guarded nvram commit: fail-closed on parse failure or < 4096 bytes left in 64 KB NVRAM (unless force=1)
nvram_safe_commit() {
    _NV_FORCE="${1:-0}"
    if [ "$_NV_FORCE" != "1" ]; then
        _NV_RES="$(nvram_usage_stats)"
        _NV_RC=$?
        _NV_USED="${_NV_RES%% *}"
        _NV_LEFT="${_NV_RES##* }"
        [ -z "$_NV_USED" ] && _NV_USED="-1"
        [ -z "$_NV_LEFT" ] && _NV_LEFT="0"
        if [ "$_NV_RC" -ne 0 ] || [ "$_NV_USED" -lt 0 ]; then
            log_msg "NVRAM GUARD: commit blocked (unable to read 64 KB NVRAM usage - fail-closed)"
            return 1
        fi
        if [ "$_NV_USED" -gt 0 ] && [ "$_NV_LEFT" -lt 4096 ]; then
            log_msg "NVRAM GUARD: commit blocked (used=${_NV_USED}B, left=${_NV_LEFT}B < 4096B)"
            return 1
        fi
    fi
    nvram commit 2>/dev/null
}

_kill_child_tree() {
    local _KP_ROOT _KP_STAT _KP_LINE _KP_P _KP_TAIL _KP_PP
    _KP_ROOT="$1"
    [ -n "$_KP_ROOT" ] || return 0
    for _KP_STAT in /proc/[0-9]*/stat; do
        [ -r "$_KP_STAT" ] || continue
        IFS= read -r _KP_LINE < "$_KP_STAT" 2>/dev/null || continue
        _KP_P="${_KP_LINE%% *}"
        _KP_TAIL="${_KP_LINE##*) }"
        set -- $_KP_TAIL
        _KP_PP="${2:-}"
        if [ "$_KP_PP" = "$_KP_ROOT" ]; then
            _kill_child_tree "$_KP_P"
            kill "$_KP_P" 2>/dev/null
            kill -9 "$_KP_P" 2>/dev/null
        fi
    done
}

_pid_alive_nonzombie() {
    _PA_PID="$1"
    if [ -r "/proc/${_PA_PID}/stat" ]; then
        IFS= read -r _PA_LINE < "/proc/${_PA_PID}/stat" 2>/dev/null || return 1
        _PA_TAIL="${_PA_LINE##*) }"
        _PA_ST="${_PA_TAIL%% *}"
        [ "$_PA_ST" = "Z" ] && return 1
        return 0
    fi
    kill -0 "$_PA_PID" 2>/dev/null
}

run_timeout() {
    _TO="$1"
    shift
    case "$_TO" in ''|*[!0-9]*) _TO=5 ;; esac
    "$@" &
    _PID=$!
    if [ "$HAS_USLEEP" = "1" ]; then
        _LIM=$((_TO * 10))
        _SLP="usleep 100000"
    else
        _LIM="$_TO"
        _SLP="sleep 1"
    fi
    _I=0
    while [ "$_I" -lt "$_LIM" ]; do
        if ! _pid_alive_nonzombie "$_PID"; then
            wait "$_PID" 2>/dev/null
            return $?
        fi
        $_SLP
        _I=$((_I + 1))
    done
    if _pid_alive_nonzombie "$_PID"; then
        _kill_child_tree "$_PID"
        kill "$_PID" 2>/dev/null
        [ "$HAS_USLEEP" = "1" ] && usleep 100000 || sleep 1
        _kill_child_tree "$_PID"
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
            if [ "$_LMODE" = "nowait" ]; then
                return 1
            fi
            _LEMPTY=$((_LEMPTY + 1))
            if [ "$_LEMPTY" -ge 8 ]; then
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
            # Never steal a lock held by a still-running process
            if [ -n "$_LP" ] && kill -0 "$_LP" 2>/dev/null; then
                log_msg "Lock busy (storm_${_LNAME}, holder PID=${_LP}) - skipping steal"
                return 1
            fi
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
    resolve_current_pid
    _MY_PID="$_CURRENT_PID"
    printf '%s\n' "$_MY_PID" > "${_LDIR}/pid.tmp" 2>/dev/null && mv -f "${_LDIR}/pid.tmp" "${_LDIR}/pid" 2>/dev/null
    _STORM_LOCK_DIR="$_LDIR"
    return 0
}

release_lock() {
    if [ -n "$1" ]; then
        _RLDIR="/var/run/storm_${1}.lock"
    else
        _RLDIR="${_STORM_LOCK_DIR:-}"
    fi
    resolve_current_pid
    _MY_PID="$_CURRENT_PID"
    if [ -n "$_RLDIR" ] && [ -d "$_RLDIR" ]; then
        _HPID="$(cat "$_RLDIR/pid" 2>/dev/null)"
        if [ "$_HPID" = "$_MY_PID" ] || [ "$_HPID" = "$$" ]; then
            rm -rf "$_RLDIR" 2>/dev/null
        fi
    fi
}
