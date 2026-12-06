// 比较图数据：本集 research/FACTS.md「比较图数据」的容量行，照录（十进制字节，1 KB = 1000 B）。
// 三集共用同一套坐标（1950–2030，1 KB–100 TB）与同一组介质配色（js/scale3d.js 的 W3.scale.fam）。
// 每行：year 年份；bytes 容量；cap 柱顶的容量；name 设备或介质名；sub 标签第三行的小字（可省）；fam 介质族（mag 磁 / opt 光 / fla 闪）；
//       extra 只在 FACTS 里、旁白没讲的行（样张默认不摆，?all=1 才摆）；src FACTS 里的定位。
(function () {
  const W3 = window.W3;
  W3.chartData = {
    caption: '二十四年，同一张盘，容量涨了七十多倍',          // 文案 d18
    capacity: [
      { year: 1982, bytes: 681574400, cap: '682 MB', name: 'CD（74 分钟）', fam: 'opt', src: '比较图数据 1982 CD-DA 标准盘' },
      { year: 1983, bytes: 10485760, cap: '10 MB', name: 'PC/XT 硬盘', sub: '（对照）', fam: 'mag', src: '比较图数据 1983 IBM PC/XT' },
      { year: 1996, bytes: 4.7e9, cap: '4.7 GB', name: 'DVD 单层', fam: 'opt', src: '比较图数据 1996 DVD-5' },
      { year: 2006, bytes: 5e10, cap: '50 GB', name: '蓝光双层', fam: 'opt', src: '比较图数据 2006 BD-ROM 双层' },
      { year: 1982, bytes: 734003200, cap: '734 MB', name: 'CD（80 分钟）', fam: 'opt', src: '比较图数据 1982 CD-DA 扩展盘', extra: true },
      { year: 1990, bytes: 737280000, cap: '737 MB', name: 'CD-R（80 分钟盘）', fam: 'opt', src: '比较图数据 1990 CD-R', extra: true },
      { year: 1996, bytes: 8.5e9, cap: '8.5 GB', name: 'DVD 双层', fam: 'opt', src: '比较图数据 1996 DVD-9', extra: true },
      { year: 2006, bytes: 2.5e10, cap: '25 GB', name: '蓝光单层', fam: 'opt', src: '比较图数据 2006 BD-ROM 单层', extra: true },
      { year: 2010, bytes: 1.28e11, cap: '128 GB', name: 'BDXL 四层', fam: 'opt', src: '比较图数据 2010 BDXL', extra: true },
      { year: 2016, bytes: 1e11, cap: '100 GB', name: '超高清蓝光', fam: 'opt', src: '比较图数据 2016 超高清蓝光', extra: true },
    ],
  };
})();
