# Supabase DATABASE_URL Configuration Fix

## Problem
You're getting a 401 Unauthorized error when trying to access Supabase functions because you're using the wrong URL format for database connections.

## Root Cause
The error occurs because you're using:
```
https://tbvbgxfgadgdctsfjkmm.supabase.co/functions/v1/csv_importer
```

Instead of the correct PostgreSQL connection string format:
```
postgresql://postgres:[PASSWORD]@db.tbvbgxfgadgdctsfjkmm.supabase.co:5432/postgres
```

## Solution

### 1. Get Your Database Password
1. Go to: https://supabase.com/dashboard/project/tbvbgxfgadgdctsfjkmm
2. Click **Settings** → **Database**
3. Find your **Database password**

### 2. Update Your Environment Files
Replace the current `DATABASE_URL` in your `.env` files with:

```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@db.tbvbgxfgadgdctsfjkmm.supabase.co:5432/postgres"
```

Or for connection pooling (recommended for production):
```
DATABASE_URL="postgresql://postgres.tbvbgxfgadgdctsfjkmm:YOUR_PASSWORD@aws-0-us-west-1.pooler.supabase.com:6543/postgres"
```

### 3. Environment Files to Update
- `.env`
- `.env.local`
- `.env.production`

### 4. Restart Your Development Server
```bash
npm run dev
```

## PowerShell Automation
You can use the provided `fix-database-url.ps1` script to automatically update your environment files:

1. Open PowerShell as Administrator
2. Navigate to your project directory
3. Run: `.\fix-database-url.ps1`
4. Enter your database password when prompted

## Security Best Practices
- 🔒 Never commit database passwords to version control
- 🛡️ Use environment variables for sensitive information
- 🔑 Store passwords in a password manager
- 🔄 Rotate passwords regularly

## Verification
After updating your DATABASE_URL:
1. Restart your development server
2. Check that the 401 error is resolved
3. Verify database connections work properly

## Troubleshooting
If you still get errors:
1. Double-check your database password
2. Verify the Supabase project URL is correct
3. Ensure your Supabase project is active
4. Check network/firewall settings
5. Verify your IP is allowed in Supabase Network Restrictions

## Additional Resources
- Supabase Dashboard: https://supabase.com/dashboard/project/tbvbgxfgadgdctsfjkmm
- Supabase Documentation: https://supabase.com/docs
- Connection String Format: https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-CONNSTRING