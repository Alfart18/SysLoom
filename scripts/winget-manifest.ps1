<#
.SYNOPSIS
  Generates official WinGet manifest YAML files for Alfart18.SysLoom.

.DESCRIPTION
  Computes (or accepts) the SHA256 hash for the SysLoom Windows installer and writes
  the three WinGet v1.6.0 manifest files under:
  packaging/winget/manifests/a/Alfart18/SysLoom/<Version>/

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts/winget-manifest.ps1 -Version 2.4.0

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts/winget-manifest.ps1 -Version 2.4.0 -Sha256 ABCDEF...
#>
[CmdletBinding()]
param(
  [string]$Version = "2.4.0",
  [string]$InstallerUrl = "",
  [string]$Sha256 = "",
  [string]$OutputRoot = ""
)

$ErrorActionPreference = "Stop"

$cleanVersion = $Version.Trim().TrimStart('v')
if ([string]::IsNullOrWhiteSpace($cleanVersion)) {
  throw "Version cannot be empty."
}

if ([string]::IsNullOrWhiteSpace($InstallerUrl)) {
  $InstallerUrl = "https://github.com/Alfart18/SysLoom/releases/download/v$cleanVersion/SysLoom-Setup-$cleanVersion.exe"
}

$repoRoot = Split-Path -Parent $PSScriptRoot
if ([string]::IsNullOrWhiteSpace($OutputRoot)) {
  $OutputRoot = Join-Path $repoRoot "packaging\winget\manifests\a\Alfart18\SysLoom\$cleanVersion"
}

$resolvedSha = $Sha256.Trim().ToUpperInvariant()
if ([string]::IsNullOrWhiteSpace($resolvedSha)) {
  $tempFile = Join-Path ([System.IO.Path]::GetTempPath()) "SysLoom-Setup-$cleanVersion-$([Guid]::NewGuid().ToString('N')).exe"
  try {
    Write-Host "Downloading installer from: $InstallerUrl" -ForegroundColor Cyan
    Invoke-WebRequest -Uri $InstallerUrl -OutFile $tempFile -UseBasicParsing
    $resolvedSha = (Get-FileHash -Path $tempFile -Algorithm SHA256).Hash.ToUpperInvariant()
    Write-Host "Computed SHA256: $resolvedSha" -ForegroundColor Green
  }
  finally {
    if (Test-Path $tempFile) {
      Remove-Item -Path $tempFile -Force -ErrorAction SilentlyContinue
    }
  }
}

if ($resolvedSha -notmatch '^[0-9A-F]{64}$') {
  throw "Invalid SHA256 hash '$resolvedSha'. Expected 64 hexadecimal characters."
}

if (-not (Test-Path $OutputRoot)) {
  New-Item -ItemType Directory -Path $OutputRoot -Force | Out-Null
}

$releaseDate = (Get-Date).ToUniversalTime().ToString("yyyy-MM-dd")
$packageId = "Alfart18.SysLoom"

$versionYaml = @"
# Created using scripts/winget-manifest.ps1
# yaml-language-server: `$schema=https://aka.ms/winget-manifest.version.1.6.0.schema.json

PackageIdentifier: $packageId
PackageVersion: $cleanVersion
DefaultLocale: en-US
ManifestType: version
ManifestVersion: 1.6.0
"@

$installerYaml = @"
# Created using scripts/winget-manifest.ps1
# yaml-language-server: `$schema=https://aka.ms/winget-manifest.installer.1.6.0.schema.json

PackageIdentifier: $packageId
PackageVersion: $cleanVersion
Platform:
- Windows.Desktop
InstallerType: nullsoft
Scope: user
InstallModes:
- interactive
- silent
- silentWithProgress
UpgradeBehavior: install
ReleaseDate: $releaseDate
Installers:
- Architecture: x64
  InstallerUrl: $InstallerUrl
  InstallerSha256: $resolvedSha
ManifestType: installer
ManifestVersion: 1.6.0
"@

$localeYaml = @"
# Created using scripts/winget-manifest.ps1
# yaml-language-server: `$schema=https://aka.ms/winget-manifest.defaultLocale.1.6.0.schema.json

PackageIdentifier: $packageId
PackageVersion: $cleanVersion
PackageLocale: en-US
Publisher: Arnold Alfaro (Alfart18)
PublisherUrl: https://github.com/Alfart18
PublisherSupportUrl: https://github.com/Alfart18/SysLoom/issues
PackageName: SysLoom
PackageUrl: https://github.com/Alfart18/SysLoom
License: MIT
LicenseUrl: https://github.com/Alfart18/SysLoom/blob/main/LICENSE
Copyright: Copyright (c) 2026 Arnold Alfaro (Alfart18)
ShortDescription: Open-source PC diagnostics, live telemetry, process/port control, drivers, and safe cleanup suite.
Description: SysLoom combines hardware diagnostics, live CPU/RAM/network telemetry, a floating Mini-HUD, PC Doctor one-click safe cleanup, startup manager, drivers audit, open ports inspector, and exportable reports in a local-first desktop app, web UI, and CLI.
Tags:
- diagnostics
- hardware
- system-monitor
- telemetry
- pc-cleaner
- electron
- open-source
ReleaseNotesUrl: https://github.com/Alfart18/SysLoom/releases/tag/v$cleanVersion
ManifestType: defaultLocale
ManifestVersion: 1.6.0
"@

$versionPath = Join-Path $OutputRoot "$packageId.yaml"
$installerPath = Join-Path $OutputRoot "$packageId.installer.yaml"
$localePath = Join-Path $OutputRoot "$packageId.locale.en-US.yaml"

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($versionPath, $versionYaml, $utf8NoBom)
[System.IO.File]::WriteAllText($installerPath, $installerYaml, $utf8NoBom)
[System.IO.File]::WriteAllText($localePath, $localeYaml, $utf8NoBom)

Write-Host ""
Write-Host "WinGet manifests generated successfully:" -ForegroundColor Green
Write-Host "  - $versionPath"
Write-Host "  - $installerPath"
Write-Host "  - $localePath"
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. winget validate --manifest `"$OutputRoot`""
Write-Host "  2. Copy manifests/a/Alfart18/SysLoom/$cleanVersion/ into a fork of microsoft/winget-pkgs and open a PR."
