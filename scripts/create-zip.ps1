# PowerShell script to create a compressed zip of the repository
# Usage: .\scripts\create-zip.ps1

$RepoName = "ticket-booking-system"
$Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$ZipName = "${RepoName}_${Timestamp}.zip"

Write-Host "📦 Creating compressed archive..." -ForegroundColor Cyan
Write-Host ""

# Get current directory
$RootDir = Get-Location

# Create zip file
$ZipPath = Join-Path $RootDir $ZipName

# Files to exclude
$ExcludePatterns = @(
    "node_modules",
    "dist",
    "coverage",
    ".git",
    ".next",
    ".vscode",
    ".idea",
    "*.log",
    ".env",
    ".env.*",
    "*.zip",
    "postgres_data*",
    "redis_data*",
    "logs"
)

Write-Host "Compressing files (excluding node_modules, dist, etc.)..." -ForegroundColor Yellow

# Create temporary directory
$TempDir = New-TemporaryFile | ForEach-Object { Remove-Item $_; New-Item -ItemType Directory -Path $_ }
$RepoDir = Join-Path $TempDir $RepoName
New-Item -ItemType Directory -Path $RepoDir | Out-Null

# Copy files (excluding patterns)
Get-ChildItem -Path $RootDir -Recurse | Where-Object {
    $Exclude = $false
    foreach ($Pattern in $ExcludePatterns) {
        if ($_.FullName -like "*\$Pattern\*" -or $_.Name -like $Pattern) {
            $Exclude = $true
            break
        }
    }
    -not $Exclude
} | Copy-Item -Destination {
    $_.FullName.Replace($RootDir, $RepoDir)
} -Force

# Create zip
Compress-Archive -Path "$TempDir\$RepoName" -DestinationPath $ZipPath -Force

# Cleanup
Remove-Item -Path $TempDir -Recurse -Force

$FileSize = (Get-Item $ZipPath).Length / 1MB

Write-Host ""
Write-Host "✅ Archive created: $ZipName" -ForegroundColor Green
Write-Host "📊 File size: $([math]::Round($FileSize, 2)) MB" -ForegroundColor Green
Write-Host ""

