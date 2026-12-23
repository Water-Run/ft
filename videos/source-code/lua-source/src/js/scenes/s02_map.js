// map：第 2 章「源码地图」。整章的画面都在 boards_intro.js 的 boardsMap（整屏板），这里只留场景本身。
// 事实：FACTS P01、P02、P03、P11；DATA.files（两个程序、20 个核心文件、12 个库文件）、DATA.counter。
scene('map', ({ root }) => { makeCamera(h('div', 'world', root)); });
