# Launches CampusQuest 2.0 in Isolated Local Demo Mode (campusquest_demo DB)
Write-Host "Starting CampusQuest Isolated Demo Backend (port 5000 -> campusquest_demo)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PSScriptRoot\backend'; npm run demo"
Start-Sleep -Seconds 2
Write-Host "Starting CampusQuest Frontend (port 3000)..." -ForegroundColor Green
Set-Location "$PSScriptRoot\frontend"
npm run dev
