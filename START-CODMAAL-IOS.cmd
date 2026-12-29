@echo off
setlocal
title Codmaal AI - Expo Go
cd /d "%~dp0frontend" || exit /b 1
set "CLI=..\node_modules\expo\bin\cli"
if /i "%~1"=="--check" (
  node "%CLI%" start --help
  exit /b
)
set "EXPO_OFFLINE="
set "CI="
set "REACT_NATIVE_PACKAGER_HOSTNAME="
echo Codmaal - Expo Go
node "%CLI%" whoami
if errorlevel 1 (
  echo Halkan ku qor email-ka iyo password-ka Expo marka lagu weydiiyo.
  echo Password-ka lama soo bandhigayo markaad qorayso.
  node "%CLI%" login --no-browser
  if errorlevel 1 goto failed
)
node "%CLI%" whoami
if errorlevel 1 goto failed
echo Marka QR-ku soo baxo, ku sawir Camera-da iPhone-ka.
node "%CLI%" start --go --lan --port 8084 --clear
if errorlevel 1 goto failed
exit /b 0
:failed
echo Expo ma bilaabmin. Fariinta khaladka kor ka eeg.
pause
exit /b 1
