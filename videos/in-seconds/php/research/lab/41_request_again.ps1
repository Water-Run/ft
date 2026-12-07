# 数据改过之后再请求一次，保存完整响应
$ErrorActionPreference = 'Stop'
$site = Join-Path $PSScriptRoot 'site'
$p = Start-Process php -ArgumentList '-S', '127.0.0.1:8000', '-d', 'extension=pdo_sqlite' -WorkingDirectory $site -PassThru -NoNewWindow -RedirectStandardOutput (Join-Path $PSScriptRoot 'out_41_server.log') -RedirectStandardError (Join-Path $PSScriptRoot 'out_41_server.err')
try {
    Start-Sleep -Milliseconds 800
    curl.exe -sS -i http://127.0.0.1:8000/index.php -o (Join-Path $PSScriptRoot 'out_41_response.txt')
    curl.exe -sS http://127.0.0.1:8000/index.php -o (Join-Path $PSScriptRoot 'out_41_body.html')
} finally {
    Stop-Process -Id $p.Id -Force
}
