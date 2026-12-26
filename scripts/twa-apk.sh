#!/usr/bin/env bash
# twa-apk.sh — universelles TWA-Werkzeug für alle VitalOS-Apps (Bubblewrap-TWA).
#
#   pnpm run twa:build fuel              APK bauen (bubblewrap → gradle → zipalign → signieren;
#                                         Signatur-Fingerabdruck wird gegen assetlinks.json geprüft)
#   pnpm run twa:send fuel Matthias      APK per wacli (WhatsApp) an Klienten/Kontakt senden
#   pnpm run twa:build                   aus einem App-Repo heraus: App wird aus dem Pfad erkannt
#   scripts/twa-apk.sh install fuel     APK per adb auf Gerät/Emulator installieren
#
# Auflösung der App: TWA_APP_DIR → ~/dev/<app>-dev → <meta>/apps/<app> (jeweils mit
# twa/twa-manifest.json). Ohne App-Argument wird das aktuelle Verzeichnis aufwärts
# durchsucht. Apps ohne TWA-Setup (twa/ fehlt) werden klar gemeldet.
#
# Universell pro App: Name, Version, Package und Signier-Alias aus twa/twa-manifest.json,
# Keystore aus ~/.env/<app>-twa.env (Alias fuel-twa → FUEL_TWA_*, fitness-twa → FITNESS_TWA_*;
# generisches TWA_KEYSTORE/TWA_ALIAS/TWA_PASSWORD als Fallback).
#
# send-Flags: --message "…" | --no-text | --caption "…" | --apk <pfad>
#             | --pick N | --account <name> | --dry-run
# Env:        TWA_APP_DIR, TWA_ENV_FILE, TWA_WACLI_LOCK_WAIT (Default 60s — der
#             WhatsApp-Sync-Daemon hält den Store-Lock gelegentlich kurz).
set -euo pipefail

META="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

die() { echo "twa-apk: $*" >&2; exit 1; }

usage() {
  sed -n '2,21p' "${BASH_SOURCE[0]}"
}

# --- App-Auflösung --------------------------------------------------------------
has_twa_setup() { # echtes TWA-Setup: Manifest + generiertes Projekt (oder fertige APK).
  [ -f "$1/twa/twa-manifest.json" ] \
    && { [ -e "$1/twa/gradlew" ] || [ -f "$1/twa/app-release-signed.apk" ]; }
}
# Nur-Manifest-Kopien (z. B. aus anderen Apps kopiert) zählen nicht als Setup —
# frische Setups startet man mit TWA_APP_DIR=<pfad>, bis der erste Build lief.

resolve_app_dir() { # resolve_app_dir <name> → App-Verzeichnis mit echtem TWA-Setup
  local d
  if [ -n "${TWA_APP_DIR:-}" ]; then
    [ -f "$TWA_APP_DIR/twa/twa-manifest.json" ] && { printf '%s' "$TWA_APP_DIR"; return 0; }
    return 1
  fi
  for d in "$HOME/dev/$1-dev" "$META/apps/$1"; do
    has_twa_setup "$d" && { printf '%s' "$d"; return 0; }
  done
  return 1
}

infer_app_dir() { # aus dem aktuellen Verzeichnis aufwärts nach twa/twa-manifest.json suchen
  local d="$PWD"
  for _ in 1 2 3 4 5 6; do
    [ -f "$d/twa/twa-manifest.json" ] && { printf '%s' "$d"; return 0; }
    [ "$d" = "/" ] && return 1
    d="$(dirname "$d")"
  done
  return 1
}

twa_apps() { # Apps mit TWA-Setup, für Hilfetexte und Fehlermeldungen
  local d n found=""
  for d in "$HOME"/dev/*-dev "$META"/apps/*; do
    has_twa_setup "$d" || continue
    n="$(basename "$d")"; n="${n%-dev}"
    case " $found " in *" $n "*) ;; *) found="$found$n " ;; esac
  done
  printf '%s' "${found% }"
}

# --- Werte aus dem Bubblewrap-Manifest ------------------------------------------
load_manifest() {
  IFS=$'\t' read -r APP_NAME APP_VERSION APP_CODE PACKAGE_ID ALIAS_MANIFEST < <(
    TWA_M="$APP_DIR/twa/twa-manifest.json" node -e '
      const m = require(process.env.TWA_M);
      const g = (p, d) => p.split(".").reduce((o, k) => (o || {})[k], m) ?? d;
      process.stdout.write(
        [g("name", "App"), g("appVersion", "0.0.0"), g("appVersionCode", 0),
         g("packageId", ""), g("signingKey.alias", "")].join("\t") + "\n");
  ') || die "twa-manifest.json ist unlesbar ($APP_DIR/twa)."
  APP_ID="${ALIAS_MANIFEST%-twa}"                    # fuel-twa → fuel
  [ -n "$APP_ID" ] || APP_ID="${PACKAGE_ID##*.}"
  [ -n "$APP_ID" ] || APP_ID="$(basename "$APP_DIR")"
  APK="$APP_DIR/twa/app-release-signed.apk"
  ASSETLINKS="$APP_DIR/public/.well-known/assetlinks.json"
}

# --- JDK/Android-SDK ------------------------------------------------------------
# JDK: Bubblewrap-Config → env → Default (JDK 27 ist für Gradle zu neu, 17 funktioniert).
BW_JDK=""; BW_SDK=""
if [ -f "$HOME/.bubblewrap/config.json" ]; then
  BW_JDK="$(BW_C="$HOME/.bubblewrap/config.json" node -e '
    try { process.stdout.write(require(process.env.BW_C).jdkPath || "") } catch {}')"
  BW_SDK="$(BW_C="$HOME/.bubblewrap/config.json" node -e '
    try { process.stdout.write(require(process.env.BW_C).androidSdkPath || "") } catch {}')"
fi
export JAVA_HOME="${BW_JDK:-${JAVA_HOME:-/usr/lib/jvm/java-17-openjdk}}"

# Android-SDK validierend auflösen: nur ein Kandidat mit echten build-tools zählt —
# das shell-weite ANDROID_HOME zeigt hier auf einen Stub ohne build-tools.
resolve_android_home() {
  local cand
  for cand in "${ANDROID_HOME:-}" "$BW_SDK" "$HOME/Android/Sdk"; do
    if [ -n "$cand" ] && ls -d "$cand"/build-tools/*/ >/dev/null 2>&1; then
      printf '%s' "$cand"; return 0
    fi
  done
  return 1
}

# --- Signier-Umgebung ---------------------------------------------------------
twa_env() { # ~/.env/<app>-twa.env laden (nur build braucht sie)
  local f
  for f in "${TWA_ENV_FILE:-}" "$HOME/.env/$APP_ID-twa.env" "$HOME/.env/twa.env"; do
    if [ -n "$f" ] && [ -f "$f" ]; then set -a; . "$f"; set +a; return 0; fi
  done
  return 1
}
twa_var() { # twa_var KEYSTORE → $FUEL_TWA_KEYSTORE oder $TWA_KEYSTORE
  local prefixed="${APP_ID^^}_TWA_$1" generic="TWA_$1"
  printf '%s' "${!prefixed:-${!generic:-}}"
}

# --- Signatur gegen assetlinks.json prüfen (sonst startet die APK mit URL-Leiste)
check_assetlinks() {
  if [ ! -f "$ASSETLINKS" ]; then
    echo "⚠  public/.well-known/assetlinks.json fehlt im App-Repo — ohne sie zeigt die App eine Browser-Leiste."
    return 0
  fi
  local apk_sha links_pkg links_sha
  apk_sha="$("$BT/apksigner" verify --print-certs "$APK" \
    | sed -n 's/.*SHA-256 digest: //p' | head -1 | tr -d ' :')"
  IFS=$'\t' read -r links_pkg links_sha < <(
    ASSET="$ASSETLINKS" node -e '
      const a = require(process.env.ASSET);
      const t = (a.find(x => (x.target || {}).namespace === "android_app") || {}).target || {};
      process.stdout.write([t.package_name || "", (t.sha256_cert_fingerprints || [])[0] || ""].join("\t") + "\n");
    ')
  links_sha="$(printf '%s' "$links_sha" | tr -d ' :')"
  if [ "${links_sha^^}" = "${apk_sha^^}" ] && [ "$links_pkg" = "$PACKAGE_ID" ]; then
    echo "✓ Signatur-Digest und Package passen zu assetlinks.json"
    return 0
  fi
  echo "✗ APK passt NICHT zu assetlinks.json!" >&2
  echo "    APK:          ${apk_sha^^} ($PACKAGE_ID)" >&2
  echo "    assetlinks:   ${links_sha^^} ($links_pkg)" >&2
  echo "    → Die App würde mit Browser-Leiste starten. assetlinks.json fixen und deployen." >&2
  return 1
}

# --- build ---------------------------------------------------------------------
cmd_build() {
  ANDROID_HOME="$(resolve_android_home)" \
    || die "Kein Android-SDK mit build-tools gefunden (ANDROID_HOME, ~/.bubblewrap/config.json, ~/Android/Sdk)."
  export ANDROID_HOME
  [ -x "$JAVA_HOME/bin/java" ] || die "Kein JDK unter JAVA_HOME=$JAVA_HOME — Bubblewrap/Gradle brauchen JDK 17."
  twa_env || die "Keine Keystore-Env gefunden: ~/.env/$APP_ID-twa.env (oder TWA_ENV_FILE setzen)."
  local ks alias pass
  ks="$(twa_var KEYSTORE)"
  alias="$(twa_var ALIAS)"
  pass="$(twa_var PASSWORD)"
  [ -n "$pass" ] || die "Keystore-Passwort fehlt (${APP_ID^^}_TWA_PASSWORD)."
  alias="${alias:-$ALIAS_MANIFEST}"
  [ -n "$alias" ] || die "Signier-Alias fehlt (twa-manifest.json → signingKey.alias)."
  [ -n "$ks" ] && [ -f "$ks" ] || die "Keystore fehlt: '${ks:-<leer>}'"
  BT="$(ls -d "$ANDROID_HOME"/build-tools/*/ 2>/dev/null | sort -V | tail -1)"
  [ -n "$BT" ] || die "Keine Android build-tools unter $ANDROID_HOME/build-tools."
  BT="${BT%/}"

  echo "▸ Baue $APP_NAME v$APP_VERSION (code $APP_CODE) — Package $PACKAGE_ID [$APP_DIR]"
  ln -sf "$ks" "$APP_DIR/twa/android.keystore"   # ignorierter Symlink auf den echten Keystore
  (
    cd "$APP_DIR/twa"
    npx @bubblewrap/cli update --skipVersionUpgrade || exit 1
    ./gradlew --no-daemon assembleRelease || exit 1
    "$BT/zipalign" -f -p 4 app/build/outputs/apk/release/app-release-unsigned.apk app-release-aligned.apk
    # Passwort nur über Umgebungsvariable, nie auf die Kommandozeile (env: statt pass:)
    TWA_APK_SIGN_PASS="$pass" "$BT/apksigner" sign \
      --ks "$ks" --ks-key-alias "$alias" \
      --ks-pass env:TWA_APK_SIGN_PASS --key-pass env:TWA_APK_SIGN_PASS \
      --out app-release-signed.apk app-release-aligned.apk
    rm -f app-release-aligned.apk
  ) || die "Build fehlgeschlagen."

  check_assetlinks || exit 1
  echo "✓ $APK ($(du -h "$APK" | cut -f1)) — Installation: scripts/twa-apk.sh install"
}

# --- send ----------------------------------------------------------------------
DRY=0
cmd_send() {
  local recipient="" msg="" caption="" pick="" account="" no_text=0
  while [ $# -gt 0 ]; do case "$1" in
    --message|--msg) msg="$2"; shift 2 ;;
    --caption)       caption="$2"; shift 2 ;;
    --apk)           APK="$2"; shift 2 ;;
    --pick)          pick="$2"; shift 2 ;;
    --account)       account="$2"; shift 2 ;;
    --no-text)       no_text=1; shift ;;
    --dry-run)       DRY=1; shift ;;
    -h|--help)       usage; exit 0 ;;
    -*)              die "Unbekannte Option: $1 (siehe Dateikopf scripts/twa-apk.sh)" ;;
    *)  [ -z "$recipient" ] || die "Nur ein Empfänger möglich: $recipient und $1"
        recipient="$1"; shift ;;
  esac; done
  [ -n "$recipient" ] || die "Empfänger fehlt — z. B.: pnpm run twa:send <app> <Nummer|Kontaktname>"
  [ -f "$APK" ] || die "$APK fehlt — erst 'pnpm run twa:build <app>' laufen lassen (oder --apk <pfad>)."
  command -v wacli >/dev/null || die "wacli nicht gefunden (https://wacli.sh)."

  local display="${APP_NAME// /-}-v${APP_VERSION}.apk"
  [ -n "$msg" ] || msg="Hallo! 📲 Anbei ${APP_NAME} als Android-App (Version ${APP_VERSION}).

Installation: APK öffnen → „Installieren“ (ggf. „Unbekannte Quellen“ erlauben — normal für Apps außerhalb des Play Store).

Die App läuft direkt vom Web: Updates kommen automatisch, ohne Neu-Installation."
  [ -n "$caption" ] || caption="${APP_NAME} v${APP_VERSION} — Android-App (APK)"

  local lock="${TWA_WACLI_LOCK_WAIT:-60s}"
  local args
  if [ "$no_text" -eq 0 ]; then
    args=(send text --to "$recipient" --message "$msg" --lock-wait "$lock")
    [ -n "$account" ] && args+=(--account "$account")
    [ -n "$pick" ] && args+=(--pick "$pick")
    run_wacli "${args[@]}" || die "Textversand an $recipient fehlgeschlagen."
  fi
  args=(send file --to "$recipient" --file "$APK" --filename "$display" \
        --as document --caption "$caption" --lock-wait "$lock")
  [ -n "$account" ] && args+=(--account "$account")
  [ -n "$pick" ] && args+=(--pick "$pick")
  run_wacli "${args[@]}" || die "APK-Versand an $recipient fehlgeschlagen."
  [ "$DRY" -eq 1 ] || echo "✓ $APP_NAME v$APP_VERSION an „$recipient“ gesendet."
}

run_wacli() {
  if [ "$DRY" -eq 1 ]; then
    echo "DRY-RUN: wacli $(printf '%q ' "$@")"
  else
    wacli "$@"
  fi
}

# --- install -------------------------------------------------------------------
cmd_install() {
  [ -f "$APK" ] || die "$APK fehlt — erst 'pnpm run twa:build <app>' laufen lassen."
  local adb=""
  command -v adb >/dev/null 2>&1 && adb="$(command -v adb)"
  if [ -z "$adb" ]; then
    local sdk; sdk="$(resolve_android_home || true)"
    [ -n "$sdk" ] && [ -x "$sdk/platform-tools/adb" ] && adb="$sdk/platform-tools/adb"
  fi
  [ -n "$adb" ] || die "adb nicht gefunden (Android platform-tools)."
  "$adb" install -r "$APK" || die "adb install fehlgeschlagen — Gerät/Emulator verbunden?"
  echo "✓ $APP_NAME v$APP_VERSION installiert."
}

# --- dispatch --------------------------------------------------------------------
CMD="${1:-}"; shift || true
case "$CMD" in
  build|send|install) ;;
  help|-h|--help) usage; exit 0 ;;
  "") usage >&2; exit 2 ;;
  *) echo "twa-apk: Unbekannter Befehl: $CMD" >&2; usage >&2; exit 2 ;;
esac

APP_DIR=""
if [ $# -gt 0 ]; then
  d="$(resolve_app_dir "$1" || true)"
  if [ -n "$d" ]; then APP_DIR="$d"; shift; fi
fi
if [ -z "$APP_DIR" ]; then
  APP_DIR="$(infer_app_dir)" || die "App nicht erkannt. Usage: twa-apk.sh <befehl> <app> … — Apps mit TWA: $(twa_apps)"
fi
load_manifest

case "$CMD" in
  build)   [ $# -eq 0 ] || die "build nimmt außer der App keine Argumente."; cmd_build ;;
  send)    cmd_send "$@" ;;
  install) [ $# -eq 0 ] || die "install nimmt außer der App keine Argumente."; cmd_install ;;
esac
