# Supabase Database Connection Fix

## Current Issue
The application is failing to connect to the Supabase PostgreSQL database with the error:
"Can't reach database server at `db.tbvbgxfgadgdctsfjkmm.supabase.co:5432`"

## Diagnosis
1. Supabase REST API is accessible (returns HTTP 200 OK)
2. Direct database connection is failing
3. This suggests a configuration or network issue with the PostgreSQL connection

## Solutions to Try

### Option 1: Use Connection Pooling URL (Recommended)
Instead of connecting directly to the database, use the connection pooler which is more reliable:

```
DATABASE_URL="postgresql://postgres.tbvbgxfgadgdctsfjkmm:[YOUR_PASSWORD]@aws-0-us-west-1.pooler.supabase.com:6543/postgres"
```

### Option 2: Check Direct Database Connection
Verify the direct database connection works:

```
DATABASE_URL="postgresql://postgres:[YOUR_PASSWORD]@db.tbvbgxfgadgdctsfjkmm.supabase.co:5432/postgres"
```

### Option 3: Use HTTPS Endpoint for Testing
Sometimes the database connection requires SSL/TLS:

```
DATABASE_URL="postgresql://postgres:[YOUR_PASSWORD]@db.tbvbgxfgadgdctsfjkmm.supabase.co:5432/postgres?sslmode=require"
```

## How to Fix

1. **Get Your Database Password**
   - Go to Supabase Dashboard: https://supabase.com/dashboard/project/tbvbgxfgadgdctsfjkmm
   - Click Settings → Database
   - Find your database password

2. **Update Your Environment Files**
   - Edit `.env`, `.env.local`, and `.env.production`
   - Replace the DATABASE_URL with the correct connection string

3. **Test Connection Pooling (Recommended)**
   ```
   DATABASE_URL="postgresql://postgres.tbvbgxfgadgdctsfjkmm:[YOUR_PASSWORD]@aws-0-us-west-1.pooler.supabase.com:6543/postgres"
   ```

4. **Restart Your Development Server**
   ```bash
   npm run dev
   ```

## Troubleshooting

If you're still having issues:

1. **Check Firewall Settings**
   - Ensure port 5432 is open for outgoing connections
   - Corporate firewalls might block PostgreSQL ports

2. **Try Different Network**
   - Test from a different network (mobile hotspot) to rule out network restrictions

3. **Verify Database Status**
   - Check if your Supabase database is paused or suspended
   - Go to Supabase Dashboard → Database → Status

4. **Check Database Credentials**
   - Ensure your password is correct
   - Database username should be "postgres" (default)
   - Project reference should be "tbvbgxfgadgdctsfjkmm"

## Security Note
Never commit your database password to version control. Use environment variables or a password manager.