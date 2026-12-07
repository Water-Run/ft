<?php
// 建库并写入三道菜（库文件 site/menu.db）。在 site/ 目录里运行：php -d extension=pdo_sqlite ..\10_seed.php
$db = new PDO('sqlite:menu.db');
$db->exec('CREATE TABLE dishes (name TEXT, price INTEGER)');
$db->exec("INSERT INTO dishes (name, price) VALUES ('红烧肉', 38), ('番茄炒蛋', 18), ('清炒时蔬', 12)");
foreach ($db->query('SELECT * FROM dishes') as $r) {
    echo $r['name'], ' ', $r['price'], PHP_EOL;
}
