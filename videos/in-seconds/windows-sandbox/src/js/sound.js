// 只在看得见的操作上落音。相对位置跟随对应句长。
function soundCues(layout) {
  const marks = [
    ['o2',.18,'chime',.42,.16], ['e2',.18,'tick',.28,.2], ['e3',.34,'tick',.46,.22],
    ['e4',.72,'pop',.45,.28], ['k1',.03,'whoosh',.32,.12], ['k4',.45,'blip',.29,.2],
    ['t1',.32,'pop',.4,.20], ['t2',.42,'chime',.43,.35], ['b1',.2,'tick',.31,.12],
    ['b2',.48,'blip',.38,.35], ['b3',.44,'tick',.33,.18], ['b4',.46,'tick',.25,.18],
    ['c1',.6,'thud',.35,.15], ['c2',.53,'chime',.38,.3],
  ];
  return marks.map(([id, fraction, name, gain, pan]) => {
    const cue = layout.cues[id];
    return {time:cue.start+cue.d*fraction, name, gain, pan};
  });
}
if (typeof module === 'object' && module.exports) module.exports = soundCues;
