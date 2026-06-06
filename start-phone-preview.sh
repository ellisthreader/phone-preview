#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_URL="${1:-http://localhost:8081}"
LOCAL_ELECTRON="$SCRIPT_DIR/node_modules/.bin/electron"
DETACH=()

if command -v setsid >/dev/null 2>&1; then
  DETACH=(setsid -f)
fi

if [[ -x "${PHONE_PREVIEW_ELECTRON:-}" ]]; then
  ELECTRON_DISABLE_SECURITY_WARNINGS=true "${DETACH[@]}" "$PHONE_PREVIEW_ELECTRON" --no-sandbox "$SCRIPT_DIR/electron-main.js" "$APP_URL" >/dev/null 2>&1 &
elif [[ -x "$LOCAL_ELECTRON" ]]; then
  ELECTRON_DISABLE_SECURITY_WARNINGS=true "${DETACH[@]}" "$LOCAL_ELECTRON" --no-sandbox "$SCRIPT_DIR/electron-main.js" "$APP_URL" >/dev/null 2>&1 &
elif command -v electron >/dev/null 2>&1; then
  ELECTRON_DISABLE_SECURITY_WARNINGS=true "${DETACH[@]}" electron --no-sandbox "$SCRIPT_DIR/electron-main.js" "$APP_URL" >/dev/null 2>&1 &
else
  printf 'Electron is required. Run npm install in %s, then try again.\n' "$SCRIPT_DIR" >&2
  exit 1
fi
