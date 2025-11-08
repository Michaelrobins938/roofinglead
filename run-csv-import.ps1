# Import CSV Files to Supabase
# Using the anon key you provided

# Your Supabase anon key
$supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRidmJneGZnYWRnZGN0c2Zqa21tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjExNTAwNjAsImV4cCI6MjA3NjcyNjA2MH0.SaB-yVu_mOgijxGcphLOsGRQ6gVol6c50smjENM5APM"

# Headers for the API request
$headers = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $supabaseAnonKey"
}

# Import each CSV file
Write-Host "Starting CSV imports..." -ForegroundColor Green

try {
    # 1. DFW Call List Batch (Automotive/Medical Mix) 2025-10-18
    $body1 = '{"url":"https://tbvbgxfgadgdctsfjkmm.supabase.co/storage/v1/object/public/dashboard%20leads/dfw_call_list_batch_automotive_medical_mix_2025-10-18.csv"}'
    Invoke-RestMethod -Uri "https://tbvbgxfgadgdctsfjkmm.functions.supabase.co/csv_importer" -Method POST -Headers $headers -Body $body1
    Write-Host "✓ Imported DFW Call List Batch" -ForegroundColor Green

    # 2. DFW From Indeed Targets
    $body2 = '{"url":"https://tbvbgxfgadgdctsfjkmm.supabase.co/storage/v1/object/public/dashboard%20leads/dfw_from_indeed_targets.csv"}'
    Invoke-RestMethod -Uri "https://tbvbgxfgadgdctsfjkmm.functions.supabase.co/csv_importer" -Method POST -Headers $headers -Body $body2
    Write-Host "✓ Imported DFW From Indeed Targets" -ForegroundColor Green

    # 3. DFW Front Desk Targets
    $body3 = '{"url":"https://tbvbgxfgadgdctsfjkmm.supabase.co/storage/v1/object/public/dashboard%20leads/dfw_front_desk_targets.csv"}'
    Invoke-RestMethod -Uri "https://tbvbgxfgadgdctsfjkmm.functions.supabase.co/csv_importer" -Method POST -Headers $headers -Body $body3
    Write-Host "✓ Imported DFW Front Desk Targets" -ForegroundColor Green

    # 4. DFW Prioritized Targets
    $body4 = '{"url":"https://tbvbgxfgadgdctsfjkmm.supabase.co/storage/v1/object/public/dashboard%20leads/dfw_prioritized_targets.csv"}'
    Invoke-RestMethod -Uri "https://tbvbgxfgadgdctsfjkmm.functions.supabase.co/csv_importer" -Method POST -Headers $headers -Body $body4
    Write-Host "✓ Imported DFW Prioritized Targets" -ForegroundColor Green

    # 5. Forsythe Call List Batch 03
    $body5 = '{"url":"https://tbvbgxfgadgdctsfjkmm.supabase.co/storage/v1/object/public/dashboard%20leads/forsythe_call_list_batch_03.csv"}'
    Invoke-RestMethod -Uri "https://tbvbgxfgadgdctsfjkmm.functions.supabase.co/csv_importer" -Method POST -Headers $headers -Body $body5
    Write-Host "✓ Imported Forsythe Call List Batch 03" -ForegroundColor Green

    # 6. Forsythe Indeed Lead List Template
    $body6 = '{"url":"https://tbvbgxfgadgdctsfjkmm.supabase.co/storage/v1/object/public/dashboard%20leads/forsythe_indeed_lead_list_template.csv"}'
    Invoke-RestMethod -Uri "https://tbvbgxfgadgdctsfjkmm.functions.supabase.co/csv_importer" -Method POST -Headers $headers -Body $body6
    Write-Host "✓ Imported Forsythe Indeed Lead List Template" -ForegroundColor Green

    Write-Host "🎉 All CSV files imported successfully!" -ForegroundColor Green
}
catch {
    Write-Host "❌ Error during import: $($_.Exception.Message)" -ForegroundColor Red
}