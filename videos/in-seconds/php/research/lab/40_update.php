<?php
// 只改数据库，不碰 index.php。在 site/ 目录里运行：php -d extension=pdo_sqlite ..\40_update.php
$db = new PDO('sqlite:shop.db');
$db->exec("UPDATE goods SET price = 49 WHERE name = '保温杯'");
$db->exec("INSERT INTO goods (name, price) VALUES ('耳机', 199)");
foreach ($db->query('SELECT * FROM goods') as $r) {
    echo $r['name'], ' ', $r['price'], PHP_EOL;
}
