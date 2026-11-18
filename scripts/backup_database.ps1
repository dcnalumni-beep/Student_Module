<#
.SYNOPSIS
    STUDENT MODULE — Automated MySQL Database Backup Script (Windows / PowerShell)
.DESCRIPTION
    Generates a full transactional dump of the studentmodule_db schema and tables,
    compresses the output, verifies integrity, and purges archives older than 30 days.
#>

[CmdletBinding()]
param (
    [string]$DbHost = "127.0.0.1",
    [int]$DbPort = 3306,
    [string]$DbUser = "root",
    [string]$DbPass = "Root@12345",
    [string]$DbName = "studentmodule_db",
    [string]$BackupDir = "D:\STUDENT_MODULE\database\backups",
    [int]$RetentionDays = 30
)

$ErrorActionPreference = "Stop"

# Ensure Backup Directory Exists
if (!(Test-Path -Path $BackupDir)) {
    New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null
    Write-Host "[INFO] Created backup directory: $BackupDir" -ForegroundColor Cyan
}

$Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$SqlFile = Join-Path -Path $BackupDir -ChildPath "${DbName}_${Timestamp}.sql"
$ZipFile = "${SqlFile}.zip"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  STUDENT MODULE: AUTOMATED DATABASE BACKUP" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "[INFO] Target Database: $DbName on ${DbHost}:${DbPort}"
Write-Host "[INFO] Initiating transactional schema and data extraction..."

# Locate mysqldump executable
$MysqlDumpPath = "mysqldump"
try {
    Get-Command $MysqlDumpPath -ErrorAction Stop | Out-Null
} catch {
    # Check default MySQL Server installations on Windows
    $CommonPaths = @(
        "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqldump.exe",
        "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqldump.exe",
        "C:\Program Files\MySQL\MySQL Server 26.10\bin\mysqldump.exe"
    )
    foreach ($p in $CommonPaths) {
        if (Test-Path $p) {
            $MysqlDumpPath = $p
            break
        }
    }
}

# Execute mysqldump with single-transaction consistency
$DumpArgs = @(
    "--host=$DbHost",
    "--port=$DbPort",
    "--user=$DbUser",
    "--password=$DbPass",
    "--single-transaction",
    "--quick",
    "--routines",
    "--triggers",
    "--events",
    "--result-file=$SqlFile",
    $DbName
)

try {
    Start-Process -FilePath $MysqlDumpPath -ArgumentList $DumpArgs -NoNewWindow -Wait
    if (!(Test-Path $SqlFile) -or (Get-Item $SqlFile).Length -eq 0) {
        throw "Backup dump file was not generated or is 0 bytes."
    }

    $DumpSizeKB = [math]::Round((Get-Item $SqlFile).Length / 1KB, 2)
    Write-Host "[SUCCESS] Extracted database dump: $SqlFile (${DumpSizeKB} KB)" -ForegroundColor Green

    # Compress SQL Dump
    Write-Host "[INFO] Compressing archive..."
    Compress-Archive -Path $SqlFile -DestinationPath $ZipFile -CompressionLevel Optimal
    Remove-Item -Path $SqlFile -Force

    $ZipSizeKB = [math]::Round((Get-Item $ZipFile).Length / 1KB, 2)
    Write-Host "[SUCCESS] Compressed backup archive: $ZipFile (${ZipSizeKB} KB)" -ForegroundColor Green

    # Prune Backups Older than Retention Threshold
    $CutoffDate = (Get-Date).AddDays(-$RetentionDays)
    $OldFiles = Get-ChildItem -Path $BackupDir -Filter "${DbName}_*.zip" | Where-Object { $_.LastWriteTime -lt $CutoffDate }
    foreach ($file in $OldFiles) {
        Remove-Item $file.FullName -Force
        Write-Host "[PRUNE] Deleted expired archive: $($file.Name)" -ForegroundColor Yellow
    }

    Write-Host "[COMPLETE] Database backup completed successfully." -ForegroundColor Green
    exit 0
} catch {
    Write-Host "[ERROR] Backup failed: $_" -ForegroundColor Red
    exit 1
}

