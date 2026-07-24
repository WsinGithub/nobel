[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [ValidateSet("data", "check", "prepare")]
    [string]$Command = "check",

    [string]$ArchivePath
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

$repoRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot ".."))
$webRoot = Join-Path $repoRoot "web"
$artifactRoot = Join-Path $repoRoot "artifacts"
$defaultArchive = Join-Path $artifactRoot "nobel-site-prepared.tar.gz"
$stopwatch = [Diagnostics.Stopwatch]::StartNew()

function Invoke-Checked {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Label,

        [Parameter(Mandatory = $true)]
        [string]$Executable,

        [Parameter(Mandatory = $true)]
        [string[]]$Arguments,

        [Parameter(Mandatory = $true)]
        [string]$WorkingDirectory
    )

    $stepTimer = [Diagnostics.Stopwatch]::StartNew()
    Write-Host "[Nobel] $Label"
    Push-Location $WorkingDirectory
    try {
        & $Executable @Arguments
        if ($LASTEXITCODE -ne 0) {
            throw "$Label failed with exit code $LASTEXITCODE."
        }
    }
    finally {
        Pop-Location
        $stepTimer.Stop()
    }
    Write-Host ("[Nobel] OK {0} ({1:N1}s)" -f $Label, $stepTimer.Elapsed.TotalSeconds)
}

function Resolve-Python {
    $python = Get-Command "python" -ErrorAction SilentlyContinue
    if ($python) {
        return $python.Source
    }

    $pythonLauncher = Get-Command "py" -ErrorAction SilentlyContinue
    if ($pythonLauncher) {
        return $pythonLauncher.Source
    }

    $userProfile = if ($env:USERPROFILE) {
        $env:USERPROFILE
    }
    else {
        [Environment]::GetFolderPath("UserProfile")
    }
    $bundledPython = Join-Path $userProfile ".cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe"
    if (Test-Path -LiteralPath $bundledPython -PathType Leaf) {
        return $bundledPython
    }

    throw "Python was not found on PATH."
}

function Resolve-Executable {
    param([Parameter(Mandatory = $true)][string]$Name)

    $commandInfo = Get-Command $Name -ErrorAction SilentlyContinue
    if (-not $commandInfo) {
        throw "$Name was not found on PATH."
    }
    return $commandInfo.Source
}

function Resolve-Node {
    $node = Get-Command "node" -ErrorAction SilentlyContinue
    if ($node) {
        return $node.Source
    }

    $userProfile = if ($env:USERPROFILE) {
        $env:USERPROFILE
    }
    else {
        [Environment]::GetFolderPath("UserProfile")
    }
    $bundledNode = Join-Path $userProfile ".cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe"
    if (Test-Path -LiteralPath $bundledNode -PathType Leaf) {
        return $bundledNode
    }

    throw "Node.js was not found on PATH."
}

function Build-WebData {
    $python = Resolve-Python
    $pythonArgs = @("scripts/build_web_data.py")
    if ([IO.Path]::GetFileNameWithoutExtension($python) -eq "py") {
        $pythonArgs = @("-3") + $pythonArgs
    }
    Invoke-Checked "Generate catalog and prize assets" $python $pythonArgs $repoRoot
}

function Validate-Data {
    $python = Resolve-Python
    $pythonArgs = @("scripts/validate.py")
    if ([IO.Path]::GetFileNameWithoutExtension($python) -eq "py") {
        $pythonArgs = @("-3") + $pythonArgs
    }
    Invoke-Checked "Validate canonical prize data" $python $pythonArgs $repoRoot
}

function Build-And-Test-Web {
    $node = Resolve-Node
    $vinext = Join-Path $webRoot "node_modules/vinext/dist/cli.js"
    if (-not (Test-Path -LiteralPath $vinext -PathType Leaf)) {
        throw "Web dependencies are missing. Install them before running check or prepare."
    }
    Invoke-Checked "Build Web App" $node @($vinext, "build") $webRoot
    Invoke-Checked "Test rendered HTML" $node @(
        "--test",
        "tests/rendered-html.test.mjs"
    ) $webRoot
}

function New-DeploymentArchive {
    param([Parameter(Mandatory = $true)][string]$Destination)

    $serverEntry = Join-Path $webRoot "dist/server/index.js"
    $hostingConfig = Join-Path $webRoot ".openai/hosting.json"
    if (-not (Test-Path -LiteralPath $serverEntry -PathType Leaf)) {
        throw "Missing web/dist/server/index.js. Run the build first."
    }
    if (-not (Test-Path -LiteralPath $hostingConfig -PathType Leaf)) {
        throw "Missing web/.openai/hosting.json."
    }

    $tar = Resolve-Executable "tar"
    $destinationFull = [IO.Path]::GetFullPath($Destination)
    $destinationDirectory = Split-Path -Parent $destinationFull
    New-Item -ItemType Directory -Force -Path $destinationDirectory | Out-Null

    $tempRoot = [IO.Path]::GetFullPath([IO.Path]::GetTempPath())
    $stage = Join-Path $tempRoot ("nobel-site-" + [Guid]::NewGuid().ToString("N"))
    $stageFull = [IO.Path]::GetFullPath($stage)
    if (
        -not $stageFull.StartsWith($tempRoot, [StringComparison]::OrdinalIgnoreCase) -or
        -not ([IO.Path]::GetFileName($stageFull)).StartsWith(
            "nobel-site-",
            [StringComparison]::Ordinal
        )
    ) {
        throw "Refusing to create an unsafe staging directory."
    }

    try {
        $stageDist = Join-Path $stageFull "dist"
        $stageMetadata = Join-Path $stageDist ".openai"
        New-Item -ItemType Directory -Force -Path $stageFull | Out-Null
        Copy-Item -LiteralPath (Join-Path $webRoot "dist") -Destination $stageFull -Recurse
        New-Item -ItemType Directory -Force -Path $stageMetadata | Out-Null
        Copy-Item -LiteralPath $hostingConfig -Destination $stageMetadata

        $drizzle = Join-Path $webRoot "drizzle"
        if (Test-Path -LiteralPath $drizzle -PathType Container) {
            Copy-Item -LiteralPath $drizzle -Destination (Join-Path $stageMetadata "drizzle") -Recurse
        }

        if (Test-Path -LiteralPath $destinationFull -PathType Leaf) {
            Remove-Item -LiteralPath $destinationFull
        }
        Invoke-Checked "Package deployment archive" $tar @(
            "-C",
            $stageFull,
            "-czf",
            $destinationFull,
            "dist"
        ) $repoRoot

        $entries = & $tar "-tzf" $destinationFull
        if ($LASTEXITCODE -ne 0) {
            throw "Unable to verify deployment archive."
        }
        if ($entries -notcontains "dist/server/index.js") {
            throw "Deployment archive is missing dist/server/index.js."
        }
        if ($entries -notcontains "dist/.openai/hosting.json") {
            throw "Deployment archive is missing dist/.openai/hosting.json."
        }
    }
    finally {
        if (
            (Test-Path -LiteralPath $stageFull -PathType Container) -and
            $stageFull.StartsWith($tempRoot, [StringComparison]::OrdinalIgnoreCase) -and
            ([IO.Path]::GetFileName($stageFull)).StartsWith(
                "nobel-site-",
                [StringComparison]::Ordinal
            )
        ) {
            Remove-Item -LiteralPath $stageFull -Recurse -Force
        }
    }

    return $destinationFull
}

try {
    switch ($Command) {
        "data" {
            Build-WebData
        }
        "check" {
            Validate-Data
            Build-WebData
            Build-And-Test-Web
        }
        "prepare" {
            Validate-Data
            Build-WebData
            Build-And-Test-Web
            $archive = if ($ArchivePath) {
                [IO.Path]::GetFullPath(
                    $(if ([IO.Path]::IsPathRooted($ArchivePath)) {
                        $ArchivePath
                    }
                    else {
                        Join-Path $repoRoot $ArchivePath
                    })
                )
            }
            else {
                $defaultArchive
            }
            $preparedArchive = New-DeploymentArchive $archive
            Write-Host "[Nobel] Archive: $preparedArchive"
        }
    }

    $stopwatch.Stop()
    Write-Host ("[Nobel] SUCCESS command={0} elapsed={1:N1}s" -f $Command, $stopwatch.Elapsed.TotalSeconds)
}
catch {
    $stopwatch.Stop()
    Write-Error ("[Nobel] FAILED command={0} elapsed={1:N1}s: {2}" -f $Command, $stopwatch.Elapsed.TotalSeconds, $_.Exception.Message)
    exit 1
}
