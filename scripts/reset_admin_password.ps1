<#
.SYNOPSIS
    Locally reset the password for an existing MySQL user account (default: admin@institution.edu).
    Prompts for the new password using hidden SecureString input - NEVER prints or stores it.
#>
[CmdletBinding()]
param (
    [string]$Email = "admin@institution.edu"
)

$ErrorActionPreference = "Stop"

Write-Host "=== DCN Student Module - Local Secure Password Reset ===" -ForegroundColor Cyan
Write-Host "Target account: $Email"
Write-Host "Policy: min 8 chars, uppercase, lowercase, number, and special character."
Write-Host ""

$pw1 = Read-Host -Prompt "Enter NEW password (hidden)" -AsSecureString
$pw2 = Read-Host -Prompt "Confirm NEW password (hidden)" -AsSecureString

$b1 = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($pw1)
$b2 = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($pw2)
$plain1 = $null
$plain2 = $null

try {
    $plain1 = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($b1)
    $plain2 = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($b2)

    if ($plain1 -ne $plain2) {
        throw "Passwords do not match. Nothing changed."
    }
    if ($plain1.Length -lt 8) {
        throw "Password must be at least 8 characters long. Nothing changed."
    }

    $env:TARGET_EMAIL = $Email
    $env:NEW_PLAIN_PASSWORD = $plain1

    $helperPath = Join-Path $PSScriptRoot "reset_admin_password.js"
    & node $helperPath
    if ($LASTEXITCODE -ne 0) {
        throw "Password reset failed with exit code $LASTEXITCODE."
    }
} finally {
    $env:TARGET_EMAIL = $null
    $env:NEW_PLAIN_PASSWORD = $null
    if ($b1 -ne [IntPtr]::Zero) { [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b1) }
    if ($b2 -ne [IntPtr]::Zero) { [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b2) }
    $plain1 = $null
    $plain2 = $null
}
