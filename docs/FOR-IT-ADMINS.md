# SysLoom for IT Administrators

Enterprise deployment, automation, integrity verification, and security posture guide for **SysLoom v2.4.0**.

> **Scope:** SysLoom is an MIT-licensed, local-first PC diagnostics and telemetry suite with zero external tracking. It can be deployed silently across Windows workstations, run portably from USB/network shares, or executed headlessly for automated inventory collection.

---

## 1. Silent & Portable Deployment (Windows)

SysLoom publishes two 64-bit Windows artifacts on **[GitHub Releases](https://github.com/Alfart18/SysLoom/releases/latest)**:

| Artifact | Use Case | Privileges |
| :--- | :--- | :--- |
| `SysLoom-Setup-x.x.x.exe` | Managed workstation install (Start Menu + Desktop shortcuts) | Per-user default (`perMachine: false`); no elevation required |
| `SysLoom-Portable-x.x.x.exe` | Helpdesk USB kits, incident response, air-gapped hosts | No installation; runs in place |

### Silent NSIS Install

Standard NSIS switches are supported (`/` flags are case-sensitive):

```powershell
# Silent per-user installation (no wizard UI)
.\SysLoom-Setup-2.4.0.exe /S

# Silent install to a custom directory (must be the LAST parameter, no quotes around path)
.\SysLoom-Setup-2.4.0.exe /S /D=C:\Tools\SysLoom
```

Verify installation exit code in deployment scripts (SCCM / Intune / PDQ):

```powershell
$proc = Start-Process -FilePath ".\SysLoom-Setup-2.4.0.exe" -ArgumentList "/S" -Wait -PassThru
if ($proc.ExitCode -ne 0) {
    throw "SysLoom silent installation failed with exit code $($proc.ExitCode)"
}
```

### Silent Uninstall

```powershell
# Default per-user install location
"$env:LOCALAPPDATA\Programs\SysLoom\Uninstall SysLoom.exe" /S
```

### Portable Deployment

Copy `SysLoom-Portable-x.x.x.exe` to a read-only tools share or technician USB drive. No Node.js runtime, registry entries, or Start Menu modifications are required.

### Cross-Platform Assets

- **Linux (x64):** `SysLoom-x.x.x.AppImage` (`chmod +x SysLoom-*.AppImage`)
- **macOS (arm64 / x64):** `SysLoom-x.x.x.dmg`

---

## 2. WinGet Deployment & SHA256 Verification

### WinGet (Windows Package Manager)

> **Note:** The `Alfart18.SysLoom` manifest generator is included in the repository; the command below applies once the submission is merged into `microsoft/winget-pkgs`. Until then, deploy the release `.exe` directly from GitHub Releases.

```powershell
winget install --id Alfart18.SysLoom --silent --accept-package-agreements --accept-source-agreements
```

### Verify Release Integrity (SHA256)

Always verify downloaded installers against the checksum published with each GitHub Release before distributing internally.

**PowerShell:**
```powershell
Get-FileHash -Path ".\SysLoom-Setup-2.4.0.exe" -Algorithm SHA256
```

**CMD (`certutil`):**
```cmd
certutil -hashfile SysLoom-Setup-2.4.0.exe SHA256
```

**Linux / macOS:**
```bash
sha256sum SysLoom-2.4.0.AppImage
shasum -a 256 SysLoom-2.4.0.dmg
```

---

## 3. Automated Inventory Export (CLI)

When running from source or on hosts with **Node.js 18+**, `bin/sysloom.js` provides headless report generation without launching a browser or GUI window.

### Supported Export Formats

```bash
# JSON (recommended for CMDB / SIEM / automated parsing)
node bin/sysloom.js --export json --out C:\Reports\host-inventory.json

# CSV (Excel / spreadsheet ingestion)
node bin/sysloom.js --export csv --out C:\Reports\host-inventory.csv

# Markdown (ticketing systems / wiki documentation)
node bin/sysloom.js --export md --out C:\Reports\host-inventory.md
```

### Scheduled Task Example (Windows Task Scheduler)

Create a weekly automated inventory export using `schtasks` (run from an elevated prompt if scheduling as `SYSTEM` or writing to a restricted path):

```powershell
# Wrapper script: C:\Scripts\export-sysloom.ps1
$outDir = "C:\Reports\SysLoom"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$file = Join-Path $outDir "$env:COMPUTERNAME-$(Get-Date -Format 'yyyy-MM-dd').json"
& node "C:\Tools\SysLoom\bin\sysloom.js" --export json --out $file
```

```cmd
schtasks /Create /TN "SysLoom Weekly Inventory" ^
  /TR "powershell.exe -NoProfile -ExecutionPolicy Bypass -File C:\Scripts\export-sysloom.ps1" ^
  /SC WEEKLY /D MON /ST 08:00 /RL LIMITED /F
```

### Headless Web Server Mode (Optional)

If you need to inspect a workstation via browser without auto-launching a tab:

```bash
node bin/sysloom.js --web --port 4000 --no-open
```

If port `4000` is occupied, SysLoom automatically discovers the next free port.

---

## 4. Security & Privacy Posture

SysLoom is designed for strict compliance environments where outbound telemetry and arbitrary command execution are unacceptable.

| Control | Behavior |
| :--- | :--- |
| **Network Binding** | Binds strictly to **`127.0.0.1`** (loopback only) by default. Not reachable from LAN unless an administrator explicitly sets `HOST=0.0.0.0`. |
| **External Telemetry** | **None.** Zero analytics, zero crash reporting, zero advertising SDKs, and zero background phone-home calls. Hardware inventory and snapshots remain strictly local. |
| **Allowlisted File Operations** | The Safe Cleaner, Large Files reveal action, and PC Doctor fixes operate exclusively on **server-side allowlists and validated entries**—arbitrary filesystem paths sent by clients are rejected. |
| **Opaque Server IDs** | Program uninstallers, startup toggles, and Winget upgrade actions reference opaque server-generated IDs rather than raw shell strings or registry commands. |
| **Critical Process Protection** | Kernel, OS-critical, and SysLoom's own processes are explicitly blocked from termination via `/api/procesos/kill` or the Mini-HUD. |
| **Optional Read-Only Usage** | SysLoom can be operated strictly in read-only mode (diagnostics, live telemetry, snapshots, and `--export json\|csv\|md`). No system modification occurs unless a user explicitly confirms a clean, toggle, stop, upgrade, or PC Doctor action. |
| **Update Checks** | Manual/on-demand GitHub Releases version check (`GET /api/update-check`). Safe to block via firewall/proxy in air-gapped networks—all local diagnostics continue to work normally. |
| **Open Source Auditing** | Full source code is auditable under the **[MIT License](../LICENSE)** with zero obfuscated binaries or closed-source native drivers. |

---

## 5. Support & Feedback

- **Bug Reports & Feature Requests:** [GitHub Issues](https://github.com/Alfart18/SysLoom/issues)
- **Release History:** [CHANGELOG.md](../CHANGELOG.md)
- **Main Documentation:** [README.md](../README.md)
