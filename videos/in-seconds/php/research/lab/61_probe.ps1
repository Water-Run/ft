# 用 61_probe_opcache.php 作路由脚本启动内置服务器，请求 /probe（其余路径照常执行 index.php）
$ErrorActionPreference = 'Stop'
$site = Join-Path $PSScriptRoot 'site'
$p = Start-Process php -ArgumentList '-S', '127.0.0.1:8000', '-d', 'extension=pdo_sqlite', (Join-Path $PSScriptRoot '61_probe_opcache.php') -WorkingDirectory $site -PassThru -NoNewWindow -RedirectStandardOutput (Join-Path $PSScriptRoot 'out_61_server.log') -RedirectStandardError (Join-Path $PSScriptRoot 'out_61_server.err')
try {
    Start-Sleep -Milliseconds 800
    curl.exe -sS http://127.0.0.1:8000/probe -o (Join-Path $PSScriptRoot 'out_61_probe.txt')
    curl.exe -sS http://127.0.0.1:8000/index.php -o (Join-Path $PSScriptRoot 'out_61_index.html')
} finally {
    Stop-Process -Id $p.Id -Force
}
