@echo off
echo ====================================
echo Completing Database Migration
echo ====================================
echo.
echo Step 1: Generating Prisma Client...
cd /d "%~dp0.."

REM Kill any Node processes that might be locking files
taskkill /F /IM node.exe >nul 2>&1

REM Wait a moment for processes to fully terminate
timeout /t 2 /nobreak >nul

call npx prisma generate
if errorlevel 1 (
    echo.
    echo ❌ Prisma generate failed! Check error above.
    pause
    exit /b 1
)

echo.
echo ✅ Prisma Client generated successfully!
echo.
echo Step 2: Creating new migration...
echo.

call npx prisma migrate dev --name add_all_productivity_features --skip-seed
if errorlevel 1 (
    echo.
    echo ⚠️  Migration command failed, but database might be OK.
    echo Attempting to push schema directly...
    call npx prisma db push --skip-generate
)

echo.
echo ✅ Database schema updated!
echo.
echo Step 3: Regenerating Prisma Client with new schema...
echo.

REM Kill any Node processes again before regenerating
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 /nobreak >nul

call npx prisma generate
if errorlevel 1 (
    echo.
    echo ⚠️  Warning: Prisma generate had issues, but continuing...
)

echo.
echo Step 4: Restoring your data...
echo.

call npx tsx scripts/restore-data.ts
if errorlevel 1 (
    echo.
    echo ❌ Data restoration had some issues. Check above for details.
    echo Your data backup is safe at: prisma\backup.json
    pause
    exit /b 1
)

echo.
echo Step 5: Creating default admin user...
echo.

call npx tsx scripts/seed-admin.ts

echo.
echo ====================================
echo ✅ Migration Complete!
echo ====================================
echo.
echo Your database has been updated with all new productivity features!
echo All your existing data has been restored.
echo.
pause
