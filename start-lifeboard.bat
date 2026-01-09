@echo off
title LifeBoard 2026 – Starter
color 0A
echo ================================================
echo   LIFEBOARD 2026 – STARTER
echo ================================================

:: Prüfen ob Node.js installiert ist
where node >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js ist nicht installiert oder nicht im Pfad.
    echo ► Bitte installiere Node.js von https://nodejs.org
    pause
    exit /b
)

:: Prüfen ob npm installiert ist
where npm >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo ❌ npm wurde nicht gefunden.
    echo ► Bitte stelle sicher, dass npm mit Node.js installiert ist.
    pause
    exit /b
)

echo ✅ Node.js und npm gefunden.
echo --------------------------------

:: Electron installieren, falls nicht vorhanden
IF NOT EXIST node_modules (
    echo 📦 Installiere Abhängigkeiten...
    npm install
)

:: Projekt starten
echo 🚀 Starte LifeBoard 2026...
npm start

pause
