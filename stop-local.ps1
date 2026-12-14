param([switch]$TestRun,[switch]$KeepEngine)
. "$PSScriptRoot\tools-local.ps1"
function Stop-GuardProcess($file,$exe,$marker){
 if(Test-Path $file){
  $processId=[int](Get-Content $file)
  $process=Get-CimInstance Win32_Process -Filter "ProcessId=$processId"
  if($process -and $process.Name -eq $exe -and $process.CommandLine.Contains($marker)){
    if($exe -eq 'python.exe'){
     Get-CimInstance Win32_Process -Filter "ParentProcessId=$processId" |
      Where-Object { $_.Name -eq 'python.exe' -and $_.CommandLine.Contains($marker) } |
      ForEach-Object { Stop-Process -Id $_.ProcessId -ErrorAction SilentlyContinue }
    }
    Stop-Process -Id $processId -ErrorAction SilentlyContinue
  }
 }
}
if($TestRun){
 $env:GG_DATA=Get-Content "$homeGG\test-path"
 $env:GG_DB_PORT='33318'
} elseif(!$KeepEngine){
 Stop-GuardProcess "$env:GG_DATA\engine.pid" 'python.exe' 'inference:app'
}
Stop-GuardProcess "$env:GG_DATA\spring.pid" 'java.exe' 'guard-1.0.jar'
if((Test-Path "$env:GG_DATA\root.dpapi") -and (Get-NetTCPConnection -LocalPort $env:GG_DB_PORT -State Listen -ErrorAction SilentlyContinue)){
 try{
  $env:MYSQL_PWD=Read-GuardKey 'root'
  mysqladmin.exe --no-defaults --host=127.0.0.1 "--port=$env:GG_DB_PORT" --user=root shutdown
 } finally {Remove-Item Env:MYSQL_PWD}
}
