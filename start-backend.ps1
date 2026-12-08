param([string]$MavenPath)
$ErrorActionPreference = 'Stop'

# Load local settings without printing credentials or changing machine-wide variables.
$settingsPath = Join-Path $PSScriptRoot '.env'
if (!(Test-Path -LiteralPath $settingsPath)) { throw 'Copy .env.example to .env and configure MySQL and JWT_SECRET first.' }
foreach ($line in Get-Content -LiteralPath $settingsPath) {
    if ($line -match '^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$') {
        [Environment]::SetEnvironmentVariable($matches[1], $matches[2].Trim().Trim('"').Trim("'"), 'Process')
    }
}
if (!$MavenPath) {
    $mavenCommand = Get-Command mvn.cmd -ErrorAction SilentlyContinue
    if ($mavenCommand) { $MavenPath = $mavenCommand.Source }
}
if (!$MavenPath) {
    $jetbrainsRoot = Join-Path $env:ProgramFiles 'JetBrains'
    if (Test-Path -LiteralPath $jetbrainsRoot) {
        $bundledMaven = Get-ChildItem -Path "$jetbrainsRoot/*/plugins/maven/lib/maven3/bin/mvn.cmd" -File | Select-Object -First 1
        if ($bundledMaven) { $MavenPath = $bundledMaven.FullName }
    }
}
if (!$MavenPath -or !(Test-Path -LiteralPath $MavenPath)) { throw 'Install Maven or provide -MavenPath with the full path to mvn.cmd.' }
Push-Location (Join-Path $PSScriptRoot 'backend')
try {
    & $MavenPath "-Dmaven.repo.local=$PSScriptRoot/.m2/repository" 'spring-boot:run'
    if ($LASTEXITCODE -ne 0) { throw "Backend stopped with exit code $LASTEXITCODE. Check the server log above." }
} finally { Pop-Location }
