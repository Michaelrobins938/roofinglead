"""
Setup script to create the leads table in Supabase
"""

from supabase import create_client
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def create_leads_table():
    """
    Instructions to create the leads table
    """
    SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRidmJneGZnYWRnZGN0c2Zqa21tIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MTE1MDA2MCwiZXhwIjoyMDc2NzI2MDYwfQ.YnCre_Ry-5wysAv6C_PZFGEiFyVBZ1H0J1dIR7cwqQU"
    PROJECT_URL = "https://tbvbgxfgadgdctsfjkmm.supabase.co"
    
    # Show the SQL needed to create the table
    create_table_sql = """
-- Run this SQL in your Supabase dashboard SQL Editor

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

-- Enable Row Level Security (RLS) if needed
-- ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Grant permissions (adjust as needed)
-- GRANT ALL ON TABLE leads TO authenticated;
-- GRANT USAGE ON SEQUENCE leads_id_seq TO authenticated;
"""
    
    logger.info("DATABASE TABLE CREATION INSTRUCTIONS")
    logger.info("=" * 50)
    logger.info("Please follow these steps to create the leads table:")
    logger.info("")
    logger.info("1. Go to your Supabase dashboard")
    logger.info("2. Navigate to SQL Editor")
    logger.info("3. Copy and paste the following SQL:")
    logger.info("")
    logger.info(create_table_sql)
    logger.info("")
    logger.info("4. Click 'RUN' to execute the SQL")
    logger.info("5. After the table is created, you can run the CSV importer")
    
    # Pause to let user read the instructions
    input("Press Enter after you've created the table...")

if __name__ == "__main__":
    create_leads_table()