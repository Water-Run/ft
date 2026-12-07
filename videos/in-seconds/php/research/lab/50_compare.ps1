# 对照：源文件与响应体的字节数、行数；两边各有多少处 PHP 标签；热更新三个变体与片中三次请求的标题行、列表项
$ErrorActionPreference = 'Stop'
function Read-Utf8($f) { [IO.File]::ReadAllText((Join-Path $PSScriptRoot $f), [Text.Encoding]::UTF8) }
function Lines($s) { $s.Split([char]10) | Where-Object { $_ -ne '' } }
function TagCount($s, $tag) { $s.Split($tag).Count - 1 }
function H1($f) { (Lines (Read-Utf8 $f) | Where-Object { $_.StartsWith('<h1>') }) -join '' }
function Li($f) { (Lines (Read-Utf8 $f) | Where-Object { $_.StartsWith('<li>') }) -join ' ' }
$src = Read-Utf8 'site/index.php'
$body = Read-Utf8 'out_30_body.html'
$body2 = Read-Utf8 'out_41_body.html'
'site/index.php bytes: ' + (Get-Item (Join-Path $PSScriptRoot 'site/index.php')).Length
'out_30_body.html bytes: ' + (Get-Item (Join-Path $PSScriptRoot 'out_30_body.html')).Length
'out_41_body.html bytes: ' + (Get-Item (Join-Path $PSScriptRoot 'out_41_body.html')).Length
'source lines: ' + (Lines $src).Count
'body lines: ' + (Lines $body).Count
'body2 lines: ' + (Lines $body2).Count
'source <?php count: ' + (TagCount $src '<?php')
'source ?> count: ' + (TagCount $src '?>')
'body   <?php count: ' + (TagCount $body '<?php')
'body2  <?php count: ' + (TagCount $body2 '<?php')
'body equals cli output: ' + ($body -eq (Read-Utf8 'out_20_cli.txt'))
'body li: ' + (Li 'out_30_body.html')
'body2 li: ' + (Li 'out_41_body.html')
'variant default_nowait   a h1: ' + (H1 'out_60_default_nowait_a.html') + ' | b h1: ' + (H1 'out_60_default_nowait_b.html')
'variant default_wait2500 a h1: ' + (H1 'out_60_default_wait2500_a.html') + ' | b h1: ' + (H1 'out_60_default_wait2500_b.html')
'variant freq0            a h1: ' + (H1 'out_60_freq0_a.html') + ' | b h1: ' + (H1 'out_60_freq0_b.html')
'70_1 h1: ' + (H1 'out_70_1.html') + ' | li: ' + (Li 'out_70_1.html')
'70_2 h1: ' + (H1 'out_70_2.html') + ' | li: ' + (Li 'out_70_2.html')
'70_3 h1: ' + (H1 'out_70_3.html') + ' | li: ' + (Li 'out_70_3.html')
'70_1 equals body: ' + ((Read-Utf8 'out_70_1.html') -eq $body)
