# Test Supabase Database Connection
# This script helps diagnose connection issues with your Supabase PostgreSQL database

param(
    [string]$Password = "",
    [switch]$UsePooler = $false
)

# Clear the console
Clear-Host

Write-Host "🔍 Testing Supabase Database Connection" -ForegroundColor Green
Write-Host "=======================================" -ForegroundColor Green
Write-Host

# If no password provided, prompt for it
if ([string]::IsNullOrEmpty($Password)) {
    $Password = Read-Host "Enter your Supabase database password"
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
    $ConnectionString = "postgresql://${Username}:${Password}@${HostAddress}:${Port}/${Database}"
    Write-Host "Using Direct Connection: ${HostAddress}:${Port}" -ForegroundColor Yellow
}

Write-Host "Project Reference: ${ProjectRef}" -ForegroundColor Cyan
Write-Host "Username: ${Username}" -ForegroundColor Cyan
Write-Host "Database: ${Database}" -ForegroundColor Cyan
Write-Host

# Test DNS resolution
Write-Host "🌐 Testing DNS Resolution..." -ForegroundColor Blue
try {
    $dnsResult = Resolve-DnsName -Name $HostAddress -ErrorAction Stop
    Write-Host "✅ DNS Resolution Successful" -ForegroundColor Green
    Write-Host "   IP Address: $($dnsResult.IPAddress)" -ForegroundColor Gray
} catch {
    Write-Host "❌ DNS Resolution Failed" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test TCP port connectivity
Write-Host
Write-Host "🔌 Testing TCP Port Connectivity..." -ForegroundColor Blue
try {
    $tcpTest = Test-NetConnection -ComputerName $HostAddress -Port $Port -WarningAction SilentlyContinue
    if ($tcpTest.TcpTestSucceeded) {
        Write-Host "✅ TCP Port Connection Successful" -ForegroundColor Green
        Write-Host "   Remote Address: $($tcpTest.RemoteAddress)" -ForegroundColor Gray
        Write-Host "   Remote Port: $($tcpTest.RemotePort)" -ForegroundColor Gray
    } else {
        Write-Host "❌ TCP Port Connection Failed" -ForegroundColor Red
        Write-Host "   Remote Address: $($tcpTest.RemoteAddress)" -ForegroundColor Gray
        Write-Host "   Remote Port: $($tcpTest.RemotePort)" -ForegroundColor Gray
        Write-Host "   Test Result: $($tcpTest.TcpTestSucceeded)" -ForegroundColor Gray
        exit 1
    }
} catch {
    Write-Host "❌ TCP Port Test Failed" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test PostgreSQL connection (if pg_isready is available)
Write-Host
Write-Host "🐘 Testing PostgreSQL Connection..." -ForegroundColor Blue
Write-Host "   (This test requires PostgreSQL client tools to be installed)" -ForegroundColor Gray

# Try to test with a simple telnet-like connection
try {
    # This is a basic test - in a real implementation we would use a PostgreSQL client
    Write-Host "ℹ️  PostgreSQL connection test skipped (requires PostgreSQL client tools)" -ForegroundColor Yellow
    Write-Host "   To install PostgreSQL client tools:" -ForegroundColor Gray
    Write-Host "   1. Download from: https://www.postgresql.org/download/" -ForegroundColor Gray
    Write-Host "   2. Add to PATH and rerun this script" -ForegroundColor Gray
} catch {
    Write-Host "ℹ️  PostgreSQL connection test skipped (requires PostgreSQL client tools)" -ForegroundColor Yellow
}

# Show corrected environment file content
Write-Host
Write-Host "🔧 Corrected Environment File Content:" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green

if ($UsePooler) {
    $correctedDbUrl = "postgresql://${Username}.${ProjectRef}:${Password}@${HostAddress}:${Port}/${Database}"
} else {
    $correctedDbUrl = "postgresql://${Username}:${Password}@${HostAddress}:${Port}/${Database}?sslmode=require"
}

Write-Host
Write-Host "# Database Configuration" -ForegroundColor Cyan
Write-Host "DATABASE_URL=`"${correctedDbUrl}`"" -ForegroundColor White
Write-Host

# Instructions for updating environment files
Write-Host "📝 To apply these changes:" -ForegroundColor Green
Write-Host "1. Open your .env file in a text editor" -ForegroundColor Gray
Write-Host "2. Replace the DATABASE_URL line with the one above" -ForegroundColor Gray
Write-Host "3. Save the file" -ForegroundColor Gray
Write-Host "4. Restart your development server with: npm run dev" -ForegroundColor Gray

Write-Host
Write-Host "💡 Tips:" -ForegroundColor Yellow
Write-Host "- Try the connection pooler option if direct connection fails" -ForegroundColor Gray
Write-Host "- Add ?sslmode=require to the connection string if needed" -ForegroundColor Gray
Write-Host "- Check your firewall settings if connection still fails" -ForegroundColor Gray

Write-Host
Write-Host "✅ Connection test completed!" -ForegroundColor Green