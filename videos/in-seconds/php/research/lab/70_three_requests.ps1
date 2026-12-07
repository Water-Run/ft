# 片中三次请求的完整过程（默认设置）：请求 1 → 改代码，等 3.5 秒 → 请求 2 → 改数据 → 请求 3；结束后还原代码与数据
# 等 3.5 秒是为了留出余量：实测等 2.27 秒即生效，但按整秒比较时，等 2.5 秒仍可能拿到旧代码（见 out_62_boundary.txt 与 out_60_default_nowait.txt）
$ErrorActionPreference = 'Stop'
$site = Join-Path $PSScriptRoot 'site'
$file = Join-Path $site 'index.php'
$orig = [IO.File]::ReadAllText($file, [Text.Encoding]::UTF8)
$edited = $orig.Replace('<h1>今日菜单</h1>', '<h1>今日菜单 · 午市</h1>')
if ($edited -eq $orig) { throw '没有找到要改的那一行' }
$run = Join-Path $PSScriptRoot 'lib_run_php.ps1'
& $run (Join-Path $PSScriptRoot '45_reset.php') 'out_70_reset.txt'
$p = Start-Process php -ArgumentList '-S', '127.0.0.1:8000', '-d', 'extension=pdo_sqlite' -WorkingDirectory $site -PassThru -NoNewWindow -RedirectStandardOutput (Join-Path $PSScriptRoot 'out_70_server.log') -RedirectStandardError (Join-Path $PSScriptRoot 'out_70_server.err')
try {
    Start-Sleep -Milliseconds 800
    $t1 = Get-Date
    curl.exe -sS http://127.0.0.1:8000/index.php -o (Join-Path $PSScriptRoot 'out_70_1.html')
    [IO.File]::WriteAllText($file, $edited, (New-Object Text.UTF8Encoding($false)))
    $te = Get-Date
    Start-Sleep -Milliseconds 3500
    $t2 = Get-Date
    curl.exe -sS http://127.0.0.1:8000/index.php -o (Join-Path $PSScriptRoot 'out_70_2.html')
    & $run (Join-Path $PSScriptRoot '40_update.php') 'out_70_update.txt'
    $t3 = Get-Date
    curl.exe -sS http://127.0.0.1:8000/index.php -o (Join-Path $PSScriptRoot 'out_70_3.html')
    "req1 $($t1.ToString('HH:mm:ss.fff')) | edit $($te.ToString('HH:mm:ss.fff')) | req2 $($t2.ToString('HH:mm:ss.fff')) | req3 $($t3.ToString('HH:mm:ss.fff')) | server pid $($p.Id) | exited $($p.HasExited)" | Out-File -Encoding utf8 (Join-Path $PSScriptRoot 'out_70_times.txt')
} finally {
    [IO.File]::WriteAllText($file, $orig, (New-Object Text.UTF8Encoding($false)))
    & $run (Join-Path $PSScriptRoot '45_reset.php') 'out_70_restore.txt'
    Stop-Process -Id $p.Id -Force
}
