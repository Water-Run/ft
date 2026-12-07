<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>今日菜单</title>
<h1>今日菜单</h1>
<ul>
<?php
$db = new PDO('sqlite:menu.db');
$rows = $db->query('SELECT * FROM dishes');
foreach ($rows as $d) {
    echo "<li>$d[name] $d[price] 元</li>\n";
}
?>
</ul>
