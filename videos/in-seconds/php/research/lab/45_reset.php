<?php
// 把菜单恢复成最初的三道菜（不删库文件）。在 site/ 目录里运行：php -d extension=pdo_sqlite ..\45_reset.php
$db = new PDO('sqlite:menu.db');
$db->exec('DROP TABLE IF EXISTS dishes');
$db->exec('CREATE TABLE dishes (name TEXT, price INTEGER)');
$db->exec("INSERT INTO dishes (name, price) VALUES ('红烧肉', 38), ('番茄炒蛋', 18), ('清炒时蔬', 12)");
foreach ($db->query('SELECT * FROM dishes') as $r) {
    echo $r['name'], ' ', $r['price'], PHP_EOL;
}
