<#
.SYNOPSIS
    Gracefully stops the DCN Department Management System server started by start_server.ps1.
#>
[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$PidFile = Join-Path $RepoRoot "backend\logs\server.pid"

if (-not (Test-Path -LiteralPath $PidFile)) {
    Write-Host "[INFO] No server PID file found ($PidFile). Server may not be running." -ForegroundColor Yellow
    exit 0
}

$pidText = (Get-Content -LiteralPath $PidFile -ErrorAction SilentlyContinue | Select-Object -First 1)
if ($pidText -match '^\d+$') {
    $procId = [int]$pidText
    $proc = Get-Process -Id $procId -ErrorAction SilentlyContinue
    if ($proc) {
        Stop-Process -Id $procId -Force
        Write-Host "[PASS] Stopped DCN Server (PID $procId)." -ForegroundColor Green
    } else {
        Write-Host "[INFO] Process $procId is no longer running."
    }
}
Remove-Item -LiteralPath $PidFile -Force -ErrorAction SilentlyContinue
