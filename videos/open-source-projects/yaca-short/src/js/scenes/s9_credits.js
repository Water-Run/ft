// 片尾：与开场最后一句是同一屏（yaca 的简介 + 名单），只停留片刻，整段片尾不超过 5 秒。
scene('credits', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1080, 1920);
  signoff(world, s.start - 4);
  sweep(world, 1650, s.start - 4, s.end - 0.1);
  const hold = s.end - s.start - 0.2;
  cam.track(s.start, { x: 540, y: 960, z: 1 }, [[s.start + 0.1, { x: 540 }, hold, { ease: 'none', sfx: false }]]);
});
