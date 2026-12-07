# 生效边界：默认设置下，改完代码后等多久，下一次请求才拿到新代码。记录每次请求与改动的时刻（精确到毫秒）
param([double[]]$Waits = @(1.5, 2.2, 2.8, 3.2))
$ErrorActionPreference = 'Stop'
function H1($f) { $s = [IO.File]::ReadAllText($f, [Text.Encoding]::UTF8); ($s.Split([char]10) | Where-Object { $_.StartsWith('<h1>') }) -join '' }
$site = Join-Path $PSScriptRoot 'site'
$file = Join-Path $site 'index.php'
$orig = [IO.File]::ReadAllText($file, [Text.Encoding]::UTF8)
$edited = $orig.Replace('<h1>今日菜单</h1>', '<h1>今日菜单 · 午市</h1>')
$out = Join-Path $PSScriptRoot 'out_62_boundary.txt'
'' | Out-File -Encoding utf8 $out
foreach ($wait in $Waits) {
    $p = Start-Process php -ArgumentList '-S', '127.0.0.1:8000', '-d', 'extension=pdo_sqlite' -WorkingDirectory $site -PassThru -NoNewWindow -RedirectStandardOutput (Join-Path $PSScriptRoot 'out_62_server.log') -RedirectStandardError (Join-Path $PSScriptRoot 'out_62_server.err')
    try {
        Start-Sleep -Milliseconds 800
        $t1 = Get-Date
        curl.exe -sS http://127.0.0.1:8000/index.php -o (Join-Path $PSScriptRoot 'out_62_a.html')
        [IO.File]::WriteAllText($file, $edited, (New-Object Text.UTF8Encoding($false)))
        $te = Get-Date
        Start-Sleep -Milliseconds ([int]($wait * 1000))
        $t2 = Get-Date
        curl.exe -sS http://127.0.0.1:8000/index.php -o (Join-Path $PSScriptRoot 'out_62_b.html')
        $new = (H1 (Join-Path $PSScriptRoot 'out_62_b.html')) -like '*午市*'
        "wait $wait s | req1 $($t1.ToString('HH:mm:ss.fff')) | edit $($te.ToString('HH:mm:ss.fff')) | req2 $($t2.ToString('HH:mm:ss.fff')) | req2-req1 $([math]::Round(($t2 - $t1).TotalSeconds, 2)) s | new: $new" | Out-File -Encoding utf8 -Append $out
    } finally {
        [IO.File]::WriteAllText($file, $orig, (New-Object Text.UTF8Encoding($false)))
        Stop-Process -Id $p.Id -Force
    }
}
