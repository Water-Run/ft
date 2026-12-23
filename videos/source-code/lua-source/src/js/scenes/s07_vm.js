// vm：第 7 章「解释循环」。整章的画面都在 boards_vm.js（整屏板），这里只留场景本身。
// 事实：FACTS P18、P19、P21、P60、Q04、Q19；DATA.chapters.vm（程序、各版回显、luac 列表）；C 源码逐字取自 lvm.c、ljumptab.h、ltm.c、lstrlib.c。
scene('vm', ({ root }) => { makeCamera(h('div', 'world', root)); });
