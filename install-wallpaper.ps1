$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$srcDir = Join-Path $repoRoot 'wallpaper'

function Find-WallpaperEngineRoot {
  $reg = Get-ItemProperty -Path 'HKCU:\Software\WallpaperEngine' -ErrorAction SilentlyContinue
  if ($reg -and $reg.installPath -and (Test-Path $reg.installPath)) {
    return Split-Path -Parent $reg.installPath
  }
  $candidates = @(
    'E:\SteamLibrary\steamapps\common\wallpaper_engine',
    'D:\SteamLibrary\steamapps\common\wallpaper_engine',
    'D:\Steam\steamapps\common\wallpaper_engine',
    'C:\Program Files (x86)\Steam\steamapps\common\wallpaper_engine'
  )
  foreach ($candidate in $candidates) {
    if (Test-Path (Join-Path $candidate 'wallpaper64.exe')) {
      return $candidate
    }
  }
  throw 'Could not locate Wallpaper Engine installation directory.'
}

$weRoot = Find-WallpaperEngineRoot
$myProjects = Join-Path $weRoot 'projects\myprojects'
$targetDir = Join-Path $myProjects 'HALOFLUX'
if (-not (Test-Path $myProjects)) {
  New-Item -ItemType Directory -Path $myProjects -Force | Out-Null
}
if (-not (Test-Path $targetDir)) {
  New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
}

Copy-Item -Path (Join-Path $srcDir '*') -Destination $targetDir -Recurse -Force
Copy-Item -LiteralPath (Join-Path $repoRoot 'LICENSE') -Destination $targetDir -Force
Write-Output "Installed wallpaper files to: $targetDir"

$telemetryScript = Join-Path $targetDir 'magpie-telemetry.mjs'
$vbsLauncher = Join-Path $targetDir 'start-telemetry.vbs'

$runKey = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'
$runValue = "wscript.exe `"$vbsLauncher`""
Set-ItemProperty -Path $runKey -Name 'HALOFLUX_MagpieTelemetry' -Value $runValue
Write-Output "Registered logon autostart: HALOFLUX_MagpieTelemetry -> $runValue"

$existingNode = Get-CimInstance Win32_Process -ErrorAction SilentlyContinue |
  Where-Object { $_.Name -eq 'node.exe' -and $_.CommandLine -like '*magpie-telemetry.mjs*' }
foreach ($proc in $existingNode) {
  Stop-Process -Id $proc.ProcessId -Force -ErrorAction SilentlyContinue
}

$nodePath = (Get-Command node -ErrorAction Stop).Source
Start-Process -FilePath $nodePath -ArgumentList @("`"$telemetryScript`"") -WorkingDirectory $targetDir -WindowStyle Hidden
Start-Sleep -Seconds 2

$health = Invoke-RestMethod -Uri 'http://127.0.0.1:17425/api/magpie/stats' -TimeoutSec 5
Write-Output ("Telemetry online: requestsToday=$($health.today.requests), tokensToday=$($health.today.total), models=$($health.models.Count)")

$weExe = Join-Path $weRoot 'wallpaper64.exe'
$projFile = Join-Path $targetDir 'project.json'
if (Test-Path $weExe) {
  & $weExe -control openWallpaper -file $projFile
  Write-Output "Applied wallpaper in Wallpaper Engine: $projFile"
}
