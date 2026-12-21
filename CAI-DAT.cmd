@echo off
setlocal EnableExtensions DisableDelayedExpansion
chcp 65001 >nul
title Dental Clinic - Cai lan dau
cd /d "%~dp0" || goto :failed
if exist "%ProgramFiles%\Docker\Docker\resources\bin\docker.exe" set "PATH=%ProgramFiles%\Docker\Docker\resources\bin;%PATH%"
if exist "%~dp0..\tools\node-v24.21.0-win-x64\node.exe" set "PATH=%~dp0..\tools\node-v24.21.0-win-x64;%PATH%"
where.exe node.exe >nul 2>&1 || goto :failed
where.exe npm.cmd >nul 2>&1 || goto :failed
set "DOCKER_CONTEXT="
echo [1/7] Kiem tra may va cac cong
node.exe scripts\first-install.mjs || goto :failed
set "DOCKER_CONTEXT=desktop-linux"
echo [2/7] Cai thu vien
call npm.cmd ci || goto :failed
echo [3/7] Tao kho du lieu va hop thu tren may
call npm.cmd run db:setup || goto :failed
echo [4/7] Tao bang va cap quyen
call npm.cmd run db:migrate || goto :failed
echo [5/7] Nap du lieu de bam thu
call npm.cmd run db:seed || goto :failed
echo [6/7] Kiem tra du lieu va quyen
call npm.cmd run db:verify || goto :failed
call npm.cmd run db:identity || goto :failed
echo [7/7] Mo che do xem truoc ngon ngu tren may
node.exe scripts\first-install.mjs --preview || goto :failed
echo Da cai xong. Mo du an bang Start.cmd.
call Start.cmd
exit /b %errorlevel%

:failed
echo.
echo Da dung. Ghi lai buoc bi loi va xem muc Cai lan dau trong VAN-HANH.md.
pause >nul
exit /b 1
