@echo off
echo ====================================
echo Database Migration with Backup
echo ====================================
echo.
echo Step 1: Backup already completed ✓
echo Backup file: prisma\backup.json
echo.
echo Step 2: Generating Prisma Client...
echo.
cd /d "%~dp0.."
call npx prisma generate
if errorlevel 1 (
    echo.
    echo ❌ Prisma generate failed! Check the error above.
    pause
    exit /b 1
)
echo.
echo ✅ Prisma Client generated!
echo.
echo Step 3: Creating fresh migration...
echo.
call npx prisma migrate dev --name add_productivity_features --skip-seed
if errorlevel 1 (
    echo.
    echo ❌ Migration failed! Check the error above.
    pause
    exit /b 1
)
echo.
echo ✅ Migration complete!
echo.
echo Step 4: Restoring data...
call npx tsx scripts\restore-data.ts
if errorlevel 1 (
    echo.
    echo ❌ Data restoration failed! Check the error above.
    pause
    exit /b 1
)
echo.
echo ====================================
echo ✅ Migration and restoration complete!
echo ====================================
pause
