// 由 tools/gen_data.py 从 research/lab 生成，不要手改。
const SVN = {
  "version": "1.15.0",
  "revs": [
    {
      "n": 1,
      "label": "下载",
      "author": "team"
    },
    {
      "n": 2,
      "label": "免费下载",
      "author": "zhang"
    },
    {
      "n": 3,
      "label": "免费下载原图",
      "author": "lin"
    }
  ],
  "mine": "下载原图",
  "markers": [
    "<<<<<<< .mine",
    "<button>下载原图</button>",
    "||||||| .r1",
    "<button>下载</button>",
    "=======",
    "<button>免费下载</button>",
    ">>>>>>> .r2"
  ],
  "sidecars": [
    "index.html.mine",
    "index.html.r1",
    "index.html.r2"
  ],
  "stale": "svn: E160028: File '/index.html' is out of date",
  "conflict": "C    index.html",
  "resolved": "M       index.html",
  "updated": "U    index.html",
  "count": 1,
  "update": "svn update",
  "file": "index.html",
  "control": {
    "before": [
      "<h1>相册</h1>",
      "<p>照片</p>",
      "<button>下载</button>"
    ],
    "merged": [
      "<h1>我的相册</h1>",
      "<p>照片</p>",
      "<button>免费下载</button>"
    ],
    "status": "G    index.html"
  },
  "offline": {
    "del_line": "-<button>免费下载原图</button>",
    "add_line": "+<button>下载</button>",
    "err": "svn: E170013: Unable to connect to a repository"
  },
  "extra": {
    "subdir": "art/",
    "subdir_file": "hero.bin",
    "lock_ok": "'hero.bin' locked by user 'zhang'.",
    "lock_err": "svn: E160039: User 'lin' does not own lock on path '/art/hero.bin' (currently locked by 'zhang')"
  }
};
if (typeof module !== 'undefined') module.exports = SVN;
