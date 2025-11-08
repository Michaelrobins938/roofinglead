# Fix Supabase Database Connection
# This script automatically updates your environment files with the correct DATABASE_URL

param(
    [string]$Password = "",
    [switch]$UsePooler = $false
)

# Clear the console
Clear-Host

Write-Host "🔧 Fixing Supabase Database Connection" -ForegroundColor Green
Write-Host "===================================" -ForegroundColor Green
Write-Host

# If no password provided, prompt for it
if ([string]::IsNullOrEmpty($Password)) {
    Write-Host "🔐 Please enter your Supabase database password:" -ForegroundColor Yellow
    Write-Host "(You can find this in your Supabase dashboard: Settings → Database)" -ForegroundColor Gray
    Write-Host
    $Password = Read-Host "Password"
}

if ([string]::IsNullOrEmpty($Password)) {
    Write-Host "❌ No password provided. Exiting." -ForegroundColor Red
    exit 1
}

# Define connection parameters
$ProjectRef = "tbvbgxfgadgdctsfjkmm"
$Username = "postgres"
$Database = "postgres"

# Choose connection method
if ($UsePooler) {
    $HostAddress = "aws-0-us-west-1.pooler.supabase.com"
    $Port = "6543"
    $ConnectionString = "postgresql://${Username}.${ProjectRef}:${Password}@${HostAddress}:${Port}/${Database}"
    Write-Host "Using Connection Pooler: ${HostAddress}:${Port}" -ForegroundColor Yellow
} else {
    $HostAddress = "db.${ProjectRef}.supabase.co"
    $Port = "5432"
    $ConnectionString = "postgresql://${Username}:${Password}@${HostAddress}:${Port}/${Database}?sslmode=require"
    Write-Host "Using Direct Connection: ${HostAddress}:${Port}" -ForegroundColor Yellow
}

Write-Host "Project Reference: ${ProjectRef}" -ForegroundColor Cyan
Write-Host "Username: ${Username}" -ForegroundColor Cyan
Write-Host "Database: ${Database}" -ForegroundColor Cyan
Write-Host

# Define environment files to update
$EnvFiles = @(
    ".env",
    ".env.local",
    ".env.production",
    ".env.development"
)

# Update each environment file
foreach ($EnvFile in $EnvFiles) {
    if (Test-Path $EnvFile) {
        Write-Host "📄 Updating ${EnvFile}..." -ForegroundColor Blue
        
        # Read the file content
        $Content = Get-Content $EnvFile -Raw
        
        # Remove existing DATABASE_URL line if it exists
        $Content = $Content -replace '^DATABASE_URL=.*$', ''
        
        # Add the new DATABASE_URL (ensure there's a newline at the end)
        $NewDatabaseUrl = "DATABASE_URL=`"${ConnectionString}`""
        $Content = ($Content.Trim() + "`n" + $NewDatabaseUrl + "`n").Trim()
        
        # Write back to file
        Set-Content $EnvFile $Content -Force
        
        Write-Host "✅ Updated ${EnvFile}" -ForegroundColor Green
    } else {
        Write-Host "⚠️  ${EnvFile} not found, skipping..." -ForegroundColor Yellow
    }
}

Write-Host
Write-Host "✅ DATABASE_URL configuration updated successfully!" -ForegroundColor Green
Write-Host

# Show the updated DATABASE_URL
Write-Host "🔧 New DATABASE_URL:" -ForegroundColor Yellow
Write-Host $ConnectionString -ForegroundColor White
Write-Host

# Instructions for applying changes
Write-Host "📝 To apply the changes:" -ForegroundColor Green
Write-Host "1. Stop your development server (Ctrl+C)" -ForegroundColor Gray
Write-Host "2. Restart with: npm run dev" -ForegroundColor Gray
Write-Host

# Security reminder
Write-Host "🔒 Security reminder:" -ForegroundColor Yellow
Write-Host "Never commit your database password to version control!" -ForegroundColor Gray
Write-Host "Use environment variables or a password manager instead." -ForegroundColor Gray

Write-Host
Write-Host "✅ Fix completed!" -ForegroundColor Green
Write-Host "Press any key to exit..."
$host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")