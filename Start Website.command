#!/bin/bash
# Double-click to start Portfolio Agent locally, then it opens in your browser.
cd "$(dirname "$0")"
PORT=8000
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed. Get it from https://nodejs.org (or run: python3 -m http.server $PORT)."
  read -r -p "Press Enter to close."
  exit 1
fi
( sleep 1; open "http://localhost:$PORT" ) &
node serve.mjs "$PORT"
