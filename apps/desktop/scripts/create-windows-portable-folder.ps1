$ErrorActionPreference = 'Stop'

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$AppDir = Resolve-Path -LiteralPath (Join-Path $ScriptDir '..')
$DistDir = Join-Path $AppDir 'dist'
$PackageJson = Get-Content -LiteralPath (Join-Path $AppDir 'package.json') -Raw | ConvertFrom-Json
$Version = $PackageJson.version
$WinUnpackedDir = Join-Path $DistDir 'win-unpacked'
$PortableDir = Join-Path $DistDir 'VidBee-portable'
$ProgramDir = Join-Path $PortableDir 'Program'
$ZipPath = Join-Path $DistDir "vidbee-$Version-windows-portable.zip"
$LauncherSource = Join-Path $ScriptDir 'VidBeeLauncher.cs'
$LauncherOutput = Join-Path $PortableDir 'VidBee.exe'
$PortableMarker = Join-Path $PortableDir 'portable'
$IconPath = Join-Path $AppDir 'build\icon.ico'

if (-not (Test-Path -LiteralPath $WinUnpackedDir)) {
  throw "Missing win-unpacked build output: $WinUnpackedDir"
}

if (-not (Test-Path -LiteralPath $LauncherSource)) {
  throw "Missing launcher source: $LauncherSource"
}

Remove-Item -LiteralPath $PortableDir -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath $ZipPath -Force -ErrorAction SilentlyContinue

New-Item -ItemType Directory -Path $ProgramDir -Force | Out-Null
Copy-Item -Path (Join-Path $WinUnpackedDir '*') -Destination $ProgramDir -Recurse -Force

# Create portable marker file at root
[System.IO.File]::WriteAllText($PortableMarker, '', [System.Text.UTF8Encoding]::new($false))

# Create Data directory layout (all user files live inside Data)
$DataDir = Join-Path $PortableDir 'Data'
$HomeDir = Join-Path $DataDir 'Home'
$LauncherDirs = @(
  (Join-Path $DataDir 'Roaming'),
  (Join-Path $DataDir 'Local'),
  (Join-Path $DataDir 'UserData'),
  (Join-Path $DataDir 'SessionData'),
  $HomeDir,
  (Join-Path $HomeDir 'Desktop'),
  (Join-Path $HomeDir 'Documents'),
  (Join-Path $HomeDir 'Downloads'),
  (Join-Path $HomeDir 'Music'),
  (Join-Path $HomeDir 'Pictures'),
  (Join-Path $HomeDir 'Videos'),
  (Join-Path $DataDir 'Cache'),
  (Join-Path $DataDir 'Config'),
  (Join-Path $DataDir 'LocalShare'),
  (Join-Path $DataDir 'Deno'),
  (Join-Path $DataDir 'Logs'),
  (Join-Path $DataDir 'CrashDumps'),
  (Join-Path $DataDir 'Temp'),
  (Join-Path $DataDir 'Downloads')
)

foreach ($dir in $LauncherDirs) {
  New-Item -ItemType Directory -Path $dir -Force | Out-Null
}

# Locate built-in C# compiler (csc.exe)
$CscCandidates = @(
  (Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'),
  (Join-Path $env:WINDIR 'Microsoft.NET\Framework\v4.0.30319\csc.exe')
)
$CscPath = $CscCandidates | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1

if (-not $CscPath) {
  throw "Could not find csc.exe (.NET Framework 4.x compiler) to build VidBee.exe launcher."
}

$CscArgs = @(
  '/nologo',
  '/target:winexe',
  '/optimize+',
  '/r:System.Windows.Forms.dll',
  "/out:$LauncherOutput"
)

if (Test-Path -LiteralPath $IconPath) {
  $CscArgs += "/win32icon:$IconPath"
}

$CscArgs += $LauncherSource

Write-Host "Compiling native launcher with $CscPath ..."
& $CscPath @CscArgs
if ($LASTEXITCODE -ne 0) {
  throw "Failed to compile VidBee.exe launcher (exit code $LASTEXITCODE)"
}

$RequiredFiles = @(
  'VidBee.exe',
  'portable',
  'Program\vidbee.exe',
  'Program\resources\app.asar'
)

foreach ($relativePath in $RequiredFiles) {
  $candidate = Join-Path $PortableDir $relativePath
  if (-not (Test-Path -LiteralPath $candidate)) {
    throw "Missing portable folder file: $relativePath"
  }
}

Compress-Archive -LiteralPath $PortableDir -DestinationPath $ZipPath -CompressionLevel Optimal -Force
Write-Host "Created Windows portable folder archive: $ZipPath"
