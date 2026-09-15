@echo off
title StartWords English - Stop Server

echo Looking for dev server process on port 3000...
set FOUND=0
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000 " ^| findstr "LISTENING"') do (
    set FOUND=1
    echo Found process PID=%%a, killing it...
    taskkill /F /T /PID %%a >nul 2>&1
)

if "%FOUND%"=="0" (
    echo No running server found on port 3000.
) else (
    echo Server stopped.
)
echo.
pause
