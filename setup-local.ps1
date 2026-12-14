. "$PSScriptRoot\tools-local.ps1"
New-Item -ItemType Directory -Force $homeGG | Out-Null
if(!(Test-Path "$env:JAVA_HOME\bin\java.exe") -or !(Test-Path "$homeGG\apache-maven-3.9.11\bin\mvn.cmd")){
 Push-Location
 try {
$m='https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.11/apache-maven-3.9.11-bin.zip'
Set-Location $homeGG
curl.exe -fsSL $m -o maven.zip
if ((Get-FileHash maven.zip -Algorithm SHA512).Hash -ne (curl.exe -fsSL "$m.sha512").Trim()){throw 'Maven checksum'}
tar.exe -xf maven.zip
$j=(Invoke-RestMethod 'https://api.adoptium.net/v3/assets/latest/21/hotspot?architecture=x64&image_type=jdk&os=windows')[0].binary.package
curl.exe -fsSL $j.link -o java.zip
if ((Get-FileHash java.zip).Hash -ne $j.checksum){throw 'JDK checksum'}
New-Item -Type Directory -Force jdk-21 | Out-Null
tar.exe -xf java.zip -C jdk-21 --strip-components 1
mvn.cmd -v
 } finally {Pop-Location}
}
if(!(Test-Path "$homeGG\node-v24.14.0-win-x64\node.exe")){
 $base='https://nodejs.org/dist/v24.14.0'
 $file='node-v24.14.0-win-x64.zip'
 curl.exe -fsSL "$base/$file" -o "$homeGG\node.zip"
 $hash=(Get-FileHash "$homeGG\node.zip").Hash
 if (!(curl.exe -fsSL "$base/SHASUMS256.txt" | Select-String "^$hash  $file$")) {throw 'Checksum mismatch'}
 tar.exe -xf "$homeGG\node.zip" -C $homeGG
}
[Environment]::SetEnvironmentVariable('JAVA_HOME',$env:JAVA_HOME,'User')
$userPath=[Environment]::GetEnvironmentVariable('Path','User')
[Environment]::SetEnvironmentVariable('Path',(($bins+($userPath -split ';') | Select-Object -Unique) -join ';'),'User')
if(!(Test-Path $python)){
 & "$pyHome\python.exe" -m venv venv
 & $python -m pip install torch==2.6.0 torchvision==0.21.0 --index-url https://download.pytorch.org/whl/cu124
 & $python -m pip install -r requirements.txt
 if($LASTEXITCODE){throw 'Python setup failed'}
}
& $python -m pip install -r requirements-api.txt
if($LASTEXITCODE){throw 'API setup failed'}
if(!(Test-Path "$env:GG_FRONT\node_modules\.bin\vitest.cmd")){
 npm.cmd --prefix "$env:GG_FRONT" ci --ignore-scripts --no-audit --no-fund
 if($LASTEXITCODE){throw 'npm install failed'}
}
Initialize-GuardDB
