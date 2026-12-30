<#
.SYNOPSIS
    STUDENT MODULE — Hardened MySQL Database Backup Script (Windows / PowerShell 5.1)
.DESCRIPTION
    Performs a read-only, single-transaction MySQL dump using environment-based
    credentials passed via a temporary ACL-restricted defaults file (never CLI
    arguments, never hardcoded defaults), verifies dump completeness and ZIP
    SHA-256 integrity BEFORE deleting the raw SQL file, and stores archives
    outside the project repository by default.

    SAFETY:
      • NEVER modifies or deletes database records.
      • NEVER exposes database passwords on the command line or in logs.
      • Fails closed on missing credentials, non-zero mysqldump exit codes,
        missing dump completion footers, or ZIP integrity mismatches.
#>

[CmdletBinding()]
param (
    [string]$EnvFile = "",
    [string]$DbHost,
    [int]$DbPort = 0,
    [string]$DbUser,
    [string]$DbName,
    [string]$BackupDir = "",
    [int]$RetentionDays = 30,
    [int]$MinExpectedTables = 1,
    [switch]$PromptPassword,
    [switch]$SkipPrune,
    [switch]$ValidateOnly
)

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
if ([string]::IsNullOrWhiteSpace($EnvFile)) {
    $EnvFile = Join-Path $RepoRoot ".env"
}
if ([string]::IsNullOrWhiteSpace($BackupDir)) {
    $driveRoot = [System.IO.Path]::GetPathRoot($RepoRoot)
    $BackupDir = Join-Path $driveRoot "DB_Backups\studentmodule_db"
}

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"
Set-StrictMode -Version Latest

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

function Read-DotEnvMap {
    param([string]$Path)
    $map = @{}
    if (!(Test-Path -LiteralPath $Path -PathType Leaf)) {
        return $map
    }
    foreach ($line in Get-Content -LiteralPath $Path -Encoding UTF8) {
        $trimmed = $line.Trim()
        if ($trimmed -eq "" -or $trimmed.StartsWith("#")) { continue }
        $idx = $trimmed.IndexOf("=")
        if ($idx -lt 1) { continue }
        $k = $trimmed.Substring(0, $idx).Trim()
        $v = $trimmed.Substring($idx + 1).Trim()
        if (($v.StartsWith('"') -and $v.EndsWith('"')) -or ($v.StartsWith("'") -and $v.EndsWith("'"))) {
            if ($v.Length -ge 2) { $v = $v.Substring(1, $v.Length - 2) }
        }
        $map[$k] = $v
    }
    return $map
}

function Resolve-MySqlBinary {
    param([string]$BinaryName)
    $cmd = Get-Command $BinaryName -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    $commonPaths = @(
        "C:\Program Files\MySQL\MySQL Server 26.10\bin\$BinaryName.exe",
        "C:\Program Files\MySQL\MySQL Server 8.4\bin\$BinaryName.exe",
        "C:\Program Files\MySQL\MySQL Server 8.0\bin\$BinaryName.exe"
    )
    foreach ($p in $commonPaths) {
        if (Test-Path -LiteralPath $p -PathType Leaf) { return $p }
    }
    throw "Required binary '$BinaryName' not found on PATH or standard MySQL installation directories."
}

function New-RestrictedTempDefaultsFile {
    param(
        [string]$HostName,
        [int]$Port,
        [string]$UserName,
        [string]$PasswordPlain
    )
    $tempDir = Join-Path ([System.IO.Path]::GetTempPath()) ("mysql_cfg_" + [guid]::NewGuid().ToString("N"))
    New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

    # Restrict directory strictly to current user (no inheritance)
    $currentUser = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
    & icacls $tempDir /inheritance:r /grant:r "${currentUser}:(OI)(CI)F" | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Remove-Item -LiteralPath $tempDir -Recurse -Force -ErrorAction SilentlyContinue
        throw "Failed to apply restrictive ACL to temporary credential directory."
    }

    $cfgPath = Join-Path $tempDir "client.cnf"
    $escapedPass = $PasswordPlain.Replace('\', '\\').Replace('"', '\"')
    $escapedUser = $UserName.Replace('\', '\\').Replace('"', '\"')
    $content = @(
        "[client]",
        "host=$HostName",
        "port=$Port",
        "user=`"$escapedUser`"",
        "password=`"$escapedPass`""
    ) -join "`r`n"

    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($cfgPath, $content + "`r`n", $utf8NoBom)
    return @{ Dir = $tempDir; File = $cfgPath }
}

function Remove-SecureTempDefaultsFile {
    param($Handle)
    if ($null -eq $Handle) { return }
    try {
        if (Test-Path -LiteralPath $Handle.File -PathType Leaf) {
            # Overwrite with zeros before deletion
            $len = (Get-Item -LiteralPath $Handle.File).Length
            if ($len -gt 0) {
                [System.IO.File]::WriteAllBytes($Handle.File, (New-Object byte[] $len))
            }
            Remove-Item -LiteralPath $Handle.File -Force -ErrorAction SilentlyContinue
        }
        if (Test-Path -LiteralPath $Handle.Dir) {
            Remove-Item -LiteralPath $Handle.Dir -Recurse -Force -ErrorAction SilentlyContinue
        }
    } catch {
        Write-Warning "Could not fully remove temporary credential directory: $($Handle.Dir)"
    }
}

function Get-StreamSha256 {
    param([System.IO.Stream]$Stream)
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try {
        $bytes = $sha.ComputeHash($Stream)
        return ([System.BitConverter]::ToString($bytes)).Replace("-", "").ToLowerInvariant()
    } finally {
        $sha.Dispose()
    }
}

function Test-SqlDumpIntegrity {
    param(
        [string]$SqlPath,
        [int]$MinTables = 1
    )
    if (!(Test-Path -LiteralPath $SqlPath -PathType Leaf)) {
        throw "SQL dump file does not exist: $SqlPath"
    }
    $size = (Get-Item -LiteralPath $SqlPath).Length
    if ($size -le 0) {
        throw "SQL dump file is empty (0 bytes): $SqlPath"
    }

    $headLines = Get-Content -LiteralPath $SqlPath -TotalCount 25 -Encoding UTF8
    $tailLines = Get-Content -LiteralPath $SqlPath -Tail 15 -Encoding UTF8
    $hasHeader = ($headLines -match "^--\s*MySQL dump").Count -gt 0
    $hasFooter = ($tailLines -match "^--\s*Dump completed on ").Count -gt 0

    if (-not $hasHeader) {
        throw "SQL dump integrity check failed: missing '-- MySQL dump' header."
    }
    if (-not $hasFooter) {
        throw "SQL dump integrity check failed: missing '-- Dump completed on' footer (dump is likely truncated or incomplete)."
    }

    $tableCount = (Select-String -LiteralPath $SqlPath -Pattern "^CREATE TABLE " -Encoding UTF8 | Measure-Object).Count
    if ($tableCount -lt $MinTables) {
        throw "SQL dump integrity check failed: found $tableCount CREATE TABLE statements (minimum required: $MinTables)."
    }

    $sha256 = (Get-FileHash -LiteralPath $SqlPath -Algorithm SHA256).Hash.ToLowerInvariant()
    return @{
        SizeBytes  = $size
        TableCount = $tableCount
        Sha256     = $sha256
        HasHeader  = $hasHeader
        HasFooter  = $hasFooter
    }
}

function Test-BackupZipIntegrity {
    param(
        [string]$ZipPath,
        [string]$ExpectedEntryName,
        [long]$ExpectedUncompressedSize,
        [string]$ExpectedSha256
    )
    if (!(Test-Path -LiteralPath $ZipPath -PathType Leaf)) {
        throw "Compressed backup archive does not exist: $ZipPath"
    }
    $zip = [System.IO.Compression.ZipFile]::OpenRead($ZipPath)
    try {
        if ($zip.Entries.Count -ne 1) {
            throw "ZIP integrity check failed: expected 1 entry, found $($zip.Entries.Count)."
        }
        $entry = $zip.Entries[0]
        if ($entry.FullName -ne $ExpectedEntryName) {
            throw "ZIP integrity check failed: entry '$($entry.FullName)' does not match expected '$ExpectedEntryName'."
        }
        if ($entry.Length -ne $ExpectedUncompressedSize) {
            throw "ZIP integrity check failed: uncompressed size $($entry.Length) != original $ExpectedUncompressedSize."
        }
        $entryStream = $entry.Open()
        try {
            $zipEntrySha = Get-StreamSha256 -Stream $entryStream
        } finally {
            $entryStream.Dispose()
        }
        if ($zipEntrySha -ne $ExpectedSha256) {
            throw "ZIP integrity check failed: SHA-256 mismatch between archive entry and original SQL dump."
        }
    } finally {
        $zip.Dispose()
    }
}

# --- Main Execution ---
$envMap = Read-DotEnvMap -Path $EnvFile

if ([string]::IsNullOrWhiteSpace($DbHost)) {
    if ($env:DB_HOST) { $DbHost = $env:DB_HOST }
    elseif ($envMap.ContainsKey("DB_HOST")) { $DbHost = $envMap["DB_HOST"] }
    else { $DbHost = "127.0.0.1" }
}
if ($DbPort -le 0) {
    if ($env:DB_PORT) { $DbPort = [int]$env:DB_PORT }
    elseif ($envMap.ContainsKey("DB_PORT")) { $DbPort = [int]$envMap["DB_PORT"] }
    else { $DbPort = 3306 }
}
if ([string]::IsNullOrWhiteSpace($DbUser)) {
    if ($env:DB_USER) { $DbUser = $env:DB_USER }
    elseif ($envMap.ContainsKey("DB_USER")) { $DbUser = $envMap["DB_USER"] }
}
if ([string]::IsNullOrWhiteSpace($DbName)) {
    if ($env:DB_NAME) { $DbName = $env:DB_NAME }
    elseif ($envMap.ContainsKey("DB_NAME")) { $DbName = $envMap["DB_NAME"] }
}

if ([string]::IsNullOrWhiteSpace($DbUser)) {
    throw "Database username is missing. Set DB_USER in environment or $EnvFile, or pass -DbUser."
}
if ([string]::IsNullOrWhiteSpace($DbName)) {
    throw "Database name is missing. Set DB_NAME in environment or $EnvFile, or pass -DbName."
}

$resolvedBackupDir = [System.IO.Path]::GetFullPath($BackupDir)
if ($resolvedBackupDir -match "\\frontend\\public(\\|$)") {
    throw "SECURITY VIOLATION: Refusing to store database backups inside a public web directory ($resolvedBackupDir)."
}
$repoPrefix = $RepoRoot.TrimEnd('\') + '\'
if ($resolvedBackupDir.StartsWith($repoPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
    Write-Warning "BackupDir is inside the project repository ($resolvedBackupDir). Prefer an external path outside the repo."
}

# Acquire password securely (NO hardcoded default!)
$dbPassPlain = $null
if ($PromptPassword) {
    $sec = Read-Host "Enter MySQL password for $DbUser@${DbHost}:$DbPort" -AsSecureString
    $bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
    try {
        $dbPassPlain = [System.Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
    } finally {
        [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
    }
} elseif ($env:MYSQL_PWD) {
    $dbPassPlain = $env:MYSQL_PWD
} elseif ($env:DB_PASSWORD) {
    $dbPassPlain = $env:DB_PASSWORD
} elseif ($envMap.ContainsKey("DB_PASSWORD")) {
    $dbPassPlain = $envMap["DB_PASSWORD"]
}

if ([string]::IsNullOrEmpty($dbPassPlain)) {
    throw "Database password is missing. Configure DB_PASSWORD in $EnvFile / environment, or pass -PromptPassword. Hardcoded defaults are disabled."
}

$mysqlDumpPath = Resolve-MySqlBinary -BinaryName "mysqldump"

if ($ValidateOnly) {
    Write-Host "[VALIDATE-ONLY] Configuration verified safely (no backup executed)." -ForegroundColor Cyan
    Write-Host "  Target DB     : $DbName on ${DbHost}:$DbPort (user: $DbUser)"
    Write-Host "  Backup Dir    : $resolvedBackupDir"
    Write-Host "  mysqldump Bin : $mysqlDumpPath"
    Write-Host "  Credentials   : Loaded securely (length=$($dbPassPlain.Length), value NOT printed)"
    $dbPassPlain = $null
    exit 0
}

if (!(Test-Path -LiteralPath $resolvedBackupDir)) {
    New-Item -ItemType Directory -Path $resolvedBackupDir -Force | Out-Null
    Write-Host "[INFO] Created backup directory: $resolvedBackupDir" -ForegroundColor Cyan
}

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$sqlFileName = "${DbName}_${timestamp}.sql"
$sqlFile = Join-Path $resolvedBackupDir $sqlFileName
$zipFile = "${sqlFile}.zip"
$shaFile = "${zipFile}.sha256"
$errLog = Join-Path ([System.IO.Path]::GetTempPath()) ("mysqldump_err_" + [guid]::NewGuid().ToString("N") + ".log")

$cfgHandle = $null
$backupVerified = $false

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  STUDENT MODULE: HARDENED READ-ONLY DATABASE BACKUP" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "[INFO] Target Database : $DbName on ${DbHost}:$DbPort (user: $DbUser)"
Write-Host "[INFO] Destination     : $zipFile"

try {
    $cfgHandle = New-RestrictedTempDefaultsFile -HostName $DbHost -Port $DbPort -UserName $DbUser -PasswordPlain $dbPassPlain
    # Clear plaintext variable as soon as temp config is written
    $dbPassPlain = $null

    $dumpArgs = @(
        "--defaults-extra-file=`"$($cfgHandle.File)`"",
        "--single-transaction",
        "--quick",
        "--no-tablespaces",
        "--routines",
        "--triggers",
        "--events",
        "--default-character-set=utf8mb4",
        "--result-file=`"$sqlFile`"",
        $DbName
    )

    Write-Host "[INFO] Running mysqldump (read-only single-transaction)..."
    $proc = Start-Process -FilePath $mysqlDumpPath `
        -ArgumentList ($dumpArgs -join " ") `
        -RedirectStandardError $errLog `
        -NoNewWindow -PassThru -Wait

    $errText = ""
    if (Test-Path -LiteralPath $errLog -PathType Leaf) {
        $errText = (Get-Content -LiteralPath $errLog -Raw -Encoding UTF8)
    }

    if ($proc.ExitCode -ne 0) {
        if (Test-Path -LiteralPath $sqlFile -PathType Leaf) {
            Remove-Item -LiteralPath $sqlFile -Force -ErrorAction SilentlyContinue
        }
        throw "mysqldump exited with non-zero code $($proc.ExitCode). Details: $($errText.Trim())"
    }

    if (-not [string]::IsNullOrWhiteSpace($errText) -and ($errText -match "(?i)\berror\b")) {
        if (Test-Path -LiteralPath $sqlFile -PathType Leaf) {
            Remove-Item -LiteralPath $sqlFile -Force -ErrorAction SilentlyContinue
        }
        throw "mysqldump reported error output: $($errText.Trim())"
    }

    # Verify SQL dump header, completion footer, table count, and SHA-256
    Write-Host "[INFO] Verifying SQL dump integrity..."
    $sqlInfo = Test-SqlDumpIntegrity -SqlPath $sqlFile -MinTables $MinExpectedTables
    Write-Host ("[PASS] SQL verified: {0} bytes | {1} tables | SHA-256 {2}" -f $sqlInfo.SizeBytes, $sqlInfo.TableCount, $sqlInfo.Sha256) -ForegroundColor Green

    # Compress to ZIP and verify archive integrity + SHA-256 BEFORE deleting raw SQL
    Write-Host "[INFO] Creating and verifying ZIP archive..."
    if (Test-Path -LiteralPath $zipFile -PathType Leaf) {
        Remove-Item -LiteralPath $zipFile -Force
    }
    $zipCreate = [System.IO.Compression.ZipFile]::Open($zipFile, [System.IO.Compression.ZipArchiveMode]::Create)
    try {
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
            $zipCreate, $sqlFile, $sqlFileName, [System.IO.Compression.CompressionLevel]::Optimal
        ) | Out-Null
    } finally {
        $zipCreate.Dispose()
    }
    Test-BackupZipIntegrity -ZipPath $zipFile -ExpectedEntryName $sqlFileName -ExpectedUncompressedSize $sqlInfo.SizeBytes -ExpectedSha256 $sqlInfo.Sha256

    $zipSha = (Get-FileHash -LiteralPath $zipFile -Algorithm SHA256).Hash.ToLowerInvariant()
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($shaFile, "$zipSha  $(Split-Path -Leaf $zipFile)`r`n", $utf8NoBom)

    # Remove raw SQL ONLY AFTER ZIP passed full SHA-256 round-trip verification
    Remove-Item -LiteralPath $sqlFile -Force
    $backupVerified = $true

    $zipSizeKB = [math]::Round((Get-Item -LiteralPath $zipFile).Length / 1KB, 2)
    Write-Host "[PASS] ZIP verified & raw SQL removed: $zipFile (${zipSizeKB} KB)" -ForegroundColor Green
    Write-Host "[PASS] Checksum manifest saved: $shaFile" -ForegroundColor Green

    # Retention pruning runs ONLY after the new backup is verified
    if ($backupVerified -and -not $SkipPrune -and $RetentionDays -gt 0) {
        $cutoff = (Get-Date).AddDays(-$RetentionDays)
        $oldArchives = Get-ChildItem -LiteralPath $resolvedBackupDir -Filter "${DbName}_*.sql.zip" -File |
            Where-Object { $_.LastWriteTime -lt $cutoff -and $_.FullName -ne $zipFile }
        foreach ($old in $oldArchives) {
            Remove-Item -LiteralPath $old.FullName -Force
            $oldSha = "$($old.FullName).sha256"
            if (Test-Path -LiteralPath $oldSha -PathType Leaf) {
                Remove-Item -LiteralPath $oldSha -Force
            }
            Write-Host "[PRUNE] Removed expired backup archive: $($old.Name)" -ForegroundColor Yellow
        }
    }

    Write-Host "[COMPLETE] Verified database backup succeeded." -ForegroundColor Green
    exit 0
} catch {
    Write-Host "[ERROR] Backup FAILED: $($_.Exception.Message)" -ForegroundColor Red
    # Clean up partial ZIP if verification did not succeed; keep valid SQL only if needed
    if (-not $backupVerified -and (Test-Path -LiteralPath $zipFile -PathType Leaf)) {
        Remove-Item -LiteralPath $zipFile -Force -ErrorAction SilentlyContinue
    }
    if (-not $backupVerified -and (Test-Path -LiteralPath $shaFile -PathType Leaf)) {
        Remove-Item -LiteralPath $shaFile -Force -ErrorAction SilentlyContinue
    }
    exit 1
} finally {
    $dbPassPlain = $null
    Remove-SecureTempDefaultsFile -Handle $cfgHandle
    if (Test-Path -LiteralPath $errLog -PathType Leaf) {
        Remove-Item -LiteralPath $errLog -Force -ErrorAction SilentlyContinue
    }
}
