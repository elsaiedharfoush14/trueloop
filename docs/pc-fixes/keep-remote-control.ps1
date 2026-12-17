# TrueLoop - keep Claude Remote Control alive on the site PC (SWRO M1)
# Run ONCE on the site PC, in PowerShell opened "as Administrator":
#   irm https://raw.githubusercontent.com/elsaiedharfoush14/trueloop/ccr-f1404d61-cls70b/docs/pc-fixes/keep-remote-control.ps1 | iex
# What it does:
#   1) PC never sleeps / hibernates on the charger, closing the lid does nothing on the charger.
#   2) Windows may not switch the network cards off to save power.
#   3) Shows which network carries the internet (PLC cable gateway / phone hotspot = the usual cause).
#   4) Installs a watchdog: waits for internet, (re)starts `claude remote-control` on the same session,
#      restarts it whenever it stops. If Remote Control is already running it stands by until that one stops. Starts with Windows (Startup folder) + desktop shortcut.
# Undo: delete the "Claude Remote Control (SWRO)" shortcuts from Startup and Desktop.

$Folder    = 'C:\SWRO_M1_Site'
$SessionId = 'session_01CG9YJGP4ydWuMN1LJUMUTu'
$ErrorActionPreference = 'Continue'

$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
  [Security.Principal.WindowsBuiltInRole]::Administrator)

Write-Host ''
Write-Host '== 1) Power: no sleep on the charger ==' -ForegroundColor Cyan
powercfg /change standby-timeout-ac 0
powercfg /change hibernate-timeout-ac 0
powercfg /setacvalueindex SCHEME_CURRENT SUB_BUTTONS LIDACTION 0 2>$null
powercfg /setactive SCHEME_CURRENT
Write-Host '   done (sleep = never, hibernate = never, lid = do nothing, all on AC only)'

Write-Host ''
Write-Host '== 2) Network cards: Windows may not turn them off ==' -ForegroundColor Cyan
if ($admin) {
  $pm = Get-CimInstance -Namespace root\wmi -ClassName MSPower_DeviceEnable -ErrorAction SilentlyContinue
  foreach ($a in (Get-NetAdapter -Physical -ErrorAction SilentlyContinue)) {
    $hit = $pm | Where-Object { $_.InstanceName -like "$($a.PnPDeviceID)*" }
    if ($hit) {
      $hit | Set-CimInstance -Property @{ Enable = $false } -ErrorAction SilentlyContinue
      Write-Host "   power-save OFF: $($a.Name)"
    } else {
      Write-Host "   no power-save setting: $($a.Name)"
    }
  }
  $prof = (netsh wlan show interfaces) -match '^\s+Profile\s+:' | ForEach-Object { ($_ -split ':', 2)[1].Trim() }
  foreach ($pf in $prof) { netsh wlan set profileparameter name="$pf" connectionmode=auto | Out-Null; Write-Host "   Wi-Fi '$pf': reconnect automatically" }
} else {
  Write-Warning 'Not Administrator: step 2 skipped. Close this window, open PowerShell "Run as administrator" and run the line again.'
}

Write-Host ''
Write-Host '== 3) Which network carries the internet ==' -ForegroundColor Cyan
$routes = @(Get-NetRoute -DestinationPrefix '0.0.0.0/0' -ErrorAction SilentlyContinue)
foreach ($r in $routes) {
  $a  = Get-NetAdapter -InterfaceIndex $r.ifIndex -ErrorAction SilentlyContinue
  $ip = Get-NetIPInterface -InterfaceIndex $r.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue
  $m  = $r.RouteMetric + $ip.InterfaceMetric
  Write-Host ("   {0,-28} gateway {1,-16} metric {2}" -f $a.Name, $r.NextHop, $m)
  if ($r.NextHop -eq '192.168.43.1' -or $r.NextHop -like '172.20.10.*') {
    Write-Warning "   '$($a.Name)' looks like a PHONE HOTSPOT. When the phone leaves or loses data, this PC loses Claude."
  }
}
$ssid = (netsh wlan show interfaces) -match '^\s+SSID\s+:' | ForEach-Object { ($_ -split ':', 2)[1].Trim() }
if ($ssid) { Write-Host "   Wi-Fi name: $ssid   <- if this is your phone, the PC needs its own internet (site router / 4G dongle)." }
if ($routes.Count -gt 1) {
  Write-Warning 'More than one gateway. The cable to the PLC must have NO gateway, otherwise Windows sends internet into the PLC cable.'
  Write-Host  '   Remove it from the PLC card only (put its name instead of PLC_CARD):'
  Write-Host  '   Remove-NetRoute -InterfaceAlias "PLC_CARD" -DestinationPrefix 0.0.0.0/0 -Confirm:$false' -ForegroundColor Yellow
}
if ($routes.Count -eq 0) { Write-Warning 'No internet gateway at all right now.' }

Write-Host ''
Write-Host '== 4) Watchdog for claude remote-control ==' -ForegroundColor Cyan
if (-not (Test-Path $Folder)) { New-Item -ItemType Directory -Path $Folder -Force | Out-Null }
$keep = Join-Path $Folder 'keep-remote.ps1'
$body = @'
# Keeps `claude remote-control` running on this folder. Made by keep-remote-control.ps1 (TrueLoop).
$Folder    = '__FOLDER__'
$SessionId = '__SID__'
$log = Join-Path $Folder 'remote-control.log'
Set-Location $Folder
$host.UI.RawUI.WindowTitle = 'Claude Remote Control (SWRO) - keep this window open'
function Online { try { $c = New-Object Net.Sockets.TcpClient; $t = $c.ConnectAsync('api.anthropic.com', 443); $ok = $t.Wait(5000) -and $c.Connected; $c.Close(); $ok } catch { $false } }
function OtherRC { @(Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -match '\sremote-control(\s|$|")' -and $_.CommandLine -notmatch 'keep-remote' }) }
function Log($m) { $s = "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')  $m"; Write-Host $s; Add-Content -Path $log -Value $s }
while ($true) {
  if ((OtherRC).Count -gt 0) { Log 'another Remote Control is running - standing by'; while ((OtherRC).Count -gt 0) { Start-Sleep -Seconds 15 }; Log 'it stopped - taking over' }
  if (-not (Online)) { Log 'no internet - waiting'; while (-not (Online)) { Start-Sleep -Seconds 10 }; Log 'internet back' }
  $tries = @(@('remote-control', '--continue'), @('remote-control', '--session-id', $SessionId), @('remote-control'))
  foreach ($a in $tries) {
    Log ("start: claude " + ($a -join ' '))
    $t0 = Get-Date
    & claude @a
    $secs = [int]((Get-Date) - $t0).TotalSeconds
    Log "stopped after $secs s (exit $LASTEXITCODE)"
    if ($secs -gt 60) { break }   # it ran properly, so restart the same way next round
  }
  Start-Sleep -Seconds 10
}
'@
$body = $body.Replace('__FOLDER__', $Folder).Replace('__SID__', $SessionId)
Set-Content -Path $keep -Value $body -Encoding UTF8
Write-Host "   written: $keep"

$ws   = New-Object -ComObject WScript.Shell
$name = 'Claude Remote Control (SWRO).lnk'
foreach ($dir in @([Environment]::GetFolderPath('Startup'), [Environment]::GetFolderPath('Desktop'))) {
  $l = $ws.CreateShortcut((Join-Path $dir $name))
  $l.TargetPath       = 'powershell.exe'
  $l.Arguments        = "-NoProfile -ExecutionPolicy Bypass -File `"$keep`""
  $l.WorkingDirectory = $Folder
  $l.WindowStyle      = 7
  $l.Save()
  Write-Host "   shortcut: $(Join-Path $dir $name)"
}

$watch = Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like '*keep-remote.ps1*' }
if ($watch) {
  Write-Host '   watchdog already running.' -ForegroundColor Green
} else {
  # start through Explorer so it lives on its own (not inside this window / a Claude tool call)
  Start-Process explorer.exe -ArgumentList ('"' + (Join-Path ([Environment]::GetFolderPath('Desktop')) $name) + '"')
  Write-Host '   watchdog started (minimized window). It stands by while Remote Control runs and restarts it when it stops.' -ForegroundColor Green
}
Write-Host ''
Write-Host 'Finished. Log of every drop/restart: ' (Join-Path $Folder 'remote-control.log') -ForegroundColor Green
