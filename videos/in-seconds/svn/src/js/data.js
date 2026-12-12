// 由 tools/gen_data.py 从 research/lab 生成，不要手改。
const SVN = {
  "revs": [
    {
      "n": 1,
      "label": "下载",
      "author": "team"
    },
    {
      "n": 2,
      "label": "免费下载",
      "author": "lin"
    },
    {
      "n": 3,
      "label": "免费下载原图",
      "author": "zhou"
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
  "stale": "svn: E160028: File '/index.html' is out of date",
  "conflict": "C    index.html",
  "count": 1,
  "update": "svn update",
  "file": "index.html"
};
if (typeof module !== 'undefined') module.exports = SVN;
