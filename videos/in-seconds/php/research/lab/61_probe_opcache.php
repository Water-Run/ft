<?php
// 探测内置服务器下 OPcache 是否启用。作路由脚本运行：php -S 127.0.0.1:8000 -d extension=pdo_sqlite ..\61_probe_opcache.php（在 site/ 里运行）
if ($_SERVER['REQUEST_URI'] === '/probe') {
    header('Content-Type: text/plain; charset=UTF-8');
    echo 'sapi: ', php_sapi_name(), PHP_EOL;
    echo 'opcache loaded: ', var_export(extension_loaded('Zend OPcache'), true), PHP_EOL;
    echo 'opcache enabled: ', var_export(opcache_get_status(false)['opcache_enabled'], true), PHP_EOL;
    return true;
}
return false;
