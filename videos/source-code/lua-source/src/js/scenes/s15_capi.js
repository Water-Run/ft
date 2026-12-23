// capi：第 15 章「与 C 的边界」。整章的画面都在 boards_capi.js（整屏板），这里只留场景本身。
// 事实：FACTS P38–P41、Q13、Q22；宿主 research/lab/06_c_api.c 的源码与真实回显（out_07）；C 源码逐字取自 lapi.c、lbaselib.c、lcorolib.c、lua.c。
scene('capi', ({ root }) => { makeCamera(h('div', 'world', root)); });
