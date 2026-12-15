// 由 tools/gen_data.py 从 research/lab/ 生成，不要手改。
window.DATA = {
  "source": [
    "<!doctype html>",
    "<html lang=\"zh-CN\">",
    "<meta charset=\"utf-8\">",
    "<title>商品列表</title>",
    "<h1>商品列表</h1>",
    "<ul>",
    "<?php",
    "$db = new PDO('sqlite:shop.db');",
    "$rows = $db->query('SELECT * FROM goods');",
    "foreach ($rows as $p) {",
    "    echo \"<li>$p[name] $p[price] 元</li>\\n\";",
    "}",
    "?>",
    "</ul>"
  ],
  "phpFrom": 6,
  "phpTo": 12,
  "db": "shop.db",
  "table": "goods",
  "output": [
    "<!doctype html>",
    "<html lang=\"zh-CN\">",
    "<meta charset=\"utf-8\">",
    "<title>商品列表</title>",
    "<h1>商品列表</h1>",
    "<ul>",
    "<li>保温杯 59 元</li>",
    "<li>帆布包 79 元</li>",
    "<li>充电宝 99 元</li>",
    "</ul>"
  ],
  "requests": [
    {
      "h1": "商品列表",
      "items": [
        [
          "保温杯",
          59
        ],
        [
          "帆布包",
          79
        ],
        [
          "充电宝",
          99
        ]
      ]
    },
    {
      "h1": "商品列表 · 促销",
      "items": [
        [
          "保温杯",
          59
        ],
        [
          "帆布包",
          79
        ],
        [
          "充电宝",
          99
        ]
      ]
    },
    {
      "h1": "商品列表 · 促销",
      "items": [
        [
          "保温杯",
          49
        ],
        [
          "帆布包",
          79
        ],
        [
          "充电宝",
          99
        ],
        [
          "耳机",
          199
        ]
      ]
    }
  ],
  "bytes": {
    "source": 277,
    "body": 198
  },
  "static": {
    "name": "help.html",
    "file": 133,
    "body": 133
  },
  "pid": 207936,
  "php": "8.5.12",
  "revalidateFreq": 2
};
