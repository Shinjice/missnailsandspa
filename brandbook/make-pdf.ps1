# Maakt Miss-Nails-Spa-Brandbook.pdf van index.html (met Chrome of Edge).
# Gebruik: rechtsklik op dit bestand > "Uitvoeren met PowerShell",
# of in PowerShell:  & ".\brandbook\make-pdf.ps1"

$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$html = Join-Path $here 'index.html'
$pdf  = Join-Path $here 'Miss-Nails-Spa-Brandbook.pdf'

$browsers = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
)
$browser = $browsers | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) { Write-Error 'Chrome of Edge niet gevonden.'; exit 1 }

# Tijdelijk profiel, zodat een open Chrome-venster niet in de weg zit
$tmpProfile = Join-Path $env:TEMP 'brandbook-pdf-profile'
$url = ([Uri]$html).AbsoluteUri

& $browser --headless=new --disable-gpu --no-first-run --user-data-dir="$tmpProfile" `
  --no-pdf-header-footer --run-all-compositor-stages-before-draw --virtual-time-budget=15000 `
  --print-to-pdf="$pdf" $url 2>$null | Out-Null

if (Test-Path $pdf) { Write-Host "Klaar: $pdf" } else { Write-Error 'PDF maken is mislukt.'; exit 1 }
