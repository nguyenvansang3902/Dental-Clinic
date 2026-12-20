@echo off
setlocal EnableExtensions DisableDelayedExpansion
chcp 65001 >nul
title Vuon Tam Smile - Khoi dong
cd /d "%~dp0" || goto :failed
if exist "%ProgramFiles%\Docker\Docker\resources\bin\docker.exe" set "PATH=%ProgramFiles%\Docker\Docker\resources\bin;%PATH%"
if exist "%~dp0..\tools\node-v24.21.0-win-x64\node.exe" set "PATH=%~dp0..\tools\node-v24.21.0-win-x64;%PATH%"
where.exe node.exe >nul 2>&1
if errorlevel 1 (
  echo Khong tim thay Node.js 24. Vui long kiem tra cai dat.
  goto :failed
)
if /i "%~1"=="--stop" (
  node.exe "scripts\start-local.ts" --stop
) else (
  node.exe "scripts\start-local.ts"
)
if errorlevel 1 goto :failed
exit /b 0

:failed
echo.
echo Nhan phim bat ky de dong cua so.
pause >nul
exit /b 1
