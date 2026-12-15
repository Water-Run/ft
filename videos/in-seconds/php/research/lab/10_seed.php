<?php
// 建库并写入三件商品（库文件 site/shop.db）。在 site/ 目录里运行：php -d extension=pdo_sqlite ..\10_seed.php
$db = new PDO('sqlite:shop.db');
$db->exec('DROP TABLE IF EXISTS goods');
$db->exec('CREATE TABLE goods (name TEXT, price INTEGER)');
$db->exec("INSERT INTO goods (name, price) VALUES ('保温杯', 59), ('帆布包', 79), ('充电宝', 99)");
foreach ($db->query('SELECT * FROM goods') as $r) {
    echo $r['name'], ' ', $r['price'], PHP_EOL;
}
