<#
.SYNOPSIS
    Assembles a clean, portable Windows USB Transfer Kit OUTSIDE the Git repo
    for launching the DCN Department Management System on the department server.

    By default includes:
      • Clean application source (backend/, frontend/dist/, database/, scripts/, docs)
      • Private student photo vault (backend/private_storage/student_photos/)
      • Latest verified MySQL backup ZIP + .sha256 sidecar (from BackupDir)
      • A ready-to-fill .env.server.template (or optional -IncludeLocalEnv)
      • DEPARTMENT_SERVER_LAUNCH_GUIDE.md

    SECURITY: Keep the generated Transfer Kit folder & USB drive physically secure.
    NEVER commit it to Git or upload it to public cloud drives.
#>
[CmdletBinding()]
param (
    [string]$OutputDir = "",
    [string]$BackupDir = "",
    [switch]$IncludeLocalEnv,
    [switch]$IncludeStagingArchive
)

$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$driveRoot = [System.IO.Path]::GetPathRoot($RepoRoot)
if ([string]::IsNullOrWhiteSpace($OutputDir)) {
    $OutputDir = Join-Path $driveRoot "DCN_SERVER_TRANSFER_KIT"
}
if ([string]::IsNullOrWhiteSpace($BackupDir)) {
    $BackupDir = Join-Path $driveRoot "DB_Backups\studentmodule_db"
}

$resolvedOut = [System.IO.Path]::GetFullPath($OutputDir)
if ($resolvedOut.StartsWith($RepoRoot.TrimEnd('\') + '\', [System.StringComparison]::OrdinalIgnoreCase)) {
    throw "Refusing to create Transfer Kit inside the Git repository ($resolvedOut)."
}

Write-Host "=== Assembling DCN Portable Server Transfer Kit ===" -ForegroundColor Cyan
Write-Host "Source Repo : $RepoRoot"
Write-Host "Output Kit  : $resolvedOut"

$AppOut = Join-Path $resolvedOut "DCN_Portal"
New-Item -ItemType Directory -Path $AppOut -Force | Out-Null

# 1. Copy backend (excluding node_modules, logs, private_storage — photos copied explicitly below)
& robocopy (Join-Path $RepoRoot "backend") (Join-Path $AppOut "backend") /E /XD node_modules logs private_storage /NFL /NDL /NJH /NJS /NC /NS | Out-Null

# 2. Copy pre-built frontend/dist ONLY (no need to rebuild on server!)
$distSrc = Join-Path $RepoRoot "frontend\dist"
if (-not (Test-Path (Join-Path $distSrc "index.html"))) {
    throw "frontend\dist\index.html is missing. Run 'npm --prefix frontend run build' first."
}
& robocopy $distSrc (Join-Path $AppOut "frontend\dist") /E /NFL /NDL /NJH /NJS /NC /NS | Out-Null

# 3. Copy database migrations, scripts & docs
& robocopy (Join-Path $RepoRoot "database") (Join-Path $AppOut "database") /E /XD backups /NFL /NDL /NJH /NJS /NC /NS | Out-Null
& robocopy (Join-Path $RepoRoot "scripts") (Join-Path $AppOut "scripts") /E /NFL /NDL /NJH /NJS /NC /NS | Out-Null

foreach ($doc in @(".env.example", "DEPARTMENT_SERVER_LAUNCH_GUIDE.md", "DCN_SYSTEM_DOCUMENTATION.md", "ROLE_PERMISSION_MATRIX.md", "API_DOCUMENTATION.md")) {
    $src = Join-Path $RepoRoot $doc
    if (Test-Path -LiteralPath $src) {
        Copy-Item -LiteralPath $src -Destination (Join-Path $AppOut $doc) -Force
    }
}

# 4. Copy private student photos (strictly inside backend/private_storage/student_photos)
$photoSrc = Join-Path $RepoRoot "backend\private_storage\student_photos"
$photoDst = Join-Path $AppOut "backend\private_storage\student_photos"
if (Test-Path -LiteralPath $photoSrc) {
    & robocopy $photoSrc $photoDst /E /NFL /NDL /NJH /NJS /NC /NS | Out-Null
    $pc = (Get-ChildItem -LiteralPath $photoDst -File).Count
    Write-Host "[PASS] Copied $pc private student photo file(s)." -ForegroundColor Green
} else {
    Write-Warning "Private photo directory not found: $photoSrc"
}

if ($IncludeStagingArchive) {
    $stageSrc = Join-Path $RepoRoot "backend\private_storage\staging"
    if (Test-Path -LiteralPath $stageSrc) {
        & robocopy $stageSrc (Join-Path $AppOut "backend\private_storage\staging") /E /NFL /NDL /NJH /NJS /NC /NS | Out-Null
    }
}

# 5. Copy latest verified MySQL backup + .sha256 sidecar (into SEPARATE db_backup folder)
$dbOut = Join-Path $resolvedOut "db_backup"
New-Item -ItemType Directory -Path $dbOut -Force | Out-Null
if (Test-Path -LiteralPath $BackupDir) {
    $latestZip = Get-ChildItem -LiteralPath $BackupDir -Filter "*.sql.zip" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if ($latestZip) {
        Copy-Item -LiteralPath $latestZip.FullName -Destination (Join-Path $dbOut $latestZip.Name) -Force
        $sha = "$($latestZip.FullName).sha256"
        if (Test-Path -LiteralPath $sha) {
            Copy-Item -LiteralPath $sha -Destination (Join-Path $dbOut "$($latestZip.Name).sha256") -Force
        }
        Write-Host "[PASS] Copied latest DB backup: $($latestZip.Name)" -ForegroundColor Green
    } else {
        Write-Warning "No *.sql.zip backup found in $BackupDir."
    }
} else {
    Write-Warning "BackupDir not accessible from here: $BackupDir — copy your latest .sql.zip + .sha256 manually into $dbOut"
}

# 6. Optional local .env copy (explicit opt-in ONLY!)
if ($IncludeLocalEnv) {
    $envSrc = Join-Path $RepoRoot ".env"
    if (Test-Path -LiteralPath $envSrc) {
        Copy-Item -LiteralPath $envSrc -Destination (Join-Path $resolvedOut "COPY_TO_DCN_Portal_DOT_ENV.txt") -Force
        Write-Host "[WARN] Copied .env as COPY_TO_DCN_Portal_DOT_ENV.txt — rename to .env inside DCN_Portal on the server and DELETE the USB copy afterward!" -ForegroundColor Yellow
    }
} else {
    Write-Host "[INFO] .env NOT copied automatically (safe default). Manually copy your .env (same DCN_PII_ENCRYPTION_KEY!) to DCN_Portal\.env on the server." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=== Transfer Kit Ready at $resolvedOut ===" -ForegroundColor Green
Write-Host "SECURITY REMINDER: Keep this USB drive physically locked & NEVER upload to GitHub or public cloud!" -ForegroundColor Yellow
