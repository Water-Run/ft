// 比较图数据：本集 research/FACTS.md「比较图数据」的容量行，照录（十进制字节，1 KB = 1000 B）。
// 三集共用同一套坐标（1950–2030，1 KB–100 TB）与同一组介质配色（js/scale3d.js 的 W3.scale.fam）。
// 每行：year 年份；bytes 容量；cap 柱顶的容量；name 设备或介质名；sub 标签第三行的小字（可省）；fam 介质族（mag 磁 / opt 光 / fla 闪）；
//       extra 只在 FACTS 里、旁白没讲的行（样张默认不摆，?all=1 才摆）；src FACTS 里的定位。
(function () {
  const W3 = window.W3;
  W3.chartData = {
    caption: '一张单层 DVD 只有 4.7 GB，一张 CD 更小',          // 文案 f11
    capacity: [
      { year: 1982, bytes: 681574400, cap: '682 MB', name: 'CD（74 分钟）', fam: 'opt', src: '比较图数据 1982 CD' },
      { year: 1991, bytes: 2e7, cap: '20 MB', name: '首款闪存固态盘', fam: 'fla', src: '比较图数据 1991' },
      { year: 1996, bytes: 4.7e9, cap: '4.7 GB', name: 'DVD 单层', fam: 'opt', src: '比较图数据 1996' },
      { year: 2006, bytes: 5e10, cap: '50 GB', name: '蓝光双层', fam: 'opt', src: '比较图数据 2006' },
      { year: 2006, bytes: 3.2e10, cap: '32 GB', name: '闪存固态盘', fam: 'fla', src: '比较图数据 2006' },
      { year: 2022, bytes: 2e12, cap: '2 TB', name: '990 PRO 固态盘', fam: 'fla', src: '比较图数据 2022' },
      { year: 2024, bytes: 1e12, cap: '1 TB', name: 'microSD 卡', fam: 'fla', src: '比较图数据 2024' },
      { year: 2025, bytes: 3e13, cap: '30 TB', name: 'LTO-10 磁带', fam: 'mag', src: '比较图数据 2025' },
      { year: 2026, bytes: 4.4e13, cap: '44 TB', name: '硬盘（整机）', fam: 'mag', src: '比较图数据 2026' },
      { year: 2000, bytes: 1e11, cap: '100 GB', name: 'LTO-1 磁带', fam: 'mag', src: '比较图数据 2000 LTO-1', extra: true },
      { year: 2021, bytes: 1.8e13, cap: '18 TB', name: 'LTO-9 磁带', fam: 'mag', src: '比较图数据 2021 LTO-9', extra: true },
    ],
  };
})();
