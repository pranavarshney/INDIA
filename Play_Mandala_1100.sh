#!/usr/bin/env bash
DIR="$(cd "$(dirname "$0")" && pwd)"
FILE="$DIR/dist/index.html"
if command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$FILE"
elif command -v open >/dev/null 2>&1; then
  open "$FILE"
else
  echo "Open this file directly in your browser: $FILE"
fi
