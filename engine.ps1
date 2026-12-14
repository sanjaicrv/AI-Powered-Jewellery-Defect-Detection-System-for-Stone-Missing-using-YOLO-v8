. "$PSScriptRoot\tools-local.ps1"
New-Item -Force -ItemType Directory $env:GG_DATA | Out-Null
$env:GG_AI=Read-GuardKey 'ai'
Remove-Item Env:GG_SECRET,Env:GG_DB,Env:GG_ADMIN_EMAIL,Env:GG_ADMIN_PASSWORD -ErrorAction SilentlyContinue
$ai=Start-Process $python -ArgumentList "-m uvicorn inference:app --host 127.0.0.1 --port 8091 --no-access-log" -RedirectStandardError "$env:GG_DATA\engine.log" -RedirectStandardOutput "$env:GG_DATA\engine.out" -WindowStyle Hidden -PassThru
$ai.Id | Set-Content "$env:GG_DATA\engine.pid"
for($i=0;$i -lt 90;$i++){
 if($ai.HasExited){throw 'Engine stopped. Check engine.log'}
 try {Invoke-RestMethod http://127.0.0.1:8091/health -Headers @{'X-Engine-Key'=$env:GG_AI};return} catch {Start-Sleep 1}
}
throw 'Engine timeout'
