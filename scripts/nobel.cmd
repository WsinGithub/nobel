@echo off
setlocal
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0nobel.ps1" %*
exit /b %ERRORLEVEL%
