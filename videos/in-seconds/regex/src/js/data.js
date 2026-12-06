// 由 tools/gen_data.py 从 research/lab/out_*.txt 生成，不要手改
window.DATA = {
 "text": "订单 730261 于 2026-11-28 发货，2026-12-01 送达",
 "steps": [
  {
   "pattern": "2026",
   "spans": [
    [
     12,
     16,
     "2026"
    ],
    [
     26,
     30,
     "2026"
    ]
   ]
  },
  {
   "pattern": "\\d",
   "spans": [
    [
     3,
     4,
     "7"
    ],
    [
     4,
     5,
     "3"
    ],
    [
     5,
     6,
     "0"
    ],
    [
     6,
     7,
     "2"
    ],
    [
     7,
     8,
     "6"
    ],
    [
     8,
     9,
     "1"
    ],
    [
     12,
     13,
     "2"
    ],
    [
     13,
     14,
     "0"
    ],
    [
     14,
     15,
     "2"
    ],
    [
     15,
     16,
     "6"
    ],
    [
     17,
     18,
     "1"
    ],
    [
     18,
     19,
     "1"
    ],
    [
     20,
     21,
     "2"
    ],
    [
     21,
     22,
     "8"
    ],
    [
     26,
     27,
     "2"
    ],
    [
     27,
     28,
     "0"
    ],
    [
     28,
     29,
     "2"
    ],
    [
     29,
     30,
     "6"
    ],
    [
     31,
     32,
     "1"
    ],
    [
     32,
     33,
     "2"
    ],
    [
     34,
     35,
     "0"
    ],
    [
     35,
     36,
     "1"
    ]
   ]
  },
  {
   "pattern": "\\d{4}",
   "spans": [
    [
     3,
     7,
     "7302"
    ],
    [
     12,
     16,
     "2026"
    ],
    [
     26,
     30,
     "2026"
    ]
   ]
  },
  {
   "pattern": "\\d{4}-",
   "spans": [
    [
     12,
     17,
     "2026-"
    ],
    [
     26,
     31,
     "2026-"
    ]
   ]
  },
  {
   "pattern": "\\d{4}-\\d{2}",
   "spans": [
    [
     12,
     19,
     "2026-11"
    ],
    [
     26,
     33,
     "2026-12"
    ]
   ]
  },
  {
   "pattern": "\\d{4}-\\d{2}-",
   "spans": [
    [
     12,
     20,
     "2026-11-"
    ],
    [
     26,
     34,
     "2026-12-"
    ]
   ]
  },
  {
   "pattern": "\\d{4}-\\d{2}-\\d{2}",
   "spans": [
    [
     12,
     22,
     "2026-11-28"
    ],
    [
     26,
     36,
     "2026-12-01"
    ]
   ]
  }
 ],
 "pieces": [
  "\\d",
  "\\d",
  "\\d",
  "\\d",
  "-",
  "\\d",
  "\\d",
  "-",
  "\\d",
  "\\d"
 ],
 "scan": [
  {
   "pos": 0,
   "ch": "订",
   "match": null,
   "depth": 0,
   "want": "\\d",
   "got": "订"
  },
  {
   "pos": 1,
   "ch": "单",
   "match": null,
   "depth": 0,
   "want": "\\d",
   "got": "单"
  },
  {
   "pos": 2,
   "ch": " ",
   "match": null,
   "depth": 0,
   "want": "\\d",
   "got": " "
  },
  {
   "pos": 3,
   "ch": "7",
   "match": null,
   "depth": 4,
   "want": "-",
   "got": "6"
  },
  {
   "pos": 4,
   "ch": "3",
   "match": null,
   "depth": 4,
   "want": "-",
   "got": "1"
  },
  {
   "pos": 5,
   "ch": "0",
   "match": null,
   "depth": 4,
   "want": "-",
   "got": " "
  },
  {
   "pos": 6,
   "ch": "2",
   "match": null,
   "depth": 3,
   "want": "\\d",
   "got": " "
  },
  {
   "pos": 7,
   "ch": "6",
   "match": null,
   "depth": 2,
   "want": "\\d",
   "got": " "
  },
  {
   "pos": 8,
   "ch": "1",
   "match": null,
   "depth": 1,
   "want": "\\d",
   "got": " "
  },
  {
   "pos": 9,
   "ch": " ",
   "match": null,
   "depth": 0,
   "want": "\\d",
   "got": " "
  },
  {
   "pos": 10,
   "ch": "于",
   "match": null,
   "depth": 0,
   "want": "\\d",
   "got": "于"
  },
  {
   "pos": 11,
   "ch": " ",
   "match": null,
   "depth": 0,
   "want": "\\d",
   "got": " "
  },
  {
   "pos": 12,
   "ch": "2",
   "match": "2026-11-28",
   "depth": 10,
   "want": "",
   "got": ""
  },
  {
   "pos": 22,
   "ch": " ",
   "match": null,
   "depth": 0,
   "want": "\\d",
   "got": " "
  },
  {
   "pos": 23,
   "ch": "发",
   "match": null,
   "depth": 0,
   "want": "\\d",
   "got": "发"
  },
  {
   "pos": 24,
   "ch": "货",
   "match": null,
   "depth": 0,
   "want": "\\d",
   "got": "货"
  },
  {
   "pos": 25,
   "ch": "，",
   "match": null,
   "depth": 0,
   "want": "\\d",
   "got": "，"
  },
  {
   "pos": 26,
   "ch": "2",
   "match": "2026-12-01",
   "depth": 10,
   "want": "",
   "got": ""
  },
  {
   "pos": 36,
   "ch": " ",
   "match": null,
   "depth": 0,
   "want": "\\d",
   "got": " "
  },
  {
   "pos": 37,
   "ch": "送",
   "match": null,
   "depth": 0,
   "want": "\\d",
   "got": "送"
  },
  {
   "pos": 38,
   "ch": "达",
   "match": null,
   "depth": 0,
   "want": "\\d",
   "got": "达"
  }
 ],
 "more": [
  {
   "pattern": "\\d+",
   "text": "订单 730261 于 2026-11-28 发货，2026-12-01 送达",
   "spans": [
    [
     3,
     9,
     "730261"
    ],
    [
     12,
     16,
     "2026"
    ],
    [
     17,
     19,
     "11"
    ],
    [
     20,
     22,
     "28"
    ],
    [
     26,
     30,
     "2026"
    ],
    [
     31,
     33,
     "12"
    ],
    [
     34,
     36,
     "01"
    ]
   ]
  },
  {
   "pattern": "\\d*",
   "text": "订单 730261 于 2026-11-28 发货，2026-12-01 送达",
   "spans": [
    [
     0,
     0,
     ""
    ],
    [
     1,
     1,
     ""
    ],
    [
     2,
     2,
     ""
    ],
    [
     3,
     9,
     "730261"
    ],
    [
     9,
     9,
     ""
    ],
    [
     10,
     10,
     ""
    ],
    [
     11,
     11,
     ""
    ],
    [
     12,
     16,
     "2026"
    ],
    [
     16,
     16,
     ""
    ],
    [
     17,
     19,
     "11"
    ],
    [
     19,
     19,
     ""
    ],
    [
     20,
     22,
     "28"
    ],
    [
     22,
     22,
     ""
    ],
    [
     23,
     23,
     ""
    ],
    [
     24,
     24,
     ""
    ],
    [
     25,
     25,
     ""
    ],
    [
     26,
     30,
     "2026"
    ],
    [
     30,
     30,
     ""
    ],
    [
     31,
     33,
     "12"
    ],
    [
     33,
     33,
     ""
    ],
    [
     34,
     36,
     "01"
    ],
    [
     36,
     36,
     ""
    ],
    [
     37,
     37,
     ""
    ],
    [
     38,
     38,
     ""
    ],
    [
     39,
     39,
     ""
    ]
   ]
  },
  {
   "pattern": "2026-1.",
   "text": "订单 730261 于 2026-11-28 发货，2026-12-01 送达",
   "spans": [
    [
     12,
     19,
     "2026-11"
    ],
    [
     26,
     33,
     "2026-12"
    ]
   ]
  },
  {
   "pattern": "2026-1[12]",
   "text": "订单 730261 于 2026-11-28 发货，2026-12-01 送达",
   "spans": [
    [
     12,
     19,
     "2026-11"
    ],
    [
     26,
     33,
     "2026-12"
    ]
   ]
  },
  {
   "pattern": "发货|送达",
   "text": "订单 730261 于 2026-11-28 发货，2026-12-01 送达",
   "spans": [
    [
     23,
     25,
     "发货"
    ],
    [
     37,
     39,
     "送达"
    ]
   ]
  },
  {
   "pattern": "[0-9]{4}-[0-9]{2}-[0-9]{2}",
   "text": "订单 730261 于 2026-11-28 发货，2026-12-01 送达",
   "spans": [
    [
     12,
     22,
     "2026-11-28"
    ],
    [
     26,
     36,
     "2026-12-01"
    ]
   ]
  },
  {
   "pattern": "\\d{4}-\\d{2}-\\d{2}",
   "text": "截止 2026-13-45",
   "spans": [
    [
     3,
     13,
     "2026-13-45"
    ]
   ]
  }
 ],
 "dateError": "ValueError: month must be in 1..12, not 13",
 "backtrack": [
  {
   "n": 14,
   "ms": 1.67,
   "safe_us": 1.7
  },
  {
   "n": 15,
   "ms": 6.1,
   "safe_us": 2.0
  },
  {
   "n": 16,
   "ms": 15.92,
   "safe_us": 2.1
  },
  {
   "n": 17,
   "ms": 48.44,
   "safe_us": 2.2
  },
  {
   "n": 18,
   "ms": 80.66,
   "safe_us": 2.5
  },
  {
   "n": 19,
   "ms": 172.79,
   "safe_us": 2.6
  },
  {
   "n": 20,
   "ms": 329.8,
   "safe_us": 2.7
  },
  {
   "n": 21,
   "ms": 688.07,
   "safe_us": 3.3
  },
  {
   "n": 22,
   "ms": 1436.11,
   "safe_us": 3.4
  },
  {
   "n": 23,
   "ms": 2830.95,
   "safe_us": 3.6
  },
  {
   "n": 24,
   "ms": 5154.27,
   "safe_us": 3.7
  }
 ],
 "email": {
  "n": 6343,
  "kinds": "gqlgqleeeegqeeeeegqgqlgqlgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggalgqleeeeeeeeeaeeeagqlgqleeeegqeeeeeggqlgqlgqleeeegqeeeeegqggqleegqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggalgqleeeeeeeeeaeeeagqlgqleeeegqeeeeeggqlgqlgqleeeegqeeeeegqggqlgqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqleegqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqagqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggalgqleeeeeeeeeaeeeagqlgqleeeegqeeeeeggqlgqlgqleeeegqeeeeegqgqeegqlgqleeeegqeeeeegqgqllgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqleegqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqgqlllgqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqleegqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqgqlgqlgqleeeegqeeeeegqgqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggalgqleeeeeeeeeaeeeagqlgqleeeegqeeeeeggqlgqlgqleeeegqeeeeegqggqleegqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggalgqleeeeeeeeeaeeeagqlgqleeeegqeeeeeggqlgqlgqleeeegqeeeeegqggqlgqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqleegqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqeegqlgqleeeegqeeeeegqgagqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggalgqleeeeeeeeeaeeeagqlgqleeeegqeeeeeggqlgqlgqleeeegqeeeeegqgqlgqlgqleeeegqeeeeegqgqlgqlgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggalgqleeeeeeeeeaeeeagqlgqleeeegqeeeeeggqlgqlgqleeeegqeeeeegqggqleegqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggalgqleeeeeeeeeaeeeagqlgqleeeegqeeeeeggqlgqlgqleeeegqeeeeegqggqlgqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqleegqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqagqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggalgqleeeeeeeeeaeeeagqlgqleeeegqeeeeeggqlgqlgqleeeegqeeeeegqgqeegqlgqleeeegqeeeeegqgqllgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqleegqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqgqlllgqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqleegqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqgqlgqlgqleeeegqeeeeegqgqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggalgqleeeeeeeeeaeeeagqlgqleeeegqeeeeeggqlgqlgqleeeegqeeeeegqggqleegqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggalgqleeeeeeeeeaeeeagqlgqleeeegqeeeeeggqlgqlgqleeeegqeeeeegqggqlgqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqleegqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqeegqlgqleeeegqeeeeegqggqlleeqgqlgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggalgqleeeeeeeeeaeeeagqlgqleeeegqeeeeeggqlgqlgqleeeegqeeeeegqggqleegqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggalgqleeeeeeeeeaeeeagqlgqleeeegqeeeeeggqlgqlgqleeeegqeeeeegqggqlgqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqleegqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqagqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggalgqleeeeeeeeeaeeeagqlgqleeeegqeeeeeggqlgqlgqleeeegqeeeeegqgqeegqlgqleeeegqeeeeegqgqllgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqleegqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqgqlllgqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqleegqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqgqlgqlgqleeeegqeeeeegqgqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggalgqleeeeeeeeeaeeeagqlgqleeeegqeeeeeggqlgqlgqleeeegqeeeeegqggqleegqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggalgqleeeeeeeeeaeeeagqlgqleeeegqeeeeeggqlgqlgqleeeegqeeeeegqggqlgqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqleegqlgqleeeegqeeeeegqgqleeeeeeeeeeeeeeeeeeeeeeeeeeeeeqgqlgqlgqleeeegqeeeeegqaeeagqleeeeeeeeeeeeeeeeeeeeeggaeegeeeeeeeeeeeaeeegqeegqlgqleeeegqeeeeegqggqeegqlgqleeeegqeeeeegqggqgqleeqg"
 }
};
