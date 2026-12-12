// 由 tools/gen_data.py 从实验回显生成，不要手改。
const GALLERY = {
  "width": 800,
  "height": 450,
  "hit": {
    "x": 640,
    "y": 240,
    "label": "已收藏",
    "saved": true,
    "target": "button"
  },
  "miss": {
    "x": 640,
    "y": 240,
    "label": "收藏",
    "saved": false,
    "target": "p"
  },
  "retry": {
    "x": 640,
    "y": 340,
    "label": "已收藏",
    "saved": true,
    "target": "button"
  },
  "undo": {
    "x": 640,
    "y": 340,
    "label": "收藏",
    "saved": false,
    "target": "button"
  },
  "dy": 100
};
const BOARD = {"screen":[800,500],"offset":[66,56],"drag":[[320,180],[149,171],[131,177],[260,204],[320,180]],"points":[[640,360],[298,342],[262,354],[520,408],[640,360]],"events":[{"event":"mousemove","x":640,"y":360,"buttons":0,"local":[574,304]},{"event":"mousedown","x":640,"y":360,"buttons":1,"local":[574,304]},{"event":"mousemove","x":526,"y":354,"buttons":1,"local":[460,298]},{"event":"mousemove","x":412,"y":348,"buttons":1,"local":[346,292]},{"event":"mousemove","x":298,"y":342,"buttons":1,"local":[232,286]},{"event":"mousemove","x":286,"y":346,"buttons":1,"local":[220,290]},{"event":"mousemove","x":274,"y":350,"buttons":1,"local":[208,294]},{"event":"mousemove","x":262,"y":354,"buttons":1,"local":[196,298]},{"event":"mousemove","x":348,"y":372,"buttons":1,"local":[282,316]},{"event":"mousemove","x":434,"y":390,"buttons":1,"local":[368,334]},{"event":"mousemove","x":520,"y":408,"buttons":1,"local":[454,352]},{"event":"mousemove","x":560,"y":392,"buttons":1,"local":[494,336]},{"event":"mousemove","x":600,"y":376,"buttons":1,"local":[534,320]},{"event":"mousemove","x":640,"y":360,"buttons":1,"local":[574,304]},{"event":"mouseup","x":640,"y":360,"buttons":0,"local":[574,304]}],"unscaled":[{"event":"mousemove","x":320,"y":180,"buttons":0,"local":[254,124]},{"event":"mousedown","x":320,"y":180,"buttons":1,"local":[254,124]},{"event":"mousemove","x":263,"y":177,"buttons":1,"local":[197,121]},{"event":"mousemove","x":206,"y":174,"buttons":1,"local":[140,118]},{"event":"mousemove","x":149,"y":171,"buttons":1,"local":[83,115]},{"event":"mousemove","x":143,"y":173,"buttons":1,"local":[77,117]},{"event":"mousemove","x":137,"y":175,"buttons":1,"local":[71,119]},{"event":"mousemove","x":131,"y":177,"buttons":1,"local":[65,121]},{"event":"mousemove","x":174,"y":186,"buttons":1,"local":[108,130]},{"event":"mousemove","x":217,"y":195,"buttons":1,"local":[151,139]},{"event":"mousemove","x":260,"y":204,"buttons":1,"local":[194,148]},{"event":"mousemove","x":280,"y":196,"buttons":1,"local":[214,140]},{"event":"mousemove","x":300,"y":188,"buttons":1,"local":[234,132]},{"event":"mousemove","x":320,"y":180,"buttons":1,"local":[254,124]},{"event":"mouseup","x":320,"y":180,"buttons":0,"local":[254,124]}],"undo":{"undoAt":[672,443],"point":[1344,886],"clicked":[{"event":"mousedown","x":1344,"y":886,"button":0,"target":"undo"},{"event":"mouseup","x":1344,"y":886,"button":0,"target":"undo"},{"event":"click","x":1344,"y":886,"button":0,"target":"undo"}],"changed":true,"restored":true},"viewport":[1600,1000],"factor":[2.0,2.0],"moveCount":12};
if (typeof module !== 'undefined') module.exports = {GALLERY, BOARD};
