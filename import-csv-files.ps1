# Import CSV Files to Supabase
# This script imports multiple CSV files using the Supabase CSV importer function

# IMPORTANT: Replace "YOUR_SUPABASE_ANON_KEY_HERE" with your actual Supabase anon key
$supabaseAnonKey = "YOUR_SUPABASE_ANON_KEY_HERE"

# If you don't have your anon key, you can find it in your Supabase project settings
# Or leave it blank to be prompted for it
if ($supabaseAnonKey -eq "YOUR_SUPABASE_ANON_KEY_HERE") {
    $supabaseAnonKey = Read-Host "Enter your Supabase anon key"
}

# Headers for the API request
$headers = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $supabaseAnonKey"
}

# Array of CSV URLs to import
$csvFiles = @(
    @{
        name = "DFW Call List Batch (Automotive/Medical Mix) 2025-10-18"
        url = "https://tbvbgxfgadgdctsfjkmm.supabase.co/storage/v1/object/public/dashboard%20leads/dfw_call_list_batch_automotive_medical_mix_2025-10-18.csv"
    },
    @{
        name = "DFW From Indeed Targets"
        url = "https://tbvbgxfgadgdctsfjkmm.supabase.co/storage/v1/object/public/dashboard%20leads/dfw_from_indeed_targets.csv"
    },
    @{
        name = "DFW Front Desk Targets"
        url = "https://tbvbgxfgadgdctsfjkmm.supabase.co/storage/v1/object/public/dashboard%20leads/dfw_front_desk_targets.csv"
    },
    @{
        name = "DFW Prioritized Targets"
        url = "https://tbvbgxfgadgdctsfjkmm.supabase.co/storage/v1/object/public/dashboard%20leads/dfw_prioritized_targets.csv"
    },
    @{
        name = "Forsythe Call List Batch 03"
        url = "https://tbvbgxfgadgdctsfjkmm.supabase.co/storage/v1/object/public/dashboard%20leads/forsythe_call_list_batch_03.csv"
    },
    @{
        name = "Forsythe Indeed Lead List Template"
        url = "https://tbvbgxfgadgdctsfjkmm.supabase.co/storage/v1/object/public/dashboard%20leads/forsythe_indeed_lead_list_template.csv"
    }
)

Write-Host "Starting CSV Import Process..." -ForegroundColor Green
Write-Host "==============================" -ForegroundColor Green
Write-Host

# Counter for tracking
$successCount = 0
$totalCount = $csvFiles.Count

# Loop through each file and make the POST request
foreach ($file in $csvFiles) {
    Write-Host "Importing: $($file.name)" -ForegroundColor Yellow
    Write-Host "URL: $($file.url)" -ForegroundColor Gray
    Write-Host "----------------------------------------" -ForegroundColor DarkGray
    
    # Create the body payload
    $body = @{
        url = $file.url
    } | ConvertTo-Json
    
    try {
        # Make the POST request
        $response = Invoke-RestMethod -Uri "https://tbvbgxfgadgdctsfjkmm.functions.supabase.co/csv_importer" -Method POST -Headers $headers -Body $body
        
        Write-Host "✓ SUCCESS: Imported $($file.name)" -ForegroundColor Green
        $successCount++
        
        # Optional: Display response details
        # Write-Host "Response: $($response | ConvertTo-Json -Depth 5)" -ForegroundColor Cyan
        
    }
    catch {
        Write-Host "✗ ERROR importing $($file.name)" -ForegroundColor Red
        Write-Host "Error details: $($_.Exception.Message)" -ForegroundColor Red
        
        # If it's a 401 error, provide specific guidance
        if ($_.Exception.Response -and $_.Exception.Response.StatusCode -eq 401) {
            Write-Host "UNAUTHORIZED ACCESS - Please check your Supabase anon key" -ForegroundColor Magenta
            Write-Host "Make sure you've set the `$supabaseAnonKey variable correctly" -ForegroundColor Magenta
        }
    }
    
    Write-Host
    # Optional: Add a small delay between requests
    Start-Sleep -Milliseconds 1000
}

Write-Host "Import Process Complete!" -ForegroundColor Green
Write-Host "=======================" -ForegroundColor Green
Write-Host "Successful imports: $successCount/$totalCount" -ForegroundColor Cyan

if ($successCount -eq $totalCount) {
    Write-Host "🎉 All files imported successfully!" -ForegroundColor Green
}
else {
    Write-Host "⚠️  Some imports failed. Check the error messages above." -ForegroundColor Yellow
}

Write-Host
Write-Host "Press any key to exit..."
$host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")