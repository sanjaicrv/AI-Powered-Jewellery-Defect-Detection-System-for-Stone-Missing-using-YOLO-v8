param([switch]$Bootstrap,[switch]$TestRun,[switch]$SkipBuild)
. "$PSScriptRoot\tools-local.ps1"
if(!(Test-Path -LiteralPath "$env:GG_FRONT\package.json")){throw 'Cannot find frontend/package.json inside or beside the YOLOv8 project.'}
if($SkipBuild -and (!(Test-Path -LiteralPath "$env:GG_FRONT\dist\index.html") -or !(Test-Path server\target\guard-1.0.jar))){throw 'The app needs a build. Run GemsGuard.cmd first.'}
if($Bootstrap -and $TestRun){throw 'Choose bootstrap or tests separately'}
if(Get-NetTCPConnection -LocalPort 8090 -State Listen -ErrorAction SilentlyContinue){throw 'Stop previous app first'}
if(!$SkipBuild) {
 npm.cmd --prefix "$env:GG_FRONT" run build
 if($LASTEXITCODE){throw 'React build failed'}
 mvn.cmd -B -ntp -f server/pom.xml package
 if($LASTEXITCODE){throw 'Spring build failed'}
}
if(!(Get-NetTCPConnection -LocalPort 8091 -State Listen -ErrorAction SilentlyContinue)){
 & "$PSScriptRoot\engine.ps1"
}
$engineKey=[Net.NetworkCredential]::new('',(Get-Content "$homeGG\local\ai.dpapi" | ConvertTo-SecureString)).Password
if($TestRun){
 if(Get-NetTCPConnection -LocalPort 33318 -State Listen -ErrorAction SilentlyContinue){throw 'Stop the previous test instance first'}
 $env:GG_DATA="$homeGG\test-$(New-GuardKey)"
 $env:GG_DB_PORT='33318'
 $env:GG_STORAGE="$env:GG_DATA\storage"
}
Initialize-GuardDB
$env:GG_AI=$engineKey
$health=Invoke-RestMethod http://127.0.0.1:8091/health -Headers @{'X-Engine-Key'=$env:GG_AI}
Write-Host "Model $($health.model) on $($health.device)"
if($Bootstrap){
 $env:GG_ADMIN_EMAIL=Read-Host 'Initial admin email'
 $pass=Read-Host 'Initial password (10-72 ASCII characters)' -AsSecureString
 $env:GG_ADMIN_PASSWORD=[Net.NetworkCredential]::new('',$pass).Password
 if($env:GG_ADMIN_EMAIL -notmatch '^[^@\s]+@[^@\s]+\.[^@\s]+$' -or $env:GG_ADMIN_PASSWORD -notmatch '^[ -~]{10,72}$'){throw 'Invalid initial credentials'}
}
if($TestRun){
 $env:GG_ADMIN_EMAIL='admin@example.test'
 $env:GG_ADMIN_PASSWORD=New-GuardKey
 $env:GG_DATA | Set-Content "$homeGG\test-path"
}
try {
 $app=Start-Process "$env:JAVA_HOME\bin\java.exe" -ArgumentList '-jar server/target/guard-1.0.jar' -WindowStyle Hidden -PassThru -RedirectStandardOutput "$env:GG_DATA\spring.out" -RedirectStandardError "$env:GG_DATA\spring.err"
 $app.Id | Set-Content "$env:GG_DATA\spring.pid"
 for($i=0;$i -lt 90;$i++){
   if($app.HasExited){throw "See $env:GG_DATA\spring.out"}
   try {
     $null=Invoke-WebRequest -UseBasicParsing http://127.0.0.1:8090/
     if(Select-String -Quiet -Path "$env:GG_DATA\spring.out" -Pattern 'Ready for local inspections'){break}
     Start-Sleep 1
   } catch {Start-Sleep 1}
 }
 if($i -eq 90){throw 'Spring timeout'}
 Write-Host 'GemsGuard http://127.0.0.1:8090/'
 if($TestRun){
   & $python smoke_local.py
   if($LASTEXITCODE){throw 'Test failure'}
   $env:GG_FIXTURE=(Get-ChildItem test\images -File -Filter *.jpg | Sort-Object Name | Select-Object -First 1).FullName
   # Only this isolated test server uses disposable credentials for the React login checks.
   Remove-Item Env:GG_DB,Env:GG_SECRET,Env:GG_AI -ErrorAction SilentlyContinue
   Push-Location $env:GG_FRONT
   try{
    & .\node_modules\.bin\vitest.cmd run local.test.tsx
    if($LASTEXITCODE){throw 'React integration test failed'}
   } finally {Pop-Location}
 }
} finally {
 Remove-Item Env:GG_ADMIN_PASSWORD,Env:GG_ADMIN_EMAIL -ErrorAction SilentlyContinue
}
