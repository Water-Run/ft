# 在 site/ 目录里运行一个 PHP 脚本，标准输出存成文件。用法：.\lib_run_php.ps1 <脚本> <输出文件>
# <脚本> 写 index.php 时相对 site/，写绝对路径时可在任何位置。
param([string]$Script, [string]$Out)
$ErrorActionPreference = 'Stop'
$site = Join-Path $PSScriptRoot 'site'
$p = Start-Process php -ArgumentList '-d', 'extension=pdo_sqlite', '-d', 'output_encoding=UTF-8', $Script -WorkingDirectory $site -Wait -PassThru -NoNewWindow -RedirectStandardOutput (Join-Path $PSScriptRoot $Out) -RedirectStandardError (Join-Path $PSScriptRoot ($Out -replace '\.txt$', '.err.txt'))
if ($p.ExitCode -ne 0) { throw "$Script 退出码 $($p.ExitCode)" }
