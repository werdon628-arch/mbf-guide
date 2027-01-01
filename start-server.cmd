@echo off
rem Запуск локального хоста справочника на http://localhost:8080
rem Если порт 8080 уже занят — просто откройте сайт в браузере.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 8080
