<#
.SYNOPSIS
    One-time portable setup for the DCN Department Management System on Windows.
    Safe to re-run. Never prints secrets or modifies student records.
#>
[CmdletBinding()]
param (
    [switch]$SkipNpmInstall,
    [switch]$SkipFrontendBuild
)

$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$BackendDir = Join-Path $RepoRoot "backend"
$FrontendDir = Join-Path $RepoRoot "frontend"
$EnvFile = Join-Path $RepoRoot ".env"
$PhotoDir = Join-Path $BackendDir "private_storage\student_photos"
$DistIndex = Join-Path $FrontendDir "dist\index.html"

Write-Host "=== DCN Department Server Setup ===" -ForegroundColor Cyan
Write-Host "Project Root : $RepoRoot"

# 1. Verify Node.js
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmd) {
    throw "Node.js is not installed. Install Node.js LTS (v20+) from https://nodejs.org and re-run this script."
}
$nodeVer = & node -v
Write-Host "[PASS] Node.js detected: $nodeVer" -ForegroundColor Green

# 2. Verify .env exists & required keys are set (NEVER prints values!)
if (-not (Test-Path -LiteralPath $EnvFile -PathType Leaf)) {
    throw "Missing .env file at $EnvFile. Copy your server .env (with exact DCN_PII_ENCRYPTION_KEY!) before running setup."
}
$requiredKeys = @("DB_HOST", "DB_PORT", "DB_NAME", "DB_USER", "DB_PASSWORD", "JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET", "DCN_PII_ENCRYPTION_KEY")
$envMap = @{}
foreach ($line in Get-Content -LiteralPath $EnvFile -Encoding UTF8) {
    $t = $line.Trim()
    if ($t -eq "" -or $t.StartsWith("#")) { continue }
    $idx = $t.IndexOf("=")
    if ($idx -lt 1) { continue }
    $k = $t.Substring(0, $idx).Trim()
    $v = $t.Substring($idx + 1).Trim()
    $envMap[$k] = $v
}
$missing = @()
foreach ($k in $requiredKeys) {
    if (-not $envMap.ContainsKey($k) -or [string]::IsNullOrWhiteSpace($envMap[$k])) {
        $missing += $k
    }
}
if ($missing.Count -gt 0) {
    throw "Missing required .env keys: $($missing -join ', '). Populate them in $EnvFile first."
}
Write-Host "[PASS] All required .env keys are present (values hidden)." -ForegroundColor Green

# 3. Install backend dependencies (requires internet unless node_modules already present)
if (-not $SkipNpmInstall) {
    Write-Host "[INFO] Installing backend dependencies..."
    Push-Location $BackendDir
    try {
        & npm install --omit=dev
        if ($LASTEXITCODE -ne 0) { throw "backend npm install failed (exit $LASTEXITCODE)." }
    } finally {
        Pop-Location
    }
    Write-Host "[PASS] Backend dependencies ready." -ForegroundColor Green
} else {
    Write-Host "[SKIP] Backend npm install skipped."
}

# 4. Build frontend/dist if missing (or use pre-built dist from Transfer Kit!)
if ((-not $SkipFrontendBuild) -and (-not (Test-Path -LiteralPath $DistIndex -PathType Leaf))) {
    Write-Host "[INFO] Building frontend production bundle..."
    Push-Location $FrontendDir
    try {
        & npm install
        if ($LASTEXITCODE -ne 0) { throw "frontend npm install failed (exit $LASTEXITCODE)." }
        & npm run build
        if ($LASTEXITCODE -ne 0) { throw "frontend build failed (exit $LASTEXITCODE)." }
    } finally {
        Pop-Location
    }
}
if (Test-Path -LiteralPath $DistIndex -PathType Leaf) {
    Write-Host "[PASS] Frontend production bundle found at frontend\dist." -ForegroundColor Green
} else {
    Write-Warning "frontend\dist\index.html is missing! Build it before launching."
}

# 5. Check private student photo vault
if (Test-Path -LiteralPath $PhotoDir -PathType Container) {
    $photoCount = (Get-ChildItem -LiteralPath $PhotoDir -File).Count
    Write-Host "[INFO] Private photo files present: $photoCount (expected ~150 for Year 3 batch)." -ForegroundColor Green
} else {
    Write-Warning "Private photo directory missing: $PhotoDir — copy the 150 photos before launch."
}

# 6. Print port + LAN Firewall command (Administrator PowerShell)
$port = 3000
if ($envMap.ContainsKey("APP_PORT") -and $envMap["APP_PORT"] -match '^\d+$') {
    $port = [int]$envMap["APP_PORT"]
}
Write-Host ""
Write-Host "=== Setup Complete ===" -ForegroundColor Cyan
Write-Host "Next steps:"
Write-Host "  1. Start server   : powershell -NoProfile -ExecutionPolicy Bypass -File `"$PSScriptRoot\start_server.ps1`""
Write-Host "  2. Verify health  : powershell -NoProfile -ExecutionPolicy Bypass -File `"$PSScriptRoot\check_server_health.ps1`""
Write-Host "  3. Allow LAN ONLY (run once in Administrator PowerShell):" -ForegroundColor Yellow
Write-Host "     New-NetFirewallRule -DisplayName `"DCN Student Portal (LAN TCP $port)`" -Direction Inbound -Protocol TCP -LocalPort $port -Action Allow -Profile Private -RemoteAddress LocalSubnet"
