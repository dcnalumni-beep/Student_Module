<#
.SYNOPSIS
    Runs the portable read-only health & integrity check on the DCN department server.
#>
$ErrorActionPreference = "Stop"
& node (Join-Path $PSScriptRoot "check_server_health.js")
exit $LASTEXITCODE
