#!/bin/bash
# Database setup script for Forsythe Dashboard

# Note: Before running this script, make sure you have set the DATABASE_URL
# in your environment to point to your Supabase PostgreSQL instance:
# postgresql://postgres:your_password@db.yourproject.supabase.co:5432/postgres

# Generate Prisma client
npx prisma generate

# Push the schema to the database (for initial setup)
npx prisma db push

# If you want to seed the database with initial data
npm run seed