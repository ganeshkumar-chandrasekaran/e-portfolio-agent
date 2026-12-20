#!/bin/bash
# macOS: double-click to start Portfolio Agent locally; it opens in your browser.
# Keep this window open while you use the site. Close it (or press Ctrl+C) to stop.
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed. Download it from https://nodejs.org (LTS), then double-click this file again."
  read -r -p "Press Enter to close."
  exit 1
fi
node serve.mjs 8000 --open
