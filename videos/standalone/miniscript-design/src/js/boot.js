// 制作期：某个场景的构建出错时只跳过这一场，其余场景照常构建（并行制作时互不连累）。
// 正式出片前会先跑 check.js；带着错误出片会在扫描里表现为空屏或缺注解，不会被放过去。
for (const id in SCENE_BUILDERS) {
  const build = SCENE_BUILDERS[id];
  SCENE_BUILDERS[id] = (ctx) => { try { return build(ctx); } catch (err) { console.error('场景 ' + id + ' 构建失败：' + (err && err.stack || err)); } };
}
window.READY = boot();
