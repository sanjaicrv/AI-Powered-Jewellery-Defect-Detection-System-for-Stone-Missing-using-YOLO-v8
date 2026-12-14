$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
$account = Import-Clixml -LiteralPath "$env:LOCALAPPDATA\GemsGuardAI\local\first-admin.xml"
$dialog = New-Object Windows.Forms.Form
$dialog.Text = 'GemsGuard AI - Admin sign in'
$dialog.ClientSize = [Drawing.Size]::new(420,155)
$dialog.StartPosition = 'CenterScreen'
$dialog.AutoScaleMode = 'Dpi'
$dialog.MaximizeBox = $false
$dialog.FormBorderStyle = 'FixedDialog'
$email = New-Object Windows.Forms.TextBox
$email.SetBounds(20,16,380,26)
$email.ReadOnly = $true
$email.Text = $account.UserName
$password = New-Object Windows.Forms.TextBox
$password.SetBounds(20,50,380,26)
$password.ReadOnly = $true
$password.UseSystemPasswordChar = $true
$password.Text = $account.GetNetworkCredential().Password
$show = New-Object Windows.Forms.CheckBox
$show.SetBounds(20,80,380,26)
$show.Text = 'Show password to select and copy'
$show.Add_CheckedChanged({ $password.UseSystemPasswordChar = -not $show.Checked })
$link = New-Object Windows.Forms.LinkLabel
$link.SetBounds(20,115,380,24)
$link.Text = 'Open Admin sign in'
$link.Add_LinkClicked({ [Diagnostics.Process]::Start('http://127.0.0.1:8090/login/admin') | Out-Null })
$dialog.Controls.AddRange(@($email,$password,$show,$link))
try { $null = $dialog.ShowDialog() } finally { $password.Clear(); $dialog.Dispose() }
