"""
Supabase CSV Importer
Directly imports CSV files into Supabase database tables using SERVICE_ROLE_KEY
Bypasses the broken csv_importer function
"""

import os
import pandas as pd
import psycopg2
from sqlalchemy import create_engine, text
import time
from typing import Dict, List, Tuple
import logging

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class SupabaseCSVImporter:
    def __init__(self, service_role_key: str, project_url: str):
        """
        Initialize the importer with Supabase credentials
        """
        self.service_role_key = service_role_key
        self.project_url = project_url
        
        # Connection string for direct PostgreSQL access
        # Extract project ref from URL (first part of domain)
        project_ref = project_url.split('.')[0].split('/')[-1]
        self.db_connection_string = f"postgresql://postgres.{project_ref}:{service_role_key}@aws-0-us-west-1.pooler.supabase.com:6543/postgres"
        
        # Initialize SQLAlchemy engine
        self.engine = create_engine(self.db_connection_string)
        
        logger.info("Supabase CSV Importer initialized")

    def get_db_connection(self):
        """
        Get a direct database connection
        """
        return psycopg2.connect(self.db_connection_string)

    def create_leads_table_if_not_exists(self):
        """
        Create the leads table if it doesn't exist
        """
        create_table_sql = """
        CREATE TABLE IF NOT EXISTS public.leads (
            id SERIAL PRIMARY KEY,
            company VARCHAR(255),
            city VARCHAR(255),
            industry VARCHAR(255),
            website VARCHAR(255),
            phone VARCHAR(50),
            role_posting VARCHAR(255),
            lead_priority INTEGER,
            hook_angle TEXT,
            category VARCHAR(255),
            source_ids TEXT,
            vertical VARCHAR(255),
            why_fit_short TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        -- Create indexes for common query patterns
        CREATE INDEX IF NOT EXISTS idx_leads_company ON public.leads(company);
        CREATE INDEX IF NOT EXISTS idx_leads_city ON public.leads(city);
        CREATE INDEX IF NOT EXISTS idx_leads_industry ON public.leads(industry);
        CREATE INDEX IF NOT EXISTS idx_leads_priority ON public.leads(lead_priority);
        """
        
        try:
            with self.engine.connect() as conn:
                conn.execute(text(create_table_sql))
                conn.commit()
                logger.info("Leads table checked/created successfully")
        except Exception as e:
            logger.error(f"Error creating leads table: {e}")
            raise

    def import_csv_file(self, file_path: str, target_table: str = "public.leads") -> int:
        """
        Import a single CSV file into the specified table
        """
        logger.info(f"Importing {file_path} into {target_table}")
        
        try:
            # Read CSV file
            df = pd.read_csv(file_path, on_bad_lines='skip')
            logger.info(f"CSV loaded with {len(df)} rows and {len(df.columns)} columns")
            
            # Clean column names (lowercase, replace spaces with underscores)
            df.columns = [col.lower().replace(' ', '_').replace('/', '_').replace('-', '_') 
                         for col in df.columns]
            
            # Handle special characters in column names
            df.columns = [col.replace('(', '').replace(')', '').replace('__', '_') 
                         for col in df.columns]
            
            # Add timestamps if not present
            if 'created_at' not in df.columns:
                df['created_at'] = pd.Timestamp.now()
            if 'updated_at' not in df.columns:
                df['updated_at'] = pd.Timestamp.now()
            
            # Import data in batches to handle large files
            batch_size = 1000
            total_inserted = 0
            
            for i in range(0, len(df), batch_size):
                batch_df = df.iloc[i:i+batch_size]
                
                # Insert batch with retry logic
                success = False
                retries = 3
                
                while not success and retries > 0:
                    try:
                        batch_df.to_sql(
                            target_table.split('.')[-1],  # table name without schema
                            self.engine,
                            if_exists='append',
                            index=False,
                            method='multi',
                            schema=target_table.split('.')[0] if '.' in target_table else 'public'
                        )
                        success = True
                        batch_inserted = len(batch_df)
                        total_inserted += batch_inserted
                        logger.info(f"Inserted batch {i//batch_size + 1}: {batch_inserted} rows")
                        
                    except Exception as e:
                        retries -= 1
                        if retries == 0:
                            logger.error(f"Failed to insert batch after 3 retries: {e}")
                            raise
                        else:
                            logger.warning(f"Retry {3-retries}/3 after error: {e}")
                            time.sleep(2 ** (3-retries))  # Exponential backoff
                
            logger.info(f"Successfully imported {file_path}: {total_inserted} rows")
            return total_inserted
            
        except Exception as e:
            logger.error(f"Error importing {file_path}: {e}")
            raise

    def get_table_row_count(self, table_name: str) -> int:
        """
        Get the current row count for a table
        """
        try:
            with self.engine.connect() as conn:
                result = conn.execute(text(f"SELECT COUNT(*) FROM {table_name}"))
                return result.fetchone()[0]
        except Exception as e:
            logger.error(f"Error getting row count for {table_name}: {e}")
            return 0

    def import_all_csv_files(self, csv_files: List[Tuple[str, str]]) -> Dict[str, int]:
        """
        Import all CSV files and return results
        """
        results = {}
        
        # Create table if it doesn't exist
        self.create_leads_table_if_not_exists()
        
        # Get initial row count
        initial_count = self.get_table_row_count("public.leads")
        logger.info(f"Initial row count: {initial_count}")
        
        # Import each file
        for file_path, file_description in csv_files:
            if os.path.exists(file_path):
                try:
                    rows_inserted = self.import_csv_file(file_path, "public.leads")
                    results[file_description] = rows_inserted
                    logger.info(f"✅ Successfully imported {file_description}: {rows_inserted} rows")
                except Exception as e:
                    logger.error(f"❌ Failed to import {file_description}: {e}")
                    results[file_description] = 0
            else:
                logger.warning(f"⚠️ File not found: {file_path}")
                results[file_description] = 0
        
        # Get final row count
        final_count = self.get_table_row_count("public.leads")
        logger.info(f"Final row count: {final_count} (+{final_count - initial_count})")
        
        return results

def main():
    """
    Main function to run the importer
    """
    # Configuration - Replace with your actual values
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
    
    # Check if files exist with full paths
    csv_files_with_paths = []
    base_dir = "."
    
    for filename, description in CSV_FILES:
        full_path = os.path.join(base_dir, filename)
        if os.path.exists(full_path):
            csv_files_with_paths.append((full_path, description))
        else:
            # Try with .csv extension if not already included
            if not filename.endswith('.csv'):
                full_path = os.path.join(base_dir, f"{filename}.csv")
                if os.path.exists(full_path):
                    csv_files_with_paths.append((full_path, description))
                else:
                    logger.warning(f"File not found: {filename}")
            else:
                logger.warning(f"File not found: {filename}")
    
    if not csv_files_with_paths:
        logger.error("No CSV files found!")
        return
    
    logger.info(f"Found {len(csv_files_with_paths)} CSV files to import")
    
    # Initialize importer
    importer = SupabaseCSVImporter(SERVICE_ROLE_KEY, PROJECT_URL)
    
    # Import all files
    logger.info("Starting CSV import process...")
    start_time = time.time()
    
    try:
        results = importer.import_all_csv_files(csv_files_with_paths)
        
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
        logger.info(f"Average speed: {total_rows/elapsed_time:.2f} rows/second")
        logger.info("=" * 50)
        logger.info("✅ Import process completed!")
        
    except Exception as e:
        logger.error(f"Import process failed: {e}")
        raise

if __name__ == "__main__":
    main()