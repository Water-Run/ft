// gc：第 14 章「回收」。画面都在 boards_gc0.js（g1–g33）与 boards_gc.js（g34 起）的整屏板，这里只留场景本身。
// 事实：FACTS F40–F47、P38–P42、Q11；DATA.chapters.gc（程序与真实回显）；C 源码逐字取自 lgc.c、lgc.h、lstate.c。
scene('gc', ({ root }) => { makeCamera(h('div', 'world', root)); });
