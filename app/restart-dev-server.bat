@echo off
title Restarting Development Server

echo ========================================
echo  Supabase DATABASE_URL Fix Applied
echo ========================================
echo.
echo The DATABASE_URL has been updated in:
echo  - .env
echo  - .env.local
echo  - .env.production
echo.
echo ========================================
echo  Restarting Development Server...
echo ========================================
echo.

timeout /t 3 /nobreak >nul

echo Stopping current development server (if running)...
taskkill /f /im node.exe 2>nul
echo.

echo Starting development server...
npm run dev

echo.
echo Press any key to exit...
pause >nul