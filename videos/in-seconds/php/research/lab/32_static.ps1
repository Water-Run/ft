# 对照：请求一个普通的 .html 文件，响应体与文件逐字节相同
$ErrorActionPreference = 'Stop'
$site = Join-Path $PSScriptRoot 'site'
$p = Start-Process php -ArgumentList '-S', '127.0.0.1:8000', '-d', 'extension=pdo_sqlite' -WorkingDirectory $site -PassThru -NoNewWindow -RedirectStandardOutput (Join-Path $PSScriptRoot 'out_32_server.log') -RedirectStandardError (Join-Path $PSScriptRoot 'out_32_server.err')
try {
    Start-Sleep -Milliseconds 800
    curl.exe -sS -i http://127.0.0.1:8000/about.html -o (Join-Path $PSScriptRoot 'out_32_static_response.txt')
    curl.exe -sS http://127.0.0.1:8000/about.html -o (Join-Path $PSScriptRoot 'out_32_static_body.html')
} finally {
    Stop-Process -Id $p.Id -Force
}
$file = Join-Path $site 'about.html'
$body = Join-Path $PSScriptRoot 'out_32_static_body.html'
$out = Join-Path $PSScriptRoot 'out_32_static_compare.txt'
"about.html bytes: " + (Get-Item $file).Length | Out-File -Encoding utf8 $out
"response body bytes: " + (Get-Item $body).Length | Out-File -Encoding utf8 -Append $out
"body sha256 equals file sha256: " + ((Get-FileHash $file).Hash -eq (Get-FileHash $body).Hash) | Out-File -Encoding utf8 -Append $out
