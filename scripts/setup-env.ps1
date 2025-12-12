# PowerShell script to create .env files
# Usage: .\scripts\setup-env.ps1

Write-Host "Setting up environment files..." -ForegroundColor Cyan

# Backend .env
$backendEnv = @"
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ticket_booking?schema=public
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
PORT=3000
NODE_ENV=development
LOG_LEVEL=info
"@

if (-not (Test-Path ".env")) {
    $backendEnv | Out-File -FilePath ".env" -Encoding utf8
    Write-Host "Created .env file" -ForegroundColor Green
} else {
    Write-Host ".env already exists, skipping" -ForegroundColor Yellow
}

# Frontend .env
$frontendEnv = @"
VITE_API_BASE_URL=http://localhost:3000/api
VITE_ENABLE_LIVE_UPDATES=false
VITE_POLLING_INTERVAL=5000
"@

if (-not (Test-Path "frontend/.env")) {
    $frontendEnv | Out-File -FilePath "frontend/.env" -Encoding utf8
    Write-Host "Created frontend/.env file" -ForegroundColor Green
} else {
    Write-Host "frontend/.env already exists, skipping" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Environment files created!" -ForegroundColor Green
Write-Host "Next: Set up PostgreSQL database" -ForegroundColor Cyan

