$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath $PSScriptRoot
try {
    $compiler = Join-Path $env:WINDIR 'Microsoft.NET/Framework/v4.0.30319/csc.exe'
    & $compiler /nologo /target:exe /optimize+ /utf8output /platform:anycpu /resource:Herohero-LG-Setup.cjs,setup.cjs /out:Herohero-LG-Setup.exe Launcher.cs
    if ($LASTEXITCODE) {throw "Compiler exited with $LASTEXITCODE"}
} finally {Pop-Location}
