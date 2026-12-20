@echo off
setlocal EnableExtensions DisableDelayedExpansion
chcp 65001 >nul
title Phong Kham Nha Khoa - Admin
cd /d "%~dp0" || exit /b 1
if exist "%~dp0..\tools\node-v24.21.0-win-x64\node.exe" set "PATH=%~dp0..\tools\node-v24.21.0-win-x64;%PATH%"
call npm.cmd run create-owner
pause
endlocal
