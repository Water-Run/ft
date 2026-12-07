<?php
// 只改数据库，不碰 index.php。在 site/ 目录里运行：php -d extension=pdo_sqlite ..\40_update.php
$db = new PDO('sqlite:menu.db');
$db->exec("UPDATE dishes SET price = 20 WHERE name = '番茄炒蛋'");
$db->exec("INSERT INTO dishes (name, price) VALUES ('酸辣汤', 15)");
foreach ($db->query('SELECT * FROM dishes') as $r) {
    echo $r['name'], ' ', $r['price'], PHP_EOL;
}
