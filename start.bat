@echo off
chcp 65001 >nul
title BintangOverlay MLBB - Server Overlay
cd /d "%~dp0"

set "NODE_EXE=%~dp0runtime\node.exe"

if not exist "%NODE_EXE%" (
  where node >nul 2>nul
  if errorlevel 1 (
    echo.
    echo  Node.js 22.15+ tidak ditemukan.
    echo  Folder runtime\node.exe hilang. Unduh Node.js LTS di https://nodejs.org
    echo  lalu jalankan: node server.mjs --open
    echo.
    pause
    exit /b 1
  )
  set "NODE_EXE=node"
)

"%NODE_EXE%" server.mjs --open
if errorlevel 1 (
  echo.
  echo  Server berhenti dengan error. Periksa pesan di atas.
  pause
)
