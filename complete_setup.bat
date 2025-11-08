@echo off
title Supabase CSV Importer Setup

echo ====================================================
echo Supabase CSV Importer - Complete Setup
echo ====================================================
echo.
echo This script will help you import your CSV files into Supabase
echo.

echo Step 1: Creating database table...
echo Please follow the instructions in the Python script window
echo to create the 'leads' table in your Supabase database.
echo.
python setup_database.py

echo.
echo Step 2: Installing required Python packages...
pip install -r requirements.txt

echo.
echo Step 3: Importing CSV files...
echo This will import all your CSV files into the leads table.
echo.
python complete_importer.py

echo.
echo ====================================================
echo Setup Complete!
echo ====================================================
echo Your CSV files have been imported into Supabase.
echo.
echo Press any key to exit...
pause >nul