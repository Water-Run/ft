# 启动 PHP 内置服务器（文档根目录 = site/），请求 /index.php 与 /，保存完整响应后关掉服务器
$ErrorActionPreference = 'Stop'
$site = Join-Path $PSScriptRoot 'site'
$p = Start-Process php -ArgumentList '-S', '127.0.0.1:8000', '-d', 'extension=pdo_sqlite' -WorkingDirectory $site -PassThru -NoNewWindow -RedirectStandardOutput (Join-Path $PSScriptRoot 'out_30_server.log') -RedirectStandardError (Join-Path $PSScriptRoot 'out_30_server.err')
try {
    Start-Sleep -Milliseconds 800
    curl.exe -sS -i http://127.0.0.1:8000/index.php -o (Join-Path $PSScriptRoot 'out_30_response.txt')
    curl.exe -sS http://127.0.0.1:8000/index.php -o (Join-Path $PSScriptRoot 'out_30_body.html')
    curl.exe -sS -i http://127.0.0.1:8000/ -o (Join-Path $PSScriptRoot 'out_31_root_response.txt')
} finally {
    Stop-Process -Id $p.Id -Force
}
