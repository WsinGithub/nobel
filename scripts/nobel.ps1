[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [ValidateSet(
        "dev",
        "local-start",
        "local-status",
        "local-stop",
        "data",
        "content-check",
        "content-build",
        "audit",
        "curate-report",
        "overview-images",
        "overview-image-apply",
        "check",
        "prepare",
        "sites-source"
    )]
    [string]$Command = "check",

    [Parameter(Position = 1)]
    [string]$InputPath,

    [string]$ArchivePath
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

$repoRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot ".."))
$webRoot = Join-Path $repoRoot "web"
$artifactRoot = Join-Path $repoRoot "artifacts"
$defaultArchive = Join-Path $artifactRoot "nobel-site-prepared.tar.gz"
$localStateRoot = Join-Path $repoRoot "tmp/local-dev"
$localStatePath = Join-Path $localStateRoot "state.json"
$localUrl = "http://localhost:3000/"
$repoHasher = [Security.Cryptography.SHA256]::Create()
try {
    $repoHashBytes = $repoHasher.ComputeHash(
        [Text.Encoding]::UTF8.GetBytes($repoRoot.ToLowerInvariant())
    )
}
finally {
    $repoHasher.Dispose()
}
$repoHash = ([BitConverter]::ToString($repoHashBytes)).Replace("-", "").Substring(0, 16)
$buildMutexName = "Local\NobelResearchAtlas-$repoHash"
$stopwatch = [Diagnostics.Stopwatch]::StartNew()
$suppressSuccessMessage = $false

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

function Invoke-WithBuildLock {
    param(
        [Parameter(Mandatory = $true)]
        [string]$CommandName,

        [Parameter(Mandatory = $true)]
        [scriptblock]$Action,

        [int]$TimeoutSeconds = 5
    )

    $createdNew = $false
    $mutex = [Threading.Mutex]::new($false, $buildMutexName, [ref]$createdNew)
    $acquired = $false

    try {
        try {
            $acquired = $mutex.WaitOne(0)
        }
        catch [Threading.AbandonedMutexException] {
            $acquired = $true
        }

        if (-not $acquired) {
            Write-Host "[Nobel] WAITING command=$CommandName; another write/build workflow is running"
            try {
                $acquired = $mutex.WaitOne([TimeSpan]::FromSeconds($TimeoutSeconds))
            }
            catch [Threading.AbandonedMutexException] {
                $acquired = $true
            }
        }

        if (-not $acquired) {
            Write-Host "[Nobel] BUSY command=$CommandName; another write/build workflow is still running"
            throw "Another Nobel write/build workflow is still running after $TimeoutSeconds seconds. Stop or wait for that command; do not delete Vite temporary files."
        }

        & $Action
    }
    finally {
        if ($acquired) {
            $mutex.ReleaseMutex()
        }
        $mutex.Dispose()
    }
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

function Invoke-PythonTool {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Label,

        [Parameter(Mandatory = $true)]
        [string]$ScriptPath,

        [string[]]$Arguments = @(),

        [switch]$RawOutput
    )

    $python = Resolve-Python
    $pythonArgs = @("-B", $ScriptPath) + @($Arguments)
    if ([IO.Path]::GetFileNameWithoutExtension($python) -eq "py") {
        $pythonArgs = @("-3") + $pythonArgs
    }
    if (-not $RawOutput) {
        Invoke-Checked $Label $python $pythonArgs $repoRoot
        return
    }

    Push-Location $repoRoot
    try {
        & $python @pythonArgs
        if ($LASTEXITCODE -ne 0) {
            throw "$Label failed with exit code $LASTEXITCODE."
        }
    }
    finally {
        Pop-Location
    }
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
    Invoke-PythonTool `
        "Generate catalog and prize assets" `
        "scripts/build_web_data.py"
    Build-ArticleContent
}

function Build-ArticleContent {
    param([switch]$CheckOnly)

    $node = Resolve-Node
    $scriptPath = Join-Path $webRoot "scripts/build-article-data.mjs"
    if (-not (Test-Path -LiteralPath $scriptPath -PathType Leaf)) {
        throw "Missing Web article compiler: $scriptPath"
    }
    $arguments = @($scriptPath)
    if ($CheckOnly) {
        $arguments += "--check"
    }
    Invoke-Checked `
        $(if ($CheckOnly) {
            "Validate article content contract"
        }
        else {
            "Generate article content and backlinks"
        }) `
        $node `
        $arguments `
        $repoRoot
}

function Validate-Data {
    Invoke-PythonTool "Validate canonical prize data" "scripts/validate.py"
}

function Show-CorpusCoverage {
    Invoke-PythonTool `
        "Report canonical corpus coverage" `
        "scripts/report_coverage.py"
}

function Show-CurateReport {
    if (-not $InputPath) {
        throw "curate-report requires a prize id such as physics/2025."
    }
    $script:suppressSuccessMessage = $true
    Invoke-PythonTool `
        "Build target curation report" `
        "scripts/curate_report.py" `
        @($InputPath) `
        -RawOutput
}

function Show-OverviewImages {
    if (-not $InputPath) {
        throw "overview-images requires a prize id or saved official HTML path."
    }

    $script:suppressSuccessMessage = $true
    Invoke-PythonTool `
        "List official page figure candidates" `
        ".agents/skills/nobel-select-overview-image/scripts/list_popular_images.py" `
        @($InputPath) `
        -RawOutput
}

function Apply-OverviewImage {
    if (-not $InputPath) {
        throw "overview-image-apply requires a decision JSON path."
    }
    $script:suppressSuccessMessage = $true
    Invoke-PythonTool `
        "Apply selected overview image" `
        ".agents/skills/nobel-select-overview-image/scripts/apply_overview_image.py" `
        @($InputPath) `
        -RawOutput
}

function Test-WorkflowScripts {
    Invoke-PythonTool `
        "Test repository workflow helpers" `
        "-m" `
        @("unittest", "discover", "-s", "scripts/tests", "-p", "test_*.py")
    Invoke-PythonTool `
        "Test overview-image helpers" `
        "-m" `
        @(
            "unittest",
            "discover",
            "-s",
            ".agents/skills/nobel-select-overview-image/tests",
            "-p",
            "test_*.py"
        )
}

function Build-And-Test-Web {
    $node = Resolve-Node
    $vinext = Join-Path $webRoot "node_modules/vinext/dist/cli.js"
    $eslint = Join-Path $webRoot "node_modules/eslint/bin/eslint.js"
    if (-not (Test-Path -LiteralPath $vinext -PathType Leaf)) {
        throw "Web dependencies are missing. Install them before running check or prepare."
    }
    if (-not (Test-Path -LiteralPath $eslint -PathType Leaf)) {
        throw "Web lint dependencies are missing. Install them before running check or prepare."
    }
    Invoke-Checked "Lint Web App" $node @(
        $eslint,
        ".",
        "--ignore-pattern",
        "dist",
        "--ignore-pattern",
        ".next"
    ) $webRoot
    Invoke-Checked "Build Web App" $node @($vinext, "build") $webRoot
    Invoke-Checked "Test rendered HTML" $node @(
        "--test",
        "tests/rendered-html.test.mjs"
    ) $webRoot
    Invoke-Checked "Test Web catalog contract" $node @(
        "--test",
        "tests/catalog-contract.test.mjs"
    ) $webRoot
    Invoke-Checked "Test article content compiler" $node @(
        "--test",
        "tests/article-content-compiler.test.mjs"
    ) $webRoot
}

function Start-WebDev {
    Invoke-WithBuildLock "dev-data" {
        Build-WebData
    }

    $node = Resolve-Node
    $vinext = Join-Path $webRoot "node_modules/vinext/dist/cli.js"
    if (-not (Test-Path -LiteralPath $vinext -PathType Leaf)) {
        throw "Web dependencies are missing. Install them before running dev."
    }

    Write-Host "[Nobel] Starting local Web App with hot reload"
    Write-Host "[Nobel] Press Ctrl+C to stop"
    Push-Location $webRoot
    try {
        & $node $vinext "dev"
        if ($LASTEXITCODE -ne 0) {
            throw "Local Web App failed with exit code $LASTEXITCODE."
        }
    }
    finally {
        Pop-Location
    }
}

function Test-LocalWeb {
    try {
        $response = Invoke-WebRequest -Uri $localUrl -UseBasicParsing -TimeoutSec 2
        return $response.StatusCode -eq 200
    }
    catch {
        return $false
    }
}

function Get-LocalState {
    if (-not (Test-Path -LiteralPath $localStatePath -PathType Leaf)) {
        return $null
    }
    try {
        return Get-Content -LiteralPath $localStatePath -Raw | ConvertFrom-Json
    }
    catch {
        return $null
    }
}

function Stop-ManagedLocalProcess {
    param([Parameter(Mandatory = $true)][Diagnostics.Process]$Process)

    if ($env:OS -eq "Windows_NT") {
        $taskkill = Get-Command "taskkill.exe" -ErrorAction SilentlyContinue
        if ($taskkill) {
            & $taskkill.Source "/PID" ([string]$Process.Id) "/T" "/F" 2>$null | Out-Null
            if ($LASTEXITCODE -eq 0 -or $Process.HasExited) {
                return
            }
        }
    }

    Stop-Process -Id $Process.Id -Force -ErrorAction SilentlyContinue
}

function Show-LocalStatus {
    if (Test-LocalWeb) {
        $state = Get-LocalState
        $management = if ($state) { "managed" } else { "unmanaged" }
        Write-Host "[Nobel] RUNNING url=$localUrl mode=$management"
    }
    else {
        Write-Host "[Nobel] STOPPED url=$localUrl"
    }
}

function Start-LocalWeb {
    Build-WebData

    if (Test-LocalWeb) {
        Write-Host "[Nobel] REUSED url=$localUrl"
        return
    }

    $node = Resolve-Node
    $vinext = Join-Path $webRoot "node_modules/vinext/dist/cli.js"
    if (-not (Test-Path -LiteralPath $vinext -PathType Leaf)) {
        throw "Web dependencies are missing. Install them before running local-start."
    }

    New-Item -ItemType Directory -Force -Path $localStateRoot | Out-Null
    $timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
    $stdoutPath = Join-Path $localStateRoot "vinext-$timestamp.stdout.log"
    $stderrPath = Join-Path $localStateRoot "vinext-$timestamp.stderr.log"

    # Some host environments expose both PATH and Path. Start-Process rejects
    # that duplicate when constructing the child environment.
    $processEnvironment = [Environment]::GetEnvironmentVariables("Process")
    $pathKeys = @($processEnvironment.Keys | Where-Object { $_ -ceq "PATH" })
    $mixedCasePathKeys = @($processEnvironment.Keys | Where-Object { $_ -ceq "Path" })
    if ($pathKeys.Count -gt 0 -and $mixedCasePathKeys.Count -gt 0) {
        [Environment]::SetEnvironmentVariable("PATH", $null, "Process")
    }

    $process = Start-Process `
        -FilePath $node `
        -ArgumentList @($vinext, "dev", "--host", "127.0.0.1", "--port", "3000") `
        -WorkingDirectory $webRoot `
        -WindowStyle Hidden `
        -RedirectStandardOutput $stdoutPath `
        -RedirectStandardError $stderrPath `
        -PassThru

    [ordered]@{
        pid = $process.Id
        url = $localUrl
        stdout = $stdoutPath
        stderr = $stderrPath
        started_at = (Get-Date).ToString("o")
    } | ConvertTo-Json | Set-Content -LiteralPath $localStatePath -Encoding UTF8

    for ($attempt = 0; $attempt -lt 80; $attempt++) {
        if (Test-LocalWeb) {
            Write-Host "[Nobel] STARTED url=$localUrl pid=$($process.Id)"
            return
        }
        if ($process.HasExited) {
            break
        }
        Start-Sleep -Milliseconds 250
    }

    if (-not $process.HasExited) {
        Stop-ManagedLocalProcess -Process $process
    }
    Remove-Item -LiteralPath $localStatePath -Force -ErrorAction SilentlyContinue
    throw "Local Web App did not become ready. See $stdoutPath and $stderrPath."
}

function Stop-LocalWeb {
    $state = Get-LocalState
    if (-not $state) {
        if (Test-LocalWeb) {
            Write-Host "[Nobel] RUNNING url=$localUrl mode=unmanaged"
            Write-Host "[Nobel] Refusing to stop a process that this script did not start."
        }
        else {
            Write-Host "[Nobel] STOPPED already"
        }
        return
    }

    $process = Get-Process -Id ([int]$state.pid) -ErrorAction SilentlyContinue
    if ($process) {
        Stop-ManagedLocalProcess -Process $process
        $process.WaitForExit(5000)
    }
    Remove-Item -LiteralPath $localStatePath -Force -ErrorAction SilentlyContinue
    Write-Host "[Nobel] STOPPED pid=$($state.pid)"
}

function New-DeploymentArchive {
    param([Parameter(Mandatory = $true)][string]$Destination)

    $serverEntry = Join-Path $webRoot "dist/server/index.js"
    $hostingConfig = Join-Path $webRoot ".openai/hosting.json"
    $builtHostingConfig = Join-Path $webRoot "dist/.openai/hosting.json"
    if (-not (Test-Path -LiteralPath $serverEntry -PathType Leaf)) {
        throw "Missing web/dist/server/index.js. Run the build first."
    }
    if (-not (Test-Path -LiteralPath $hostingConfig -PathType Leaf)) {
        throw "Missing web/.openai/hosting.json."
    }
    if (-not (Test-Path -LiteralPath $builtHostingConfig -PathType Leaf)) {
        throw "Missing web/dist/.openai/hosting.json. The build did not package Sites metadata."
    }
    $sourceHostingHash = (Get-FileHash -LiteralPath $hostingConfig -Algorithm SHA256).Hash
    $builtHostingHash = (Get-FileHash -LiteralPath $builtHostingConfig -Algorithm SHA256).Hash
    if ($sourceHostingHash -ne $builtHostingHash) {
        throw "Built Sites hosting metadata differs from web/.openai/hosting.json."
    }

    $tar = Resolve-Executable "tar"
    $destinationFull = [IO.Path]::GetFullPath($Destination)
    $destinationDirectory = Split-Path -Parent $destinationFull
    New-Item -ItemType Directory -Force -Path $destinationDirectory | Out-Null
    $destinationTemp = Join-Path $destinationDirectory (
        ([IO.Path]::GetFileName($destinationFull)) +
        ".tmp-" +
        [Guid]::NewGuid().ToString("N")
    )
    $destinationBackup = Join-Path $destinationDirectory (
        ([IO.Path]::GetFileName($destinationFull)) +
        ".bak-" +
        [Guid]::NewGuid().ToString("N")
    )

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
        New-Item -ItemType Directory -Force -Path $stageFull | Out-Null
        Copy-Item -LiteralPath (Join-Path $webRoot "dist") -Destination $stageFull -Recurse

        Invoke-Checked "Package deployment archive" $tar @(
            "-C",
            $stageFull,
            "-czf",
            $destinationTemp,
            "dist"
        ) $repoRoot

        $entries = & $tar "-tzf" $destinationTemp
        if ($LASTEXITCODE -ne 0) {
            throw "Unable to verify deployment archive."
        }
        if ($entries -notcontains "dist/server/index.js") {
            throw "Deployment archive is missing dist/server/index.js."
        }
        if ($entries -notcontains "dist/.openai/hosting.json") {
            throw "Deployment archive is missing dist/.openai/hosting.json."
        }
        $nestedDrizzle = @(
            $entries | Where-Object {
                $_ -like "dist/.openai/drizzle/drizzle/*"
            }
        )
        if ($nestedDrizzle.Count -gt 0) {
            throw "Deployment archive contains duplicate nested Drizzle metadata."
        }

        if (Test-Path -LiteralPath $destinationFull -PathType Leaf) {
            [IO.File]::Replace(
                $destinationTemp,
                $destinationFull,
                $destinationBackup,
                $true
            )
        }
        else {
            [IO.File]::Move($destinationTemp, $destinationFull)
        }
    }
    finally {
        if (Test-Path -LiteralPath $destinationTemp -PathType Leaf) {
            try {
                Remove-Item -LiteralPath $destinationTemp -Force -ErrorAction Stop
            }
            catch {
                Write-Warning "Unable to remove temporary deployment archive: $destinationTemp"
            }
        }
        if (Test-Path -LiteralPath $destinationBackup -PathType Leaf) {
            try {
                Remove-Item -LiteralPath $destinationBackup -Force -ErrorAction Stop
            }
            catch {
                Write-Warning "Unable to remove deployment archive backup: $destinationBackup"
            }
        }
        if (
            (Test-Path -LiteralPath $stageFull -PathType Container) -and
            $stageFull.StartsWith($tempRoot, [StringComparison]::OrdinalIgnoreCase) -and
            ([IO.Path]::GetFileName($stageFull)).StartsWith(
                "nobel-site-",
                [StringComparison]::Ordinal
            )
        ) {
            try {
                Remove-Item -LiteralPath $stageFull -Recurse -Force -ErrorAction Stop
            }
            catch {
                Write-Warning "Unable to remove deployment staging directory: $stageFull"
            }
        }
    }

    return $destinationFull
}

function New-SitesSourceCommit {
    $webChanges = @(
        & git status --porcelain=v1 --untracked-files=all -- web 2>&1
    )
    if ($LASTEXITCODE -ne 0) {
        throw "Unable to inspect Web working-tree changes."
    }
    if ($webChanges.Count -gt 0) {
        throw "The web/ tree has uncommitted changes. Commit the prepared Web state before creating a Sites source commit."
    }

    Write-Host "[Nobel] Build web-only Sites source history"
    $subtreeOutput = @()
    if ($env:OS -eq "Windows_NT") {
        $gitCommand = Get-Command "git" -ErrorAction Stop
        $gitRoot = Split-Path (Split-Path $gitCommand.Source -Parent) -Parent
        $gitBash = Join-Path $gitRoot "bin/bash.exe"
        if (-not (Test-Path -LiteralPath $gitBash -PathType Leaf)) {
            throw "Git Bash was not found at $gitBash."
        }

        $bashCommand = 'export GIT_EXEC_PATH="/mingw64/libexec/git-core"; export PATH="/usr/bin:$GIT_EXEC_PATH:$PATH"; exec git subtree split --quiet --prefix=web HEAD'
        $subtreeOutput = @(
            & $gitBash "--noprofile" "--norc" "-c" $bashCommand 2>&1
        )
    }
    else {
        $subtreeOutput = @(
            & git subtree split --quiet --prefix=web HEAD 2>&1
        )
    }
    if ($LASTEXITCODE -ne 0) {
        $details = ($subtreeOutput | ForEach-Object { "$_".Trim() }) -join " "
        throw "Unable to create the web-only Sites source history. $details"
    }

    $sitesCommit = $subtreeOutput |
        ForEach-Object { "$_".Trim() } |
        Where-Object { $_ -match "^[0-9a-f]{40,64}$" } |
        Select-Object -Last 1
    if (-not $sitesCommit) {
        throw "Git subtree did not return a Sites source commit."
    }

    $webTree = (& git rev-parse "HEAD:web" 2>&1).Trim()
    if ($LASTEXITCODE -ne 0) {
        throw "Unable to resolve the committed web/ tree."
    }
    $sitesTree = (& git rev-parse "$sitesCommit`^{tree}" 2>&1).Trim()
    if ($LASTEXITCODE -ne 0) {
        throw "Unable to resolve the generated Sites source tree."
    }
    if ($sitesTree -ne $webTree) {
        throw "Generated Sites source does not exactly match the committed web/ tree."
    }

    $sourcePaths = @(& git ls-tree -r --name-only $sitesCommit 2>&1)
    if ($LASTEXITCODE -ne 0) {
        throw "Unable to inspect the generated Sites source tree."
    }
    foreach ($requiredPath in @(".openai/hosting.json", "package.json")) {
        if ($sourcePaths -notcontains $requiredPath) {
            throw "Generated Sites source is missing $requiredPath."
        }
    }
    $forbiddenPaths = @(
        $sourcePaths | Where-Object {
            $_ -match "(^|/)prizes(/|$)" -or $_ -match "\.pdf$"
        }
    )
    if ($forbiddenPaths.Count -gt 0) {
        throw "Generated Sites source unexpectedly contains canonical prize data or PDF files."
    }

    Write-Host "[Nobel] Sites source commit: $sitesCommit"
}

function Invoke-NobelCommand {
    switch ($Command) {
        "dev" {
            Start-WebDev
        }
        "local-start" {
            Start-LocalWeb
        }
        "local-status" {
            Show-LocalStatus
        }
        "local-stop" {
            Stop-LocalWeb
        }
        "data" {
            Build-WebData
        }
        "content-check" {
            Build-ArticleContent -CheckOnly
        }
        "content-build" {
            Build-ArticleContent
        }
        "audit" {
            Validate-Data
            Show-CorpusCoverage
        }
        "curate-report" {
            Show-CurateReport
        }
        "overview-images" {
            Show-OverviewImages
        }
        "overview-image-apply" {
            Apply-OverviewImage
        }
        "check" {
            Validate-Data
            Test-WorkflowScripts
            Build-WebData
            Build-And-Test-Web
        }
        "prepare" {
            Validate-Data
            Test-WorkflowScripts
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
        "sites-source" {
            New-SitesSourceCommit
        }
    }
}

try {
    $serializedCommands = @(
        "local-start",
        "data",
        "content-check",
        "content-build",
        "overview-images",
        "overview-image-apply",
        "check",
        "prepare",
        "sites-source"
    )
    if ($serializedCommands -contains $Command) {
        Invoke-WithBuildLock $Command {
            Invoke-NobelCommand
        }
    }
    else {
        Invoke-NobelCommand
    }

    $stopwatch.Stop()
    if (-not $suppressSuccessMessage) {
        Write-Host ("[Nobel] SUCCESS command={0} elapsed={1:N1}s" -f $Command, $stopwatch.Elapsed.TotalSeconds)
    }
}
catch {
    $stopwatch.Stop()
    Write-Error ("[Nobel] FAILED command={0} elapsed={1:N1}s: {2}" -f $Command, $stopwatch.Elapsed.TotalSeconds, $_.Exception.Message)
    exit 1
}
