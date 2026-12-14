$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$homeGG="$env:LOCALAPPDATA\GemsGuardAI"
$env:JAVA_HOME="$homeGG\jdk-21"
$mysqlBin="C:\Program Files\MySQL\MySQL Server 8.0\bin"
$pyHome="$env:LOCALAPPDATA\Programs\Python\Python312"
$bins=@("$env:JAVA_HOME\bin","$homeGG\apache-maven-3.9.11\bin","$homeGG\node-v24.14.0-win-x64",$mysqlBin,$pyHome,"$pyHome\Scripts")
$env:Path=($bins -join ';')+';'+$env:Path
$env:GG_DATA="$homeGG\local"
$env:GG_FRONT = Join-Path $PSScriptRoot 'frontend'
if (!(Test-Path -LiteralPath "$env:GG_FRONT\package.json")) {
  $env:GG_FRONT = Join-Path (Split-Path $PSScriptRoot -Parent) 'frontend'
}
$env:GG_DB_PORT='33317'
$python="$PSScriptRoot\venv\Scripts\python.exe"
function New-GuardKey {
  $buf=New-Object byte[] 32
  [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($buf)
  ([BitConverter]::ToString($buf)).Replace('-','')
}
function Read-GuardKey($name) {
  $path="$env:GG_DATA\$name.dpapi"
  if(!(Test-Path $path)){
    New-GuardKey | ConvertTo-SecureString -AsPlainText -Force | ConvertFrom-SecureString | Set-Content $path
  }
  [Net.NetworkCredential]::new('',(Get-Content $path | ConvertTo-SecureString)).Password
}
function Initialize-GuardDB {
  New-Item -Force -ItemType Directory $env:GG_DATA | Out-Null
  $env:GG_DB=Read-GuardKey 'db'
  $env:GG_SECRET=Read-GuardKey 'jwt'
  $env:GG_AI=Read-GuardKey 'ai'
  $dir="$env:GG_DATA\mysql"
  $options="--no-defaults --datadir=""$dir"" --bind-address=127.0.0.1 --mysqlx=OFF --port=$env:GG_DB_PORT --skip-log-bin --innodb-buffer-pool-size=128M"
  if(!(Test-Path "$dir\mysql")){
    $root=Read-GuardKey 'root'
    $init="$env:GG_DATA\bootstrap.sql"
    try {
      @"
ALTER USER 'root'@'localhost' IDENTIFIED BY '$root';
CREATE DATABASE gemsguard CHARACTER SET utf8mb4;
CREATE USER 'guard'@'127.0.0.1' IDENTIFIED BY '$env:GG_DB';
GRANT ALL ON gemsguard.* TO 'guard'@'127.0.0.1';
"@ | Set-Content -Encoding ascii $init
      $db=Start-Process "$mysqlBin\mysqld.exe" -ArgumentList "$options --initialize-insecure --init-file=""$init""" -WindowStyle Hidden -PassThru -Wait
      if($db.ExitCode){throw 'MySQL initialization failed. Check local/mysql/*.err'}
    } finally {Remove-Item -LiteralPath $init -ErrorAction SilentlyContinue}
  }
  if(!(Get-NetTCPConnection -State Listen -LocalPort $env:GG_DB_PORT -ErrorAction SilentlyContinue)){
    $db=Start-Process "$mysqlBin\mysqld.exe" -ArgumentList $options -WindowStyle Hidden -PassThru
    $db.Id | Set-Content "$env:GG_DATA\mysql.pid"
    Start-Sleep 4
  }
  try {
    $env:MYSQL_PWD=$env:GG_DB
    mysql.exe --no-defaults --host=127.0.0.1 "--port=$env:GG_DB_PORT" --user=guard --database=gemsguard --execute="SELECT VERSION(), DATABASE()"
    if($LASTEXITCODE){throw 'Cannot connect to dedicated GemsGuard database.'}
  } finally {Remove-Item Env:MYSQL_PWD}
}
