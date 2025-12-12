# PowerShell script to test local setup
Write-Host "Testing Local Setup" -ForegroundColor Cyan
Write-Host "===================" -ForegroundColor Cyan
Write-Host ""

# Check Node.js
Write-Host "1. Checking Node.js..." -ForegroundColor Yellow
$nodeVersion = node --version
if ($nodeVersion) {
    Write-Host "   OK Node.js: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "   ERROR: Node.js not found" -ForegroundColor Red
    exit 1
}

# Check npm
Write-Host "2. Checking npm..." -ForegroundColor Yellow
$npmVersion = npm --version
if ($npmVersion) {
    Write-Host "   OK npm: $npmVersion" -ForegroundColor Green
} else {
    Write-Host "   ERROR: npm not found" -ForegroundColor Red
    exit 1
}

# Check dependencies
Write-Host "3. Checking dependencies..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Write-Host "   OK Backend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "   ERROR: Backend dependencies missing. Run: npm install" -ForegroundColor Red
}

if (Test-Path "frontend/node_modules") {
    Write-Host "   OK Frontend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "   ERROR: Frontend dependencies missing" -ForegroundColor Red
}

# Check Prisma
Write-Host "4. Checking Prisma..." -ForegroundColor Yellow
if (Test-Path "node_modules/@prisma/client") {
    Write-Host "   OK Prisma Client generated" -ForegroundColor Green
} else {
    Write-Host "   WARNING: Prisma Client not generated" -ForegroundColor Yellow
}

# Check .env file
Write-Host "5. Checking environment files..." -ForegroundColor Yellow
if (Test-Path ".env") {
    Write-Host "   OK .env file exists" -ForegroundColor Green
} else {
    Write-Host "   WARNING: .env file missing" -ForegroundColor Yellow
}

if (Test-Path "frontend/.env") {
    Write-Host "   OK frontend/.env file exists" -ForegroundColor Green
} else {
    Write-Host "   WARNING: frontend/.env file missing" -ForegroundColor Yellow
}

# Check PostgreSQL
Write-Host "6. Checking PostgreSQL..." -ForegroundColor Yellow
$pgCmd = Get-Command psql -ErrorAction SilentlyContinue
if ($pgCmd) {
    Write-Host "   OK PostgreSQL client found" -ForegroundColor Green
} else {
    Write-Host "   WARNING: PostgreSQL client not found" -ForegroundColor Yellow
}

# Check Redis
Write-Host "7. Checking Redis..." -ForegroundColor Yellow
$redisCmd = Get-Command redis-cli -ErrorAction SilentlyContinue
if ($redisCmd) {
    Write-Host "   OK Redis client found" -ForegroundColor Green
} else {
    Write-Host "   WARNING: Redis client not found (optional)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "1. Create .env files" -ForegroundColor White
Write-Host "2. Set up PostgreSQL database" -ForegroundColor White
Write-Host "3. Run migrations: npm run prisma:migrate" -ForegroundColor White
Write-Host "4. Seed database: npm run seed" -ForegroundColor White
Write-Host "5. Start backend: npm run dev" -ForegroundColor White
Write-Host "6. Start frontend: cd frontend; npm run dev" -ForegroundColor White
Write-Host ""
