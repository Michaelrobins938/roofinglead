# Supabase DATABASE_URL Fix

This directory contains tools to fix the 401 Unauthorized error caused by incorrect Supabase DATABASE_URL configuration.

## Problem

You're getting a 401 Unauthorized error because you're using the Supabase API URL instead of the PostgreSQL connection string for database connections.

## Quick Fix

1. **Run the PowerShell Script** (Windows):
   ```powershell
   .\fix-database-url.ps1
   ```

2. **Enter your database password** when prompted
3. **Restart your development server**:
   ```bash
   npm run dev
   ```

## Manual Fix

1. **Get your database password** from Supabase dashboard:
   - Go to: https://supabase.com/dashboard/project/tbvbgxfgadgdctsfjkmm
   - Click Settings → Database
   - Copy your database password

2. **Update your environment files**:
   Replace the DATABASE_URL in `.env`, `.env.local`, and `.env.production` with:
   ```
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@db.tbvbgxfgadgdctsfjkmm.supabase.co:5432/postgres"
   ```

3. **Restart your development server**:
   ```bash
   npm run dev
   ```

## Files Included

- `fix-database-url.ps1` - Interactive PowerShell script to fix DATABASE_URL
- `fix-database-url.js` - Node.js diagnostic script
- `auto-fix-database-url.js` - Node.js automatic fix script
- `FIX_DATABASE_URL.md` - Detailed documentation
- `FIX_SUMMARY.md` - Summary of changes and usage

## Security Warning

⚠️ **Never commit database passwords to version control**

Use environment variables or a password manager for sensitive information.

## Need Help?

If you're still having issues:
1. Check the detailed documentation in `FIX_DATABASE_URL.md`
2. Verify your database password is correct
3. Ensure your Supabase project is active
4. Contact support if the problem persists