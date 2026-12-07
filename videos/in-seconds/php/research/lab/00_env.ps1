# 取证环境：PHP 版本、可用的 PDO 驱动、OPcache 的实际状态，以及生效的 ini 里有没有覆盖 OPcache 的设置。
# SQLite 扩展用 -d 开关按次启用，不改本机配置。
$ErrorActionPreference = 'Stop'
php -v
php -d extension=pdo_sqlite -r "echo 'PDO drivers: ', implode(', ', PDO::getAvailableDrivers()), PHP_EOL;"
php -i | Select-String -Pattern '^opcache\.(enable|enable_cli|validate_timestamps|revalidate_freq)\b'
$ini = (php --ini | Select-String -Pattern 'Additional \.ini files parsed').Line -replace '^[^:]*:\s*', ''
"ini file: " + [IO.Path]::GetFileName($ini)
"active opcache or zend_extension directives in that ini: " + (Select-String -Path $ini -Pattern '^\s*(opcache\.|zend_extension)' | Measure-Object).Count
