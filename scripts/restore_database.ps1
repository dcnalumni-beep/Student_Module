<#
.SYNOPSIS
    STUDENT MODULE — Hardened MySQL Database Restore & Recovery Script (Windows / PowerShell 5.1)
.DESCRIPTION
    Safely validates a SQL or ZIP backup archive (existence, non-empty, ZIP entry
    safety, optional SHA-256 checksum manifest, MySQL dump header & completion
    footer, and table count), requires EXPLICIT typed confirmation before
    restoring, passes credentials via a temporary ACL-restricted defaults file
    (never CLI arguments, never hardcoded defaults), and verifies the actual
    mysql process exit code.

    SAFETY:
      • NEVER runs automatically without explicit 'RESTORE <DbName>' confirmation.
      • NEVER overwrites or resets a database when backup validation fails.
      • NEVER exposes database passwords on the command line or in logs.
#>

[CmdletBinding()]
param (
    [Parameter(Mandatory = $true)]
    [string]$BackupFile,
    [string]$EnvFile = "",
    [string]$DbHost,
    [int]$DbPort = 0,
    [string]$DbUser,
    [string]$DbName,
    [string]$ExpectedSha256,
    [string]$ConfirmPhrase,
    [int]$MinExpectedTables = 1,
    [switch]$AllowUnverifiedDump,
    [switch]$PromptPassword,
    [switch]$ValidateOnly
)

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
if ([string]::IsNullOrWhiteSpace($EnvFile)) {
    $EnvFile = Join-Path $RepoRoot ".env"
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

function Test-SqlDumpFile {
    param(
        [string]$SqlPath,
        [int]$MinTables = 1,
        [switch]$AllowUnverified
    )
    if (!(Test-Path -LiteralPath $SqlPath -PathType Leaf)) {
        throw "SQL file not found: $SqlPath"
    }
    $size = (Get-Item -LiteralPath $SqlPath).Length
    if ($size -le 0) {
        throw "SQL file is empty (0 bytes): $SqlPath"
    }

    $headLines = Get-Content -LiteralPath $SqlPath -TotalCount 25 -Encoding UTF8
    $tailLines = Get-Content -LiteralPath $SqlPath -Tail 15 -Encoding UTF8
    $hasHeader = ($headLines -match "^--\s*MySQL dump").Count -gt 0
    $hasFooter = ($tailLines -match "^--\s*Dump completed on ").Count -gt 0
    $tableCount = (Select-String -LiteralPath $SqlPath -Pattern "^CREATE TABLE " -Encoding UTF8 | Measure-Object).Count

    if (-not $AllowUnverified) {
        if (-not $hasHeader) {
            throw "Backup validation FAILED: missing '-- MySQL dump' header."
        }
        if (-not $hasFooter) {
            throw "Backup validation FAILED: missing '-- Dump completed on' footer (archive appears incomplete/truncated)."
        }
        if ($tableCount -lt $MinTables) {
            throw "Backup validation FAILED: found $tableCount CREATE TABLE statements (minimum required: $MinTables)."
        }
    }

    $sha = (Get-FileHash -LiteralPath $SqlPath -Algorithm SHA256).Hash.ToLowerInvariant()
    return @{
        SizeBytes  = $size
        TableCount = $tableCount
        HasHeader  = $hasHeader
        HasFooter  = $hasFooter
        Sha256     = $sha
    }
}

# --- Main Validation & Execution ---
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

$resolvedBackup = $null
try {
    $resolvedBackup = (Resolve-Path -LiteralPath $BackupFile -ErrorAction Stop).ProviderPath
} catch {
    throw "Specified backup file does not exist: $BackupFile"
}
if (!(Test-Path -LiteralPath $resolvedBackup -PathType Leaf)) {
    throw "Specified backup path is not a file: $resolvedBackup"
}
if ((Get-Item -LiteralPath $resolvedBackup).Length -le 0) {
    throw "Specified backup file is empty (0 bytes): $resolvedBackup"
}

$actualBackupSha = (Get-FileHash -LiteralPath $resolvedBackup -Algorithm SHA256).Hash.ToLowerInvariant()

# Verify explicit expected SHA-256 or sidecar .sha256 manifest if present
$sidecarSha = "$resolvedBackup.sha256"
if (-not [string]::IsNullOrWhiteSpace($ExpectedSha256)) {
    $normExpected = $ExpectedSha256.Trim().ToLowerInvariant()
    if ($actualBackupSha -ne $normExpected) {
        throw "Backup validation FAILED: SHA-256 mismatch (expected $normExpected, got $actualBackupSha)."
    }
    Write-Host "[PASS] Backup file matches supplied SHA-256 checksum." -ForegroundColor Green
} elseif (Test-Path -LiteralPath $sidecarSha -PathType Leaf) {
    $manifestLine = (Get-Content -LiteralPath $sidecarSha -TotalCount 1 -Encoding UTF8).Trim()
    $manifestHash = ($manifestLine -split "\s+")[0].ToLowerInvariant()
    if ($actualBackupSha -ne $manifestHash) {
        throw "Backup validation FAILED: SHA-256 mismatch against sidecar manifest $sidecarSha."
    }
    Write-Host "[PASS] Backup file matches sidecar SHA-256 manifest." -ForegroundColor Green
}

$extractTempDir = $null
$cfgHandle = $null
$errLog = Join-Path ([System.IO.Path]::GetTempPath()) ("mysql_restore_err_" + [guid]::NewGuid().ToString("N") + ".log")
$dbPassPlain = $null

try {
    $targetSql = $resolvedBackup
    $isZip = $resolvedBackup.EndsWith(".zip", [System.StringComparison]::OrdinalIgnoreCase)

    if ($isZip) {
        Write-Host "[INFO] Inspecting ZIP archive integrity..."
        $zip = $null
        try {
            $zip = [System.IO.Compression.ZipFile]::OpenRead($resolvedBackup)
        } catch {
            throw "Backup validation FAILED: ZIP archive is corrupt or unreadable ($($_.Exception.Message))."
        }
        try {
            $sqlEntries = @($zip.Entries | Where-Object { $_.FullName.EndsWith(".sql", [System.StringComparison]::OrdinalIgnoreCase) })
            if ($sqlEntries.Count -ne 1) {
                throw "Backup validation FAILED: ZIP must contain exactly 1 .sql file (found $($sqlEntries.Count))."
            }
            $entry = $sqlEntries[0]
            # Block Zip-Slip path traversal
            if ($entry.FullName -match "(^|[\\/])\.\.([\\/]|$)" -or [System.IO.Path]::IsPathRooted($entry.FullName)) {
                throw "SECURITY VIOLATION: ZIP entry contains unsafe path traversal ('$($entry.FullName)')."
            }

            $extractTempDir = Join-Path ([System.IO.Path]::GetTempPath()) ("mysql_restore_" + [guid]::NewGuid().ToString("N"))
            New-Item -ItemType Directory -Path $extractTempDir -Force | Out-Null
            $destPath = Join-Path $extractTempDir ([System.IO.Path]::GetFileName($entry.FullName))
            [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $destPath, $true)
            $targetSql = $destPath
        } finally {
            $zip.Dispose()
        }
    } elseif (-not $resolvedBackup.EndsWith(".sql", [System.StringComparison]::OrdinalIgnoreCase)) {
        throw "Unsupported backup file type. Expected .sql or .zip: $resolvedBackup"
    }

    # Validate extracted/raw SQL dump thoroughly before prompting or touching MySQL
    $sqlInfo = Test-SqlDumpFile -SqlPath $targetSql -MinTables $MinExpectedTables -AllowUnverified:$AllowUnverifiedDump

    Write-Host "==========================================================" -ForegroundColor Cyan
    Write-Host "  STUDENT MODULE: HARDENED DATABASE RESTORE" -ForegroundColor Cyan
    Write-Host "==========================================================" -ForegroundColor Cyan
    Write-Host "[PASS] Backup validated : $resolvedBackup" -ForegroundColor Green
    Write-Host "  Target Database       : $DbName on ${DbHost}:$DbPort (user: $DbUser)"
    Write-Host "  SQL Size              : $($sqlInfo.SizeBytes) bytes"
    Write-Host "  CREATE TABLE Count    : $($sqlInfo.TableCount)"
    Write-Host "  Header / Footer OK    : $($sqlInfo.HasHeader) / $($sqlInfo.HasFooter)"
    Write-Host "  SQL SHA-256           : $($sqlInfo.Sha256)"

    if ($ValidateOnly) {
        Write-Host "[VALIDATE-ONLY] Backup validation passed. Database was NOT touched." -ForegroundColor Cyan
        exit 0
    }

    # Explicit confirmation gate — NEVER overwrite silently!
    $requiredPhrase = "RESTORE $DbName"
    if ([string]::IsNullOrWhiteSpace($ConfirmPhrase)) {
        Write-Host ""
        Write-Host "[WARNING] Restoring will OVERWRITE existing objects/data in '$DbName'!" -ForegroundColor Yellow
        $typed = Read-Host "To proceed, type '$requiredPhrase' exactly (anything else aborts)"
        if ($typed -cne $requiredPhrase) {
            Write-Host "[ABORTED] Confirmation did not match '$requiredPhrase'. Database was NOT modified." -ForegroundColor Yellow
            exit 2
        }
    } elseif ($ConfirmPhrase -cne $requiredPhrase) {
        throw "Confirmation phrase mismatch. Expected exactly '$requiredPhrase'. Database was NOT modified."
    }

    # Acquire credentials securely (NO hardcoded default!)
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

    $mysqlPath = Resolve-MySqlBinary -BinaryName "mysql"
    $cfgHandle = New-RestrictedTempDefaultsFile -HostName $DbHost -Port $DbPort -UserName $DbUser -PasswordPlain $dbPassPlain
    $dbPassPlain = $null

    Write-Host "[INFO] Streaming verified SQL restore into '$DbName'..."
    $proc = Start-Process -FilePath $mysqlPath `
        -ArgumentList "--defaults-extra-file=`"$($cfgHandle.File)`" --default-character-set=utf8mb4 --database=`"$DbName`"" `
        -RedirectStandardInput $targetSql `
        -RedirectStandardError $errLog `
        -NoNewWindow -PassThru -Wait

    $errText = ""
    if (Test-Path -LiteralPath $errLog -PathType Leaf) {
        $errText = (Get-Content -LiteralPath $errLog -Raw -Encoding UTF8)
    }

    if ($proc.ExitCode -ne 0) {
        throw "mysql restore FAILED with exit code $($proc.ExitCode). Details: $($errText.Trim())"
    }
    if (-not [string]::IsNullOrWhiteSpace($errText) -and ($errText -match "(?i)\bERROR\s+\d+\b|\bERROR\b")) {
        throw "mysql restore reported error output: $($errText.Trim())"
    }

    Write-Host "[COMPLETE] Database '$DbName' restored cleanly from $resolvedBackup." -ForegroundColor Green
    exit 0
} catch {
    Write-Host "[ERROR] Restore FAILED: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
} finally {
    $dbPassPlain = $null
    Remove-SecureTempDefaultsFile -Handle $cfgHandle
    if ($null -ne $extractTempDir -and (Test-Path -LiteralPath $extractTempDir)) {
        Remove-Item -LiteralPath $extractTempDir -Recurse -Force -ErrorAction SilentlyContinue
    }
    if (Test-Path -LiteralPath $errLog -PathType Leaf) {
        Remove-Item -LiteralPath $errLog -Force -ErrorAction SilentlyContinue
    }
}
