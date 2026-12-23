// parse：第 5 章「边读边生成」。整章的画面都在 boards_parse.js 与 boards_parse2.js（整屏板），这里只留场景本身。
// 事实：FACTS P12、P13、P15、P48、Q03、Q18；DATA.chapters.parse（源码与 luac 列表）；C 源码逐字取自 lparser.h、lparser.c、lobject.h、lcode.c。
scene('parse', ({ root }) => { makeCamera(h('div', 'world', root)); });
