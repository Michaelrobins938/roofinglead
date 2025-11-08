# Fix DATABASE_URL Configuration for Supabase
# This script helps fix the 401 Unauthorized error by setting the correct DATABASE_URL

Write-Host "🔧 Fixing DATABASE_URL Configuration..." -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Check if we're in the right directory
if (-not (Test-Path ".env.production")) {
    Write-Host "❌ Could not find .env.production file" -ForegroundColor Red
    Write-Host "Please run this script from the app directory" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Found .env.production file" -ForegroundColor Green
Write-Host ""

# Extract the Supabase anon key from the .env.production file
$envContent = Get-Content ".env.production" -Raw
$anonKeyMatch = [regex]::Match($envContent, 'NEXT_PUBLIC_SUPABASE_ANON_KEY="([^"]+)"')

if ($anonKeyMatch.Success) {
    $anonKey = $anonKeyMatch.Groups[1].Value
    Write-Host "✅ Found Supabase anon key" -ForegroundColor Green
} else {
    Write-Host "❌ Could not find Supabase anon key in .env.production" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "📋 Current DATABASE_URL:" -ForegroundColor Yellow
$databaseUrlMatch = [regex]::Match($envContent, 'DATABASE_URL="([^"]*)"')
if ($databaseUrlMatch.Success) {
    Write-Host $databaseUrlMatch.Groups[1].Value -ForegroundColor Gray
} else {
    Write-Host "Not set" -ForegroundColor Gray
}

Write-Host ""
Write-Host "🔧 Correct DATABASE_URL format should be:" -ForegroundColor Yellow
Write-Host "postgresql://postgres:[PASSWORD]@db.tbvbgxfgadgdctsfjkmm.supabase.co:5432/postgres" -ForegroundColor Cyan
Write-Host ""

# Use the provided password
$password = "Noxerebus6466"

if ([string]::IsNullOrEmpty($password)) {
    Write-Host "❌ Password cannot be empty" -ForegroundColor Red
    exit 1
}

# Create the new DATABASE_URL
$newDatabaseUrl = "postgresql://postgres:$password@db.tbvbgxfgadgdctsfjkmm.supabase.co:5432/postgres"

Write-Host ""
Write-Host "🔧 Updating .env files with correct DATABASE_URL..." -ForegroundColor Yellow

# Update .env files
$envFiles = @(".env", ".env.local", ".env.production")

foreach ($file in $envFiles) {
    if (Test-Path $file) {
        Write-Host "Updating $file..." -ForegroundColor Gray
        
        # Read the file content
        $content = Get-Content $file -Raw
        
        # Remove existing DATABASE_URL line
        $content = $content -replace '^DATABASE_URL=.*$', ''
        
        # Add the new DATABASE_URL
        $content = ($content.Trim() + "`nDATABASE_URL=`"$newDatabaseUrl`"").Trim()
        
        # Write back to file
        Set-Content $file $content -Force
        
        Write-Host "✅ Updated $file" -ForegroundColor Green
    } else {
        Write-Host "⚠️  $file not found, skipping..." -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "✅ DATABASE_URL configuration updated successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 To apply the changes:" -ForegroundColor Yellow
Write-Host "1. Stop your development server (Ctrl+C)" -ForegroundColor Gray
Write-Host "2. Restart with: npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "🔒 Security reminder:" -ForegroundColor Yellow
Write-Host "Never commit your database password to version control!" -ForegroundColor Gray
Write-Host "Use environment variables or a password manager instead." -ForegroundColor Gray

Write-Host ""
Write-Host "Press any key to exit..."
#$host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")