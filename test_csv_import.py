"""
Simple test script to verify Supabase client works with CSV import
"""

import os
import pandas as pd
from supabase import create_client
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def test_csv_import():
    """
    Test importing a single CSV file
    """
    # Supabase configuration
    SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRidmJneGZnYWRnZGN0c2Zqa21tIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MTE1MDA2MCwiZXhwIjoyMDc2NzI2MDYwfQ.YnCre_Ry-5wysAv6C_PZFGEiFyVBZ1H0J1dIR7cwqQU"
    PROJECT_URL = "https://tbvbgxfgadgdctsfjkmm.supabase.co"
    
    # Initialize Supabase client
    supabase = create_client(PROJECT_URL, SERVICE_ROLE_KEY)
    
    # Test CSV file
    csv_file = "dfw_call_list_batch_automotive_medical_mix_2025-10-18.csv"
    
    if not os.path.exists(csv_file):
        logger.error(f"CSV file not found: {csv_file}")
        return
    
    logger.info(f"Reading CSV file: {csv_file}")
    
    # Read CSV file
    try:
        df = pd.read_csv(csv_file, on_bad_lines='skip')
        logger.info(f"CSV loaded successfully: {len(df)} rows, {len(df.columns)} columns")
        
        # Show first few rows
        logger.info("First few rows:")
        logger.info(df.head())
        
        # Show column names
        logger.info("Column names:")
        logger.info(list(df.columns))
        
        # Try to insert a small sample into the database
        sample_data = df.head(1).to_dict('records')
        if sample_data:
            logger.info("Sample data to insert:")
            logger.info(sample_data[0])
            
            # Clean up column names for Supabase
            cleaned_sample = {}
            for key, value in sample_data[0].items():
                # Clean column name
                clean_key = key.lower().replace(' ', '_').replace('/', '_').replace('-', '_').replace('.', '_')
                clean_key = clean_key.replace('(', '').replace(')', '').replace('__', '_')
                cleaned_sample[clean_key] = value if not pd.isna(value) else None
            
            logger.info("Cleaned sample data:")
            logger.info(cleaned_sample)
            
            # Try to insert (this will fail if table doesn't exist, but that's expected)
            try:
                response = supabase.table("leads").insert(cleaned_sample).execute()
                logger.info("Insert successful!")
                logger.info(response)
            except Exception as e:
                logger.warning(f"Insert failed (table may not exist): {e}")
                logger.info("This is expected if the 'leads' table doesn't exist yet.")
        
    except Exception as e:
        logger.error(f"Error reading CSV file: {e}")
        return

if __name__ == "__main__":
    test_csv_import()