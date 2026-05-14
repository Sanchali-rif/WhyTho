$proc = Start-Process node -ArgumentList "server.js" -PassThru -NoNewWindow -RedirectStandardOutput "server.log" -RedirectStandardError "server_err.log"
Start-Sleep -Seconds 5

$serverOutput = Get-Content "server.log" -ErrorAction SilentlyContinue
$serverError = Get-Content "server_err.log" -ErrorAction SilentlyContinue

Write-Host "--- SERVER LOG ---"
$serverOutput | Write-Host
Write-Host "--- SERVER ERR ---"
$serverError | Write-Host

if ($serverOutput -notmatch "MongoDB connected") {
    Write-Host "MongoDB failed to connect."
    Stop-Process -Id $proc.Id -Force
    exit 1
}

Write-Host "`n### Running Tests via node test_runner.js ###"
node test_runner.js
Stop-Process -Id $proc.Id -Force
