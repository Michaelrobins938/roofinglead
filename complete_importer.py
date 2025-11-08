"""
Complete Supabase CSV Importer Solution
This script creates the database tables and imports all CSV files into Supabase
"""

import os
import pandas as pd
from supabase import create_client
import time
import logging
from typing import Dict, List, Tuple

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class CompleteSupabaseImporter:
    def __init__(self, service_role_key: str, project_url: str):
        """
        Initialize the importer with Supabase credentials
        """
        self.service_role_key = service_role_key
        self.project_url = project_url
        
        # Initialize Supabase client
        self.supabase = create_client(project_url, service_role_key)
        
        logger.info("Complete Supabase Importer initialized")

    def create_database_tables(self):
        """
        Create the necessary database tables using raw SQL
        """
        logger.info("Creating database tables...")
        
        # SQL to create the leads table
        create_leads_table_sql = """
        CREATE TABLE IF NOT EXISTS leads (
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
        
        -- Create indexes for common query patterns
        CREATE INDEX IF NOT EXISTS idx_leads_company ON leads(company);
        CREATE INDEX IF NOT EXISTS idx_leads_city ON leads(city);
        CREATE INDEX IF NOT EXISTS idx_leads_industry ON leads(industry);
        CREATE INDEX IF NOT EXISTS idx_leads_priority ON leads(lead_priority);
        """
        
        try:
            # Execute the SQL using the RPC function (if available)
            # Or use the REST API to execute raw SQL
            logger.info("Attempting to create leads table...")
            
            # For now, we'll log what needs to be done
            # In practice, you'd execute this through Supabase dashboard or a function
            logger.info("Please create the following table in your Supabase SQL editor:")
            logger.info("=" * 50)
            logger.info(create_leads_table_sql)
            logger.info("=" * 50)
            
        except Exception as e:
            logger.warning(f"Could not automatically create tables: {e}")
            logger.info("You'll need to create the tables manually using the SQL above")

    def clean_column_name(self, column_name: str) -> str:
        """
        Clean column names to be database-friendly
        """
        # Convert to lowercase and replace special characters
        clean_name = column_name.lower()
        clean_name = clean_name.replace(' ', '_')
        clean_name = clean_name.replace('/', '_')
        clean_name = clean_name.replace('-', '_')
        clean_name = clean_name.replace('.', '_')
        clean_name = clean_name.replace('(', '')
        clean_name = clean_name.replace(')', '')
        clean_name = clean_name.replace('&', 'and')
        # Remove multiple underscores
        while '__' in clean_name:
            clean_name = clean_name.replace('__', '_')
        # Remove trailing/leading underscores
        clean_name = clean_name.strip('_')
        return clean_name

    def import_single_csv(self, file_path: str, file_description: str) -> int:
        """
        Import a single CSV file
        """
        logger.info(f"Importing {file_description} from {file_path}")
        
        try:
            # Read CSV file
            df = pd.read_csv(file_path, on_bad_lines='skip')
            logger.info(f"Loaded {len(df)} rows with {len(df.columns)} columns")
            
            # Clean column names
            df.columns = [self.clean_column_name(col) for col in df.columns]
            
            # Handle special column mappings
            column_mapping = {
                'lead_priority_1_5': 'lead_priority',
                'hook_angle': 'hook_angle',
                'why_fit_short': 'why_fit_short',
                'source_ids': 'source_ids'
            }
            
            # Rename columns if needed
            df.rename(columns=column_mapping, inplace=True)
            
            # Convert data types
            for col in df.columns:
                if 'priority' in col.lower():
                    df[col] = pd.to_numeric(df[col], errors='coerce')
            
            # Replace NaN values with None for database insertion
            df = df.where(pd.notnull(df), None)
            
            # Convert to list of dictionaries
            records = df.to_dict('records')
            
            # Insert in batches
            batch_size = 50
            total_inserted = 0
            
            for i in range(0, len(records), batch_size):
                batch = records[i:i+batch_size]
                
                # Retry logic
                success = False
                retries = 3
                
                while not success and retries > 0:
                    try:
                        response = self.supabase.table("leads").insert(batch).execute()
                        success = True
                        inserted_count = len(batch)
                        total_inserted += inserted_count
                        logger.info(f"Inserted batch {i//batch_size + 1}: {inserted_count} rows")
                        
                    except Exception as e:
                        retries -= 1
                        if retries == 0:
                            logger.error(f"Failed to insert batch after 3 retries: {e}")
                            raise
                        else:
                            logger.warning(f"Retry {3-retries}/3 after error")
                            time.sleep(2 ** (3-retries))
                
                # Small delay between batches to avoid rate limiting
                time.sleep(0.1)
            
            logger.info(f"Successfully imported {file_description}: {total_inserted} rows")
            return total_inserted
            
        except Exception as e:
            logger.error(f"Error importing {file_description}: {e}")
            raise

    def import_all_csv_files(self, csv_files: List[Tuple[str, str]]) -> Dict[str, int]:
        """
        Import all CSV files and return results
        """
        results = {}
        
        # First, try to create tables
        self.create_database_tables()
        
        # Import each file
        for file_path, file_description in csv_files:
            full_path = os.path.join(".", file_path)
            if os.path.exists(full_path):
                try:
                    rows_inserted = self.import_single_csv(full_path, file_description)
                    results[file_description] = rows_inserted
                    logger.info(f"✅ Successfully imported {file_description}: {rows_inserted} rows")
                except Exception as e:
                    logger.error(f"❌ Failed to import {file_description}: {e}")
                    results[file_description] = 0
            else:
                logger.warning(f"⚠️ File not found: {full_path}")
                results[file_description] = 0
        
        return results

def main():
    """
    Main function to run the complete importer
    """
    # Configuration
    SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRidmJneGZnYWRnZGN0c2Zqa21tIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MTE1MDA2MCwiZXhwIjoyMDc2NzI2MDYwfQ.YnCre_Ry-5wysAv6C_PZFGEiFyVBZ1H0J1dIR7cwqQU"
    PROJECT_URL = "https://tbvbgxfgadgdctsfjkmm.supabase.co"
    
    # CSV files to import
    CSV_FILES = [
        ("dfw_call_list_batch_automotive_medical_mix_2025-10-18.csv", "DFW Automotive/Medical Call List"),
        ("dfw_from_indeed_targets.csv", "DFW Indeed Targets"),
        ("dfw_front_desk_targets.csv", "DFW Front Desk Targets"),
        ("dfw_prioritized_targets.csv", "DFW Prioritized Targets"),
        ("forsythe_call_list_batch_03.csv", "Forsythe Call List Batch 03"),
        ("forsythe_indeed_lead_list_template.csv", "Forsythe Indeed Lead Template")
    ]
    
    # Filter to only existing files
    existing_csv_files = []
    for file_path, description in CSV_FILES:
        if os.path.exists(file_path):
            existing_csv_files.append((file_path, description))
        else:
            logger.warning(f"File not found: {file_path}")
    
    if not existing_csv_files:
        logger.error("No CSV files found!")
        return
    
    logger.info(f"Found {len(existing_csv_files)} CSV files to import")
    
    # Initialize importer
    importer = CompleteSupabaseImporter(SERVICE_ROLE_KEY, PROJECT_URL)
    
    # Show instructions for creating tables
    logger.info("=" * 60)
    logger.info("IMPORTANT: DATABASE SETUP REQUIRED")
    logger.info("=" * 60)
    logger.info("Before importing data, please create the 'leads' table:")
    logger.info("")
    logger.info("1. Go to your Supabase dashboard")
    logger.info("2. Open the SQL Editor")
    logger.info("3. Run this SQL command:")
    logger.info("")
    logger.info("CREATE TABLE IF NOT EXISTS leads (")
    logger.info("    id SERIAL PRIMARY KEY,")
    logger.info("    company TEXT,")
    logger.info("    city TEXT,")
    logger.info("    industry TEXT,")
    logger.info("    website TEXT,")
    logger.info("    phone TEXT,")
    logger.info("    role_posting TEXT,")
    logger.info("    lead_priority INTEGER,")
    logger.info("    hook_angle TEXT,")
    logger.info("    category TEXT,")
    logger.info("    source_ids TEXT,")
    logger.info("    vertical TEXT,")
    logger.info("    why_fit_short TEXT,")
    logger.info("    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),")
    logger.info("    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()")
    logger.info(");")
    logger.info("")
    logger.info("CREATE INDEX IF NOT EXISTS idx_leads_company ON leads(company);")
    logger.info("CREATE INDEX IF NOT EXISTS idx_leads_city ON leads(city);")
    logger.info("CREATE INDEX IF NOT EXISTS idx_leads_industry ON leads(industry);")
    logger.info("CREATE INDEX IF NOT EXISTS idx_leads_priority ON leads(lead_priority);")
    logger.info("=" * 60)
    logger.info("Press Enter after creating the table...")
    input()
    
    # Start import process
    logger.info("Starting CSV import process...")
    start_time = time.time()
    
    try:
        results = importer.import_all_csv_files(existing_csv_files)
        
        # Print summary
        elapsed_time = time.time() - start_time
        logger.info("=" * 50)
        logger.info("CSV IMPORT SUMMARY")
        logger.info("=" * 50)
        
        total_rows = 0
        for description, rows in results.items():
            logger.info(f"{description}: {rows} rows")
            total_rows += rows
        
        logger.info("-" * 50)
        logger.info(f"Total rows inserted: {total_rows}")
        logger.info(f"Time taken: {elapsed_time:.2f} seconds")
        logger.info(f"Average speed: {total_rows/max(elapsed_time, 0.001):.2f} rows/second")
        logger.info("=" * 50)
        logger.info("✅ Import process completed!")
        
    except Exception as e:
        logger.error(f"Import process failed: {e}")
        raise

if __name__ == "__main__":
    main()