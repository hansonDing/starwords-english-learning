@echo off
title StartWords English - Dev Server
cd /d "%~dp0"

echo ============================================
echo   StartWords English Dev Server
echo   URL: http://localhost:3000/starwords-english-learning/
echo   Stop: close this window, or run stop.bat
echo ============================================
echo.

if not exist node_modules (
    echo [1/2] First run: installing dependencies, please wait...
    call npm install --no-audit --no-fund
    if errorlevel 1 (
        echo.
        echo npm install failed. Make sure Node.js is installed and in PATH.
        pause
        exit /b 1
    )
    echo.
)

echo [2/2] Starting dev server...
echo Browser will open automatically in a few seconds.
echo.

start "" /min cmd /c "timeout /t 4 /nobreak >nul && start http://localhost:3000/starwords-english-learning/"

call npm run dev

echo.
echo Dev server stopped.
pause
