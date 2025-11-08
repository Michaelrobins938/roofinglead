@echo off
echo ====================================================
echo Supabase CSV Importer
echo Directly imports CSV files into Supabase database
echo ====================================================

echo.
echo Installing required Python packages...
pip install -r requirements.txt

echo.
echo Running CSV importer...
python direct_csv_importer.py

echo.
echo Import process completed!
echo Press any key to exit...
pause >nul