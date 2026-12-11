@echo off
title Updating Portfolio Media...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0sync-media.ps1"
echo.
pause
