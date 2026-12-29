@echo off
setlocal
cd /d "%~dp0frontend" || exit /b 1
if /i "%~1"=="--check" (
  node ..\node_modules\expo\bin\cli start --help
  exit /b
)
echo Codmaal - Expo Go for iPhone
echo The tunnel makes the development server accessible over the internet.
echo Keep the QR private. Press Ctrl+C to stop the tunnel.
set "EXPO_OFFLINE="
set "REACT_NATIVE_PACKAGER_HOSTNAME="
node ..\node_modules\expo\bin\cli start --go --tunnel ngrok --port 8083
if errorlevel 1 pause
