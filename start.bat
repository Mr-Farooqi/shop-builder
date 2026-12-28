@echo off
cd /d "%~dp0"
echo Starting ShopLaunch (fresh shop-builder project)...
if not exist dist (
  echo Building frontend...
  call npm run build
)
echo Open http://localhost:4100 in your browser
node server/index.js
pause
