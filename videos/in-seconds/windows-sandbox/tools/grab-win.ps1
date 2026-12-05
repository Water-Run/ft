# 从一台 Windows 11 电脑上取本片用到的真实界面素材：默认壁纸、系统图标（256 像素）、Segoe UI Variable 字体。
# 这些是微软的素材，不随本仓库的 GPL 授出，所以只放在本机的 src/win/（本片 .gitignore 忽略），由这个脚本重新取得。
# 用法（Windows PowerShell 5.1，自带 .NET Framework 的 System.Drawing）：powershell -ExecutionPolicy Bypass -File videos/in-seconds/windows-sandbox/tools/grab-win.ps1
$ErrorActionPreference = 'Stop'
$out = Join-Path $PSScriptRoot '..\src\win'
New-Item -ItemType Directory -Force $out | Out-Null

# 壁纸：Windows 11 默认的浅色与深色两张
Copy-Item 'C:\Windows\Web\Wallpaper\Windows\img0.jpg' (Join-Path $out 'wall-light.jpg') -Force
Copy-Item 'C:\Windows\Web\Wallpaper\Windows\img19.jpg' (Join-Path $out 'wall-dark.jpg') -Force
# 字体：Segoe UI Variable（Windows 11 的界面字体）与 Segoe Fluent Icons（开始按钮等图形）
Copy-Item 'C:\Windows\Fonts\SegUIVar.ttf' (Join-Path $out 'SegUIVar.ttf') -Force
Copy-Item 'C:\Windows\Fonts\SegoeIcons.ttf' (Join-Path $out 'SegoeIcons.ttf') -Force

Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System; using System.Drawing; using System.Drawing.Imaging; using System.Runtime.InteropServices;
public static class Jumbo {
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
  public struct SHFILEINFO { public IntPtr hIcon; public int iIcon; public uint dwAttributes;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 260)] public string szDisplayName;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 80)] public string szTypeName; }
  [DllImport("shell32.dll", CharSet = CharSet.Unicode)] static extern IntPtr SHGetFileInfo(string p, uint a, ref SHFILEINFO i, uint s, uint f);
  [DllImport("shell32.dll", EntryPoint = "SHGetFileInfoW")] static extern IntPtr SHGetFileInfoPidl(IntPtr p, uint a, ref SHFILEINFO i, uint s, uint f);
  [DllImport("shell32.dll")] static extern int SHGetSpecialFolderLocation(IntPtr h, int csidl, out IntPtr pidl);
  [DllImport("shell32.dll")] static extern int SHGetImageList(int i, ref Guid g, out IImageList l);
  [DllImport("user32.dll")] static extern bool DestroyIcon(IntPtr h);
  [ComImport, Guid("46EB5926-582E-4017-9FDF-E8998DAA0950"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface IImageList {
    [PreserveSig] int Add(IntPtr a, IntPtr b, ref int c); [PreserveSig] int ReplaceIcon(int i, IntPtr h, ref int p);
    [PreserveSig] int SetOverlayImage(int a, int b); [PreserveSig] int Replace(int i, IntPtr a, IntPtr b);
    [PreserveSig] int AddMasked(IntPtr a, int c, ref int p); [PreserveSig] int Draw(IntPtr p);
    [PreserveSig] int Remove(int i); [PreserveSig] int GetIcon(int i, int f, ref IntPtr h); }
  static void Write(int index, string png) {
    Guid g = new Guid("46EB5926-582E-4017-9FDF-E8998DAA0950"); IImageList l; SHGetImageList(4, ref g, out l);   // SHIL_JUMBO：256 像素
    IntPtr h = IntPtr.Zero; l.GetIcon(index, 1, ref h);
    // 按位图本身的 alpha 通道取出（Icon.ToBitmap 会丢掉半透明）
    {
      var info = new ICONINFO(); GetIconInfo(h, out info);
      using (var color = Image.FromHbitmap(info.hbmColor)) {
        var rect = new Rectangle(0, 0, color.Width, color.Height);
        var src = color.LockBits(rect, ImageLockMode.ReadOnly, color.PixelFormat);
        using (var dst = new Bitmap(color.Width, color.Height, src.Stride, PixelFormat.Format32bppArgb, src.Scan0)) dst.Save(png, ImageFormat.Png);
        color.UnlockBits(src);
      }
      DeleteObject(info.hbmColor); DeleteObject(info.hbmMask);
    }
    DestroyIcon(h);
  }
  [StructLayout(LayoutKind.Sequential)] public struct ICONINFO { public bool fIcon; public int x; public int y; public IntPtr hbmMask; public IntPtr hbmColor; }
  [DllImport("user32.dll")] static extern bool GetIconInfo(IntPtr h, out ICONINFO i);
  [DllImport("gdi32.dll")] static extern bool DeleteObject(IntPtr o);
  // 按文件名或扩展名取图标；attr=0x10 表示文件夹
  public static void ByPath(string path, uint attr, bool fake, string png) {
    var i = new SHFILEINFO(); SHGetFileInfo(path, attr, ref i, (uint)Marshal.SizeOf(i), 0x4000u | (fake ? 0x10u : 0u)); Write(i.iIcon, png); }
  public static void ByCsidl(int csidl, string png) {
    IntPtr pidl; SHGetSpecialFolderLocation(IntPtr.Zero, csidl, out pidl);
    var i = new SHFILEINFO(); SHGetFileInfoPidl(pidl, 0, ref i, (uint)Marshal.SizeOf(i), 0x4000u | 0x8u); Write(i.iIcon, png); Marshal.FreeCoTaskMem(pidl); }
}
"@

$icons = @(
  @('folder', 'x', 0x10, $true), @('zip', 'x.zip', 0x80, $true), @('exe', 'x.exe', 0x80, $true),
  @('jpg', 'x.jpg', 0x80, $true), @('dll', 'x.dll', 0x80, $true), @('sys', 'x.sys', 0x80, $true), @('iso', 'x.iso', 0x80, $true), @('wsb', 'x.wsb', 0x80, $true), @('txt', 'x.txt', 0x80, $true),
  @('sandbox', 'C:\Windows\System32\WindowsSandbox.exe', 0, $false),
  @('explorer', 'C:\Windows\explorer.exe', 0, $false),
  @('features', 'C:\Windows\System32\OptionalFeatures.exe', 0, $false),
  @('edge', 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', 0, $false),
  @('settings', 'C:\Windows\ImmersiveControlPanel\SystemSettings.exe', 0, $false)
)
foreach ($i in $icons) { [Jumbo]::ByPath($i[1], [uint32]$i[2], $i[3], (Join-Path $out "ico-$($i[0]).png")) }
[Jumbo]::ByCsidl(0x0a, (Join-Path $out 'ico-bin.png'))      # 回收站
# 「照片」：Windows 自带主题里的一张风景照
Copy-Item 'C:\Windows\Web\Wallpaper\ThemeA\img20.jpg' (Join-Path $out 'photo.jpg') -Force
# 应用商店应用（记事本、终端、照片、沙盒）自带的 256 像素图标
$apps = @{ notepad = @('Microsoft.WindowsNotepad', 'Assets\NotepadAppList.targetsize-256_altform-unplated.png');
  terminal = @('Microsoft.WindowsTerminal', 'Images\Square44x44Logo.targetsize-256_altform-unplated.png');
  photos = @('Microsoft.Windows.Photos', 'Assets\Retail\PhotosAppList.targetsize-256_altform-unplated.png');
  sbapp = @('MicrosoftWindows.WindowsSandbox', 'Images\Square44x44Logo.altform-unplated_targetsize-256.png') }
foreach ($k in $apps.Keys) { $pk = Get-AppxPackage $apps[$k][0] | Select-Object -First 1; if ($pk) { $f = Join-Path $pk.InstallLocation $apps[$k][1]; if (Test-Path $f) { Copy-Item $f (Join-Path $out "app-$k.png") -Force } else { "缺少 $f" } } }
# 系统提示音
$media = Join-Path $out 'media'; New-Item -ItemType Directory -Force $media | Out-Null
foreach ($n in 'Windows Background', 'Windows Notify System Generic', 'Windows Recycle', 'Windows Hardware Insert', 'Windows Navigation Start', 'Windows Ding', 'Windows Unlock', 'Windows Logon') {
  $f = "C:\Windows\Media\$n.wav"; if (Test-Path $f) { Copy-Item $f (Join-Path $media (($n -replace ' ', '-') + '.wav')) -Force }
}
# 命令行工具 wsb 的帮助（历史一段的终端画面照录这段输出）
$wsb = Get-Command wsb -ErrorAction SilentlyContinue
if ($wsb) { & wsb --help | Out-File -Encoding utf8 (Join-Path $out 'wsb-help.txt') }
Get-ChildItem $out | Select-Object Name, Length | Format-Table -AutoSize | Out-String
