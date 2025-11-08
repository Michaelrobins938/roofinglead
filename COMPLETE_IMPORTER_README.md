# Complete Supabase CSV Importer Solution

This document explains how to import your CSV files into Supabase without relying on the broken function.

## What's Included

1. **`setup_database.py`** - Script to help you create the leads table
2. **`complete_importer.py`** - Main script that imports all CSV files
3. **`requirements.txt`** - Python package dependencies
4. **`complete_setup.bat`** - Windows batch script to run everything
5. **Other supporting files**

## Step-by-Step Instructions

### Step 1: Create the Database Table

1. Run `setup_database.py`:
   ```
   python setup_database.py
   ```

2. Follow the instructions to create the `leads` table in your Supabase dashboard

### Step 2: Install Dependencies

Install the required Python packages:
```
pip install -r requirements.txt
```

### Step 3: Run the Importer

Run the complete importer:
```
python complete_importer.py
```

## What the Importer Does

1. **Creates Proper Column Mapping**: Converts CSV headers to database-friendly column names
2. **Handles Data Types**: Properly converts priority numbers and handles empty values
3. **Batch Processing**: Imports data in batches to handle large files efficiently
4. **Error Handling**: Includes retry logic for transient failures
5. **Detailed Reporting**: Shows progress and final statistics

## CSV Files Handled

The importer processes these files:
- `dfw_call_list_batch_automotive_medical_mix_2025-10-18.csv`
- `dfw_from_indeed_targets.csv`
- `dfw_front_desk_targets.csv`
- `dfw_prioritized_targets.csv`
- `forsythe_call_list_batch_03.csv`
- `forsythe_indeed_lead_list_template.csv`

## Database Schema

The importer expects this table structure:

```sql
CREATE TABLE leads (
    id SERIAL PRIMARY KEY,
    company TEXT,
    city TEXT,
    industry TEXT,
    website TEXT,
    phone TEXT,
    role_posting TEXT,
    lead_priority INTEGER,
    hook_angle TEXT,
    category TEXT,
    source_ids TEXT,
    vertical TEXT,
    why_fit_short TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Security Notes

- The script uses your SERVICE_ROLE_KEY which provides full database access
- Keep this key secure and never commit it to version control
- After import, consider rotating your keys if they were exposed

## Troubleshooting

### Common Issues

1. **Table Already Exists**: The script will skip creation if the table already exists
2. **Permission Denied**: Make sure your SERVICE_ROLE_KEY has proper permissions
3. **Network Issues**: Check your internet connection and firewall settings
4. **Rate Limiting**: The script includes delays to avoid hitting rate limits

### Error Messages

- **"Could not find the table"**: You need to create the leads table first
- **"Permission denied"**: Check your Supabase key permissions
- **"Connection failed"**: Verify your network connection and Supabase project URL

## Customization

You can modify the importer to:
1. Change the target table name
2. Adjust batch sizes
3. Modify column mappings
4. Add additional data transformations

Edit `complete_importer.py` to make these changes.

## Alternative Approaches

If you continue to have issues:

1. **Manual Import**: Use the Supabase dashboard to manually upload CSV files
2. **Direct Database Access**: Use a PostgreSQL client with your database credentials
3. **Supabase CLI**: Use the Supabase CLI tools for data import

## Support

If you need help with the import process:
1. Check the logs for detailed error messages
2. Verify your Supabase credentials are correct
3. Ensure your database is accessible
4. Contact Supabase support if you suspect platform issues