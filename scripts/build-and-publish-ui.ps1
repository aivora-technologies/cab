[CmdletBinding()]
param(
    [string]$ApiUrl = "https://api.cab.campus24by7.com",
    [string]$AppEnv = "production"
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"
$RootDir = Split-Path -Parent $PSScriptRoot
$FrontendDir = Join-Path $RootDir "frontend"
$PublishDir = Join-Path $RootDir "publish"
$FrontendPublishDir = Join-Path $PublishDir "frontend"
$ZipPath = Join-Path $PublishDir "RideCloud-UI-Production.zip"

Write-Host "Building RideCloud UI for Plesk ($AppEnv -> $ApiUrl)..." -ForegroundColor Cyan

# 1. Inject runtime env-config.js
$envConfigPath = Join-Path $FrontendDir "public\env-config.js"
$envJs = @"
// Runtime Environment Configuration for RideCloud UI
window.__ENV__ = {
  NEXT_PUBLIC_API_URL: '$ApiUrl',
  NEXT_PUBLIC_APP_ENV: '$AppEnv',
  NEXT_PUBLIC_APP_NAME: 'RideCloud',
  NEXT_PUBLIC_APP_VERSION: '1.0.0'
};
"@
Set-Content -Path $envConfigPath -Value $envJs -Encoding UTF8

# 2. Clean previous .next & out
$nextDir = Join-Path $FrontendDir ".next"
$outDir = Join-Path $FrontendDir "out"
if (Test-Path $nextDir) { Remove-Item $nextDir -Recurse -Force }
if (Test-Path $outDir) { Remove-Item $outDir -Recurse -Force }

# 3. Run Next.js static export build directly via node (safe with '&' in paths)
$env:NEXT_PUBLIC_API_URL = $ApiUrl
$env:NEXT_PUBLIC_APP_ENV = $AppEnv
Push-Location $FrontendDir
try {
    & node "node_modules/next/dist/bin/next" build
    if ($LASTEXITCODE -ne 0) {
        throw "Next.js build failed with exit code $LASTEXITCODE"
    }
} finally {
    Pop-Location
}

if (-not (Test-Path $outDir)) {
    throw "Static export directory '$outDir' was not generated."
}

# 4. Copy to publish/frontend and compress to publish/RideCloud-UI-Production.zip
if (-not (Test-Path $PublishDir)) { New-Item -ItemType Directory -Path $PublishDir -Force | Out-Null }
if (Test-Path $FrontendPublishDir) { Remove-Item $FrontendPublishDir -Recurse -Force }
Copy-Item -Path $outDir -Destination $FrontendPublishDir -Recurse -Force

if (Test-Path $ZipPath) { Remove-Item $ZipPath -Force }
Compress-Archive -Path "$outDir\*" -DestinationPath $ZipPath -Force

$sizeMb = "{0:N2} MB" -f ((Get-Item $ZipPath).Length / 1MB)
Write-Host "Done! Created $ZipPath ($sizeMb)" -ForegroundColor Green
