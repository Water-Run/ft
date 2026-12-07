# 请求级热更新：服务器运行中改一行 index.php，不重启，再请求一次；结束后把 index.php 还原。
# 用法：.\60_hot_update.ps1 -Label default_nowait [-Wait 2.5] [-Extra '-d','opcache.revalidate_freq=0']
param([string]$Label, [double]$Wait = 0, [string[]]$Extra = @())
$ErrorActionPreference = 'Stop'
function H1($f) { $s = [IO.File]::ReadAllText($f, [Text.Encoding]::UTF8); ($s.Split([char]10) | Where-Object { $_.StartsWith('<h1>') }) -join '' }
$site = Join-Path $PSScriptRoot 'site'
$file = Join-Path $site 'index.php'
$orig = [IO.File]::ReadAllText($file, [Text.Encoding]::UTF8)
$edited = $orig.Replace('<h1>今日菜单</h1>', '<h1>今日菜单 · 午市</h1>')
if ($edited -eq $orig) { throw '没有找到要改的那一行' }
$steps = Join-Path $PSScriptRoot "out_60_$($Label).txt"
$phpArgs = @('-S', '127.0.0.1:8000', '-d', 'extension=pdo_sqlite') + $Extra
$p = Start-Process php -ArgumentList $phpArgs -WorkingDirectory $site -PassThru -NoNewWindow -RedirectStandardOutput (Join-Path $PSScriptRoot "out_60_$($Label)_server.log") -RedirectStandardError (Join-Path $PSScriptRoot "out_60_$($Label)_server.err")
try {
    Start-Sleep -Milliseconds 800
    "php args: $($phpArgs -join ' ')" | Out-File -Encoding utf8 $steps
    "server pid: $($p.Id)" | Out-File -Encoding utf8 -Append $steps
    $a = Join-Path $PSScriptRoot "out_60_$($Label)_a.html"
    $b = Join-Path $PSScriptRoot "out_60_$($Label)_b.html"
    curl.exe -sS http://127.0.0.1:8000/index.php -o $a
    [IO.File]::WriteAllText($file, $edited, (New-Object Text.UTF8Encoding($false)))
    if ($Wait -gt 0) { Start-Sleep -Milliseconds ([int]($Wait * 1000)) }
    curl.exe -sS http://127.0.0.1:8000/index.php -o $b
    "server pid after both requests: $($p.Id)" | Out-File -Encoding utf8 -Append $steps
    "server exited: $($p.HasExited)" | Out-File -Encoding utf8 -Append $steps
    "wait after edit: $Wait s" | Out-File -Encoding utf8 -Append $steps
    "a h1: $(H1 $a)" | Out-File -Encoding utf8 -Append $steps
    "b h1: $(H1 $b)" | Out-File -Encoding utf8 -Append $steps
} finally {
    [IO.File]::WriteAllText($file, $orig, (New-Object Text.UTF8Encoding($false)))
    Stop-Process -Id $p.Id -Force
}
