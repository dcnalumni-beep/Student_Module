<#
.SYNOPSIS
    Starts the DCN Department Management System on one port (Express + built React SPA).
    Portable: resolves all paths relative to $PSScriptRoot.
#>
[CmdletBinding()]
param (
    [switch]$Foreground
)

$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$BackendDir = Join-Path $RepoRoot "backend"
$LogDir = Join-Path $BackendDir "logs"
$PidFile = Join-Path $LogDir "server.pid"
$StdOutLog = Join-Path $LogDir "server-stdout.log"
$StdErrLog = Join-Path $LogDir "server-stderr.log"

if (-not (Test-Path -LiteralPath $LogDir)) {
    New-Item -ItemType Directory -Path $LogDir -Force | Out-Null
}

# Prevent duplicate running server
if (Test-Path -LiteralPath $PidFile) {
    $oldPidText = (Get-Content -LiteralPath $PidFile -ErrorAction SilentlyContinue | Select-Object -First 1)
    if ($oldPidText -match '^\d+$') {
        $existing = Get-Process -Id ([int]$oldPidText) -ErrorAction SilentlyContinue
        if ($existing) {
            Write-Host "[INFO] DCN Server is already running (PID $($existing.Id)). Use stop_server.ps1 first to restart." -ForegroundColor Yellow
            exit 0
        }
    }
    Remove-Item -LiteralPath $PidFile -Force -ErrorAction SilentlyContinue
}

# Read APP_PORT from .env (default 3000)
$port = 3000
$envFile = Join-Path $RepoRoot ".env"
if (Test-Path -LiteralPath $envFile) {
    foreach ($line in Get-Content -LiteralPath $envFile -Encoding UTF8) {
        if ($line -match '^\s*APP_PORT\s*=\s*(\d+)\s*$') { $port = [int]$Matches[1] }
    }
}

$serverJs = Join-Path $BackendDir "server.js"
if ($Foreground) {
    Write-Host "Starting DCN Server in foreground (Ctrl+C to stop)..." -ForegroundColor Cyan
    Push-Location $BackendDir
    try { & node $serverJs } finally { Pop-Location }
    exit $LASTEXITCODE
}

$proc = Start-Process -FilePath "node" `
    -ArgumentList @("`"$serverJs`"") `
    -WorkingDirectory $BackendDir `
    -RedirectStandardOutput $StdOutLog `
    -RedirectStandardError $StdErrLog `
    -WindowStyle Hidden `
    -PassThru

Set-Content -LiteralPath $PidFile -Value $proc.Id -Encoding ASCII
Start-Sleep -Seconds 2

if ($proc.HasExited) {
    Write-Host "[FAIL] Server exited immediately (code $($proc.ExitCode)). Check logs:" -ForegroundColor Red
    if (Test-Path $StdErrLog) { Get-Content $StdErrLog -Tail 30 }
    if (Test-Path $StdOutLog) { Get-Content $StdOutLog -Tail 30 }
    Remove-Item -LiteralPath $PidFile -Force -ErrorAction SilentlyContinue
    exit 1
}

$lanIps = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*" } |
    Select-Object -ExpandProperty IPAddress

Write-Host "=== DCN Department Server Started ===" -ForegroundColor Green
Write-Host "PID       : $($proc.Id)"
Write-Host "Local URL : http://localhost:$port"
foreach ($ip in $lanIps) {
    Write-Host "LAN URL   : http://${ip}:$port" -ForegroundColor Cyan
}
Write-Host "Logs      : $LogDir"
Write-Host "Stop cmd  : powershell -NoProfile -ExecutionPolicy Bypass -File `"$PSScriptRoot\stop_server.ps1`""
