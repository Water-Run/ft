// 比较图数据：本集 research/FACTS.md「比较图数据」§4.1 的容量行，照录（十进制字节，1 KB = 1000 B）。
// 三集共用同一套坐标（1950–2030，1 KB–100 TB）与同一组介质配色（js/scale3d.js 的 W3.scale.fam）。
// 每行：year 年份；bytes 容量；cap 柱顶的容量；name 设备或介质名；sub 标签第三行的小字（可省）；fam 介质族（mag 磁 / opt 光 / fla 闪）；
//       extra 只在 FACTS 里、旁白没讲的行（样张默认不摆，?all=1 才摆）；src FACTS 里的定位。
(function () {
  const W3 = window.W3;
  W3.chartData = {
    caption: '一台 44 TB，是当年 3.75 MB 的一千多万倍',
    capacity: [
      { year: 1956, bytes: 3.75e6, cap: '3.75 MB', name: 'IBM 350 RAMAC', fam: 'mag', src: '§4.1 1956' },
      { year: 1970, bytes: 1e8, cap: '100 MB', name: 'IBM 3330', fam: 'mag', src: '§4.1 1970' },
      { year: 1971, bytes: 8e4, cap: '80 KB', name: '8 英寸软盘', fam: 'mag', src: '§4.1 1971' },
      { year: 1976, bytes: 1.1e5, cap: '110 KB', name: '5.25 英寸软盘', fam: 'mag', src: '§4.1 1976' },
      { year: 1986, bytes: 1474560, cap: '1.44 MB', name: '3.5 英寸软盘', fam: 'mag', src: '§4.1 1986' },
      { year: 2015, bytes: 2.5e12, cap: '2.5 TB', name: 'LTO-6 磁带', fam: 'mag', src: '§4.1 2015' },
      { year: 2025, bytes: 3e13, cap: '30 TB', name: 'LTO-10 磁带', fam: 'mag', src: '§4.1 2025' },
      { year: 2026, bytes: 4.4e13, cap: '44 TB', name: '硬盘（整机）', fam: 'mag', src: '§4.1 2026' },
      { year: 1961, bytes: 2.1e7, cap: '21 MB', name: 'IBM 1301', fam: 'mag', src: '§4.1 1961', extra: true },
      { year: 1965, bytes: 2.92e7, cap: '29.2 MB', name: 'IBM 2314', fam: 'mag', src: '§4.1 1965', extra: true },
      { year: 1973, bytes: 3.5e7, cap: '35 MB', name: 'IBM 3340', fam: 'mag', src: '§4.1 1973', extra: true },
    ],
  };
})();
