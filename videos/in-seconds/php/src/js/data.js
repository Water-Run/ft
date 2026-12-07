// 由 tools/gen_data.py 从 research/lab/ 生成，不要手改。
window.DATA = {
  "source": [
    "<!doctype html>",
    "<html lang=\"zh-CN\">",
    "<meta charset=\"utf-8\">",
    "<title>今日菜单</title>",
    "<h1>今日菜单</h1>",
    "<ul>",
    "<?php",
    "$db = new PDO('sqlite:menu.db');",
    "$rows = $db->query('SELECT * FROM dishes');",
    "foreach ($rows as $d) {",
    "    echo \"<li>$d[name] $d[price] 元</li>\\n\";",
    "}",
    "?>",
    "</ul>"
  ],
  "phpFrom": 6,
  "phpTo": 12,
  "output": [
    "<!doctype html>",
    "<html lang=\"zh-CN\">",
    "<meta charset=\"utf-8\">",
    "<title>今日菜单</title>",
    "<h1>今日菜单</h1>",
    "<ul>",
    "<li>红烧肉 38 元</li>",
    "<li>番茄炒蛋 18 元</li>",
    "<li>清炒时蔬 12 元</li>",
    "</ul>"
  ],
  "requests": [
    {
      "h1": "今日菜单",
      "items": [
        [
          "红烧肉",
          38
        ],
        [
          "番茄炒蛋",
          18
        ],
        [
          "清炒时蔬",
          12
        ]
      ]
    },
    {
      "h1": "今日菜单 · 午市",
      "items": [
        [
          "红烧肉",
          38
        ],
        [
          "番茄炒蛋",
          18
        ],
        [
          "清炒时蔬",
          12
        ]
      ]
    },
    {
      "h1": "今日菜单 · 午市",
      "items": [
        [
          "红烧肉",
          38
        ],
        [
          "番茄炒蛋",
          20
        ],
        [
          "清炒时蔬",
          12
        ],
        [
          "酸辣汤",
          15
        ]
      ]
    }
  ],
  "bytes": {
    "source": 278,
    "body": 204
  },
  "static": {
    "file": 143,
    "body": 143
  },
  "pid": 123528,
  "php": "8.5.12",
  "revalidateFreq": 2
};
