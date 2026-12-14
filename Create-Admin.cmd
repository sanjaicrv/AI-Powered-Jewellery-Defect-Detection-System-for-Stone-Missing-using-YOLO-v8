@echo off
cd /d "%~dp0"
echo Finish any running inspections first. This restarts the local app.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0stop-local.ps1" -KeepEngine
if errorlevel 1 goto failed
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-local.ps1" -Bootstrap -SkipBuild
if errorlevel 1 goto failed
echo Open http://127.0.0.1:8090/login/admin
pause
exit /b
:failed
echo Check the console message and local application logs.
pause
