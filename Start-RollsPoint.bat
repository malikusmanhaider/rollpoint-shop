@echo off
title RollsPoint Next.js - Local Server
cd /d "%~dp0"

echo =====================================================
echo   Starting RollsPoint Next.js Website...
echo =====================================================
echo.

for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000 " ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>&1

if not exist "node_modules\" (
    echo Installing dependencies...
    call npm install
    echo.
)

if not exist ".env.local" (
    if exist ".env.example" (
        copy ".env.example" ".env.local" >nul
        echo [INFO] .env.local banai gayi hai .env.example se.
        echo [INFO] Agar database/upload chalani ho to .env.local mein MONGODB_URI, JWT_SECRET aur CLOUDINARY keys daal dein.
        echo.
    )
)

if not exist ".next\" (
    echo Building production bundle...
    call npm run build
    echo.
)

echo Keep this window open while using the website. Close it to stop the server.
echo Opening http://localhost:3000 ...
echo.

start "" cmd /c "timeout /t 3 /nobreak >nul & start "" http://localhost:3000"
npm run start
pause

