<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>商品列表</title>
<h1>商品列表</h1>
<ul>
<?php
$db = new PDO('sqlite:shop.db');
$rows = $db->query('SELECT * FROM goods');
foreach ($rows as $p) {
    echo "<li>$p[name] $p[price] 元</li>\n";
}
?>
</ul>
