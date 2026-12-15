# 三次请求的响应体：各有多少字节、多少处 PHP 标签、多少行
$ErrorActionPreference = 'Stop'
function Read-Utf8($f) { [IO.File]::ReadAllText((Join-Path $PSScriptRoot $f), [Text.Encoding]::UTF8) }
function Lines($s) { $s.Split([char]10) | Where-Object { $_ -ne '' } }
function TagCount($s, $tag) { $s.Split($tag).Count - 1 }
$rows = foreach ($n in 1..3) {
    $name = "out_70_$n.html"
    $s = Read-Utf8 $name
    "$name bytes: " + (Get-Item (Join-Path $PSScriptRoot $name)).Length + " | <?php count: " + (TagCount $s '<?php') + " | ?> count: " + (TagCount $s '?>') + " | lines: " + (Lines $s).Count
}
$rows | Out-File -Encoding utf8 (Join-Path $PSScriptRoot 'out_71_count_tags.txt')
