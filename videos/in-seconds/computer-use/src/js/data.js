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
const BOARD = {"screen":[800,500],"offset":[124,52],"drag":[[320,180],[265,176],[218,173],[193,169],[175,175],[178,177],[246,189],[271,192],[286,198],[320,192],[323,187],[309,186],[320,180]],"points":[[640,360],[530,352],[436,346],[386,338],[350,350],[356,354],[492,378],[542,384],[572,396],[640,384],[646,374],[618,372],[640,360]],"events":[{"event":"mousemove","x":640,"y":360,"buttons":0,"local":[516,308]},{"event":"mousedown","x":640,"y":360,"buttons":1,"local":[516,308]},{"event":"mousemove","x":530,"y":352,"buttons":1,"local":[406,300]},{"event":"mousemove","x":436,"y":346,"buttons":1,"local":[312,294]},{"event":"mousemove","x":386,"y":338,"buttons":1,"local":[262,286]},{"event":"mousemove","x":350,"y":350,"buttons":1,"local":[226,298]},{"event":"mousemove","x":356,"y":354,"buttons":1,"local":[232,302]},{"event":"mousemove","x":492,"y":378,"buttons":1,"local":[368,326]},{"event":"mousemove","x":542,"y":384,"buttons":1,"local":[418,332]},{"event":"mousemove","x":572,"y":396,"buttons":1,"local":[448,344]},{"event":"mousemove","x":640,"y":384,"buttons":1,"local":[516,332]},{"event":"mousemove","x":646,"y":374,"buttons":1,"local":[522,322]},{"event":"mousemove","x":618,"y":372,"buttons":1,"local":[494,320]},{"event":"mousemove","x":640,"y":360,"buttons":1,"local":[516,308]},{"event":"mouseup","x":640,"y":360,"buttons":0,"local":[516,308]}],"unscaled":[{"event":"mousemove","x":320,"y":180,"buttons":0,"local":[196,128]},{"event":"mousedown","x":320,"y":180,"buttons":1,"local":[196,128]},{"event":"mousemove","x":265,"y":176,"buttons":1,"local":[141,124]},{"event":"mousemove","x":218,"y":173,"buttons":1,"local":[94,121]},{"event":"mousemove","x":193,"y":169,"buttons":1,"local":[69,117]},{"event":"mousemove","x":175,"y":175,"buttons":1,"local":[51,123]},{"event":"mousemove","x":178,"y":177,"buttons":1,"local":[54,125]},{"event":"mousemove","x":246,"y":189,"buttons":1,"local":[122,137]},{"event":"mousemove","x":271,"y":192,"buttons":1,"local":[147,140]},{"event":"mousemove","x":286,"y":198,"buttons":1,"local":[162,146]},{"event":"mousemove","x":320,"y":192,"buttons":1,"local":[196,140]},{"event":"mousemove","x":323,"y":187,"buttons":1,"local":[199,135]},{"event":"mousemove","x":309,"y":186,"buttons":1,"local":[185,134]},{"event":"mousemove","x":320,"y":180,"buttons":1,"local":[196,128]},{"event":"mouseup","x":320,"y":180,"buttons":0,"local":[196,128]}],"undo":{"undoAt":[672,443],"point":[1344,886],"clicked":[{"event":"mousedown","x":1344,"y":886,"button":0,"target":"undo"},{"event":"mouseup","x":1344,"y":886,"button":0,"target":"undo"},{"event":"click","x":1344,"y":886,"button":0,"target":"undo"}],"changed":true,"restored":true},"coverage":{"wing":7099,"selected":7099,"spill":0,"missed":0},"viewport":[1600,1000],"factor":[2.0,2.0],"moveCount":12};
if (typeof module !== 'undefined') module.exports = {GALLERY, BOARD};
