@echo off
rem Windows: double-click to start Portfolio Agent locally; it opens in your browser.
rem Keep this window open while you use the site. Close it (or press Ctrl+C) to stop.
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Download it from https://nodejs.org ^(LTS^), then double-click this file again.
  pause
  exit /b 1
)
node serve.mjs 8000 --open
pause
