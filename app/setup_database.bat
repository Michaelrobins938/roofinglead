@echo off
REM Database setup script for Forsythe Dashboard

REM Note: Before running this script, make sure you have set the DATABASE_URL
REM in your environment to point to your Supabase PostgreSQL instance:
REM postgresql://postgres:your_password@db.yourproject.supabase.co:5432/postgres

echo Generating Prisma client...
npx prisma generate

echo Pushing schema to database...
npx prisma db push

echo Seeding database with initial data...
npm run seed

echo Setup complete!
pause