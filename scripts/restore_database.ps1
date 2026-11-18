<#
.SYNOPSIS
    STUDENT MODULE — Automated Database Restore & Recovery Script (Windows / PowerShell)
.DESCRIPTION
    Restores the studentmodule_db schema from a chosen SQL or ZIP backup archive.
#>

[CmdletBinding()]
param (
    [Parameter(Mandatory=$true)]
    [string]$BackupFile,
    [string]$DbHost = "127.0.0.1",
    [int]$DbPort = 3306,
    [string]$DbUser = "root",
    [string]$DbPass = "Root@12345",
    [string]$DbName = "studentmodule_db"
)

$ErrorActionPreference = "Stop"

if (!(Test-Path -Path $BackupFile)) {
    Write-Host "[ERROR] Specified backup file does not exist: $BackupFile" -ForegroundColor Red
    exit 1
}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  STUDENT MODULE: DISASTER RECOVERY RESTORE" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "[WARNING] This will restore $DbName from archive: $BackupFile" -ForegroundColor Yellow

$TempSql = $BackupFile
$IsZip = $BackupFile.EndsWith(".zip")

if ($IsZip) {
    Write-Host "[INFO] Extracting archive..."
    $TempDir = [System.IO.Path]::GetTempPath()
    Expand-Archive -Path $BackupFile -DestinationPath $TempDir -Force
    $Extracted = Get-ChildItem -Path $TempDir -Filter "*.sql" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    $TempSql = $Extracted.FullName
}

Write-Host "[INFO] Streaming restore into MySQL..."
$MysqlPath = "mysql"
try {
    Get-Command $MysqlPath -ErrorAction Stop | Out-Null
} catch {
    $CommonPaths = @(
        "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe",
        "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe",
        "C:\Program Files\MySQL\MySQL Server 26.10\bin\mysql.exe"
    )
    foreach ($p in $CommonPaths) {
        if (Test-Path $p) {
            $MysqlPath = $p
            break
        }
    }
}

Get-Content -Path $TempSql | & $MysqlPath --host=$DbHost --port=$DbPort --user=$DbUser --password=$DbPass $DbName

if ($IsZip -and (Test-Path $TempSql)) {
    Remove-Item $TempSql -Force
}

Write-Host "[SUCCESS] Database $DbName restored successfully." -ForegroundColor Green
exit 0

