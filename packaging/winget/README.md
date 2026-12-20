# WinGet Packaging (`Alfart18.SysLoom`)

This folder stores the helper documentation and generated manifests for publishing **SysLoom** to [microsoft/winget-pkgs](https://github.com/microsoft/winget-pkgs).

## 1. Wait for the GitHub Release

Push the release tag (e.g. `v2.4.0`) and wait until the **Build & Release Cross-Platform Installers** workflow finishes publishing:

```text
https://github.com/Alfart18/SysLoom/releases/download/v2.4.0/SysLoom-Setup-2.4.0.exe
```

## 2. Generate the Manifests

Run the PowerShell script from the repository root to download the published installer, compute its SHA256 hash, and write the three WinGet YAML files:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/winget-manifest.ps1 -Version 2.4.0
```

If you already know the SHA256 hash (or downloaded the file separately):

```powershell
Get-FileHash .\SysLoom-Setup-2.4.0.exe -Algorithm SHA256
powershell -ExecutionPolicy Bypass -File scripts/winget-manifest.ps1 -Version 2.4.0 -Sha256 <64-CHAR-HEX>
```

Generated files are placed in:

```text
packaging/winget/manifests/a/Alfart18/SysLoom/2.4.0/
  ├── Alfart18.SysLoom.yaml
  ├── Alfart18.SysLoom.installer.yaml
  └── Alfart18.SysLoom.locale.en-US.yaml
```

## 3. Validate Locally

```powershell
winget validate --manifest packaging\winget\manifests\a\Alfart18\SysLoom\2.4.0
```

Optional local install test:

```powershell
winget settings --enable LocalManifestFiles
winget install --manifest packaging\winget\manifests\a\Alfart18\SysLoom\2.4.0
```

## 4. Submit PR to `microsoft/winget-pkgs`

1. Fork `https://github.com/microsoft/winget-pkgs` and create a branch (e.g. `add-sysloom-2.4.0`).
2. Copy `manifests/a/Alfart18/SysLoom/2.4.0/` into the same relative path in your fork.
3. Commit and open a Pull Request titled `New version: Alfart18.SysLoom version 2.4.0`.
4. Wait for the automated WinGet validation checks to pass.
