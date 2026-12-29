@echo off
setlocal
title Codmaal - Backend and OpenRouter
cd /d "%~dp0backend" || exit /b 1
if /i "%~1"=="local" set "MONGODB_URI=mongodb://127.0.0.1:27017/codmaal"
node ../scripts/mobile-backend.mjs --ios
if errorlevel 1 pause
