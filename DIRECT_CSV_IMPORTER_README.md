# Direct CSV Importer for Supabase

This tool bypasses the broken `csv_importer` function and directly imports CSV files into your Supabase database using the SERVICE_ROLE_KEY.

## Why This Was Needed

The Supabase function `csv_importer` was returning a "BOOT_ERROR" indicating it failed to start. This tool provides a direct alternative that:

1. Connects directly to the PostgreSQL database using SERVICE_ROLE_KEY
2. Creates the necessary tables if they don't exist
3. Imports all CSV files with proper error handling
4. Provides detailed reporting on the import process

## Files Included

1. `direct_csv_importer.py` - Main Python script
2. `requirements.txt` - Python dependencies
3. `run_import.bat` - Windows batch script to run everything
4. This README file

## Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

## How to Run

### Option 1: Using the Batch Script (Windows)

Double-click `run_import.bat` or run from command prompt:

```cmd
run_import.bat
```

### Option 2: Manual Installation and Run

1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. Run the importer:
   ```bash
   python direct_csv_importer.py
   ```

## What It Does

1. **Creates Database Tables**: Automatically creates a `leads` table with appropriate columns if it doesn't exist
2. **Imports All CSV Files**: Processes all 6 CSV files in your directory
3. **Handles Errors Gracefully**: Includes retry logic for transient failures
4. **Batch Processing**: Imports data in batches to handle large files efficiently
5. **Detailed Reporting**: Shows row counts, timing, and success/failure status

## Expected CSV Files

The script looks for these files in the current directory:
- `dfw_call_list_batch_automotive_medical_mix_2025-10-18.csv`
- `dfw_from_indeed_targets.csv`
- `dfw_front_desk_targets.csv`
- `dfw_prioritized_targets.csv`
- `forsythe_call_list_batch_03.csv`
- `forsythe_indeed_lead_list_template.csv`

## Security Note

This script uses your Supabase SERVICE_ROLE_KEY which provides full access to your database. Keep this key secure and never commit it to version control.

## Troubleshooting

### If you get connection errors:
1. Verify your SERVICE_ROLE_KEY is correct
2. Ensure your IP address is allowed in Supabase Network Restrictions
3. Check that your Supabase project is active

### If you get import errors:
1. Check that CSV files are in the correct format
2. Ensure files are not locked by another process
3. Verify file permissions

## Customization

You can modify the script to:
1. Change the target table name
2. Adjust batch sizes
3. Modify column mappings
4. Add additional data transformations

Edit `direct_csv_importer.py` to make these changes.