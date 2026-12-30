// 候选 APK 实测载荷组成（出处：src/media/payloads.json，commit 60d34982652a，由 tools/ 测量生成后静态写入，避免运行时 fetch 时序问题）。
window.DSHU_DATA = {
  apkBytes: 798513900,
  apkMiB: 761.5222,
  apkMB: 798.5139,
  freeSpace: '3 GB',
  firstBoot: '2–5 分钟',
  androidMin: 'Android 9+',
  abi: 'arm64-v8a',
  version: '2026.12.30.0',
  model: 'DeepSeek-V4.1-Flash Max',
  segments: [
    { name: 'packages.zip', label: '离线 RPM 工具链', bytes: 540072226, mib: 515.05, pct: 67.63, color: '#2563eb' },
    { name: 'host.zip', label: 'DSHU Host', bytes: 112671167, mib: 107.45, pct: 14.11, color: '#15803d' },
    { name: 'fedora.oci.tar.xz', label: 'Fedora 45 镜像', bytes: 54198196, mib: 51.69, pct: 6.79, color: '#0891b2' },
    { name: 'usr.zip', label: 'Termux / PRoot 前缀', bytes: 46975423, mib: 44.80, pct: 5.88, color: '#a16207' },
    { name: 'nim.tar.xz', label: 'Nim 工具链', bytes: 26291948, mib: 25.07, pct: 3.29, color: '#7c3aed' },
    { name: 'other', label: 'APK 其余部分', bytes: 18304940, mib: 17.46, pct: 2.30, color: '#64748b' },
  ],
};
