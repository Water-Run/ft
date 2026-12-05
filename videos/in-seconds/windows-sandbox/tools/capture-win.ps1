# 截取真实的 Windows 界面，作为本片仿真界面的样本与素材：只截目标程序自己的窗口（PrintWindow），不截整个屏幕。
# 1）「Windows 功能」对话框；2）Windows 沙盒窗口（启动后等桌面出现）；3）关闭沙盒时的确认框。结束时取消对话框并关闭沙盒。
# 输出到 src/win/（不入库）。用法：powershell -ExecutionPolicy Bypass -File videos/in-seconds/windows-sandbox/tools/capture-win.ps1
param([switch]$CloseOnly, [switch]$FeaturesOnly)   # CloseOnly：只对已经开着的沙盒截关闭确认框；FeaturesOnly：只截「Windows 功能」
$ErrorActionPreference = 'Stop'
$out = Join-Path $PSScriptRoot '..\src\win'
New-Item -ItemType Directory -Force $out | Out-Null
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System; using System.Drawing; using System.Drawing.Imaging; using System.Runtime.InteropServices; using System.Text; using System.Collections.Generic;
public static class Cap {
  [DllImport("user32.dll")] public static extern bool SetProcessDpiAwarenessContext(IntPtr c);
  [DllImport("user32.dll")] static extern bool PrintWindow(IntPtr h, IntPtr hdc, uint f);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr h, int a, out RECT r, int s);
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f, IntPtr l);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  public struct RECT { public int L, T, R, B; }
  public static List<string> List() {
    var r = new List<string>();
    EnumWindows((h, l) => { if (IsWindowVisible(h)) { var s = new StringBuilder(256); GetWindowText(h, s, 256); uint p; GetWindowThreadProcessId(h, out p); if (s.Length > 0) r.Add(h.ToInt64() + "|" + p + "|" + s); } return true; }, IntPtr.Zero);
    return r;
  }
  // 以管理员权限运行的窗口不响应 PrintWindow：先放到最前面，再按它在屏幕上的范围截取
  public static string ScreenShot(long hw, string png) {
    IntPtr h = new IntPtr(hw); SetForegroundWindow(h); System.Threading.Thread.Sleep(800);
    RECT f; DwmGetWindowAttribute(h, 9, out f, 16);
    using (var bmp = new Bitmap(f.R - f.L, f.B - f.T, PixelFormat.Format32bppArgb)) {
      using (var g = Graphics.FromImage(bmp)) g.CopyFromScreen(f.L, f.T, 0, 0, bmp.Size);
      bmp.Save(png, ImageFormat.Png); return bmp.Width + "x" + bmp.Height;
    }
  }
  public static string Shot(long hw, string png) {
    IntPtr h = new IntPtr(hw); RECT r; GetWindowRect(h, out r); RECT f; DwmGetWindowAttribute(h, 9, out f, 16);
    int w = r.R - r.L, hh = r.B - r.T;
    using (var bmp = new Bitmap(w, hh, PixelFormat.Format32bppArgb)) {
      using (var g = Graphics.FromImage(bmp)) { var dc = g.GetHdc(); PrintWindow(h, dc, 2); g.ReleaseHdc(dc); }
      // 去掉不可见的外边框，只留 DWM 画出来的窗口
      var crop = Rectangle.Intersect(new Rectangle(f.L - r.L, f.T - r.T, f.R - f.L, f.B - f.T), new Rectangle(0, 0, w, hh));
      if (crop.Width <= 0 || crop.Height <= 0) crop = new Rectangle(0, 0, w, hh);
      using (var c = bmp.Clone(crop, PixelFormat.Format32bppArgb)) c.Save(png, ImageFormat.Png);
      return crop.Width + "x" + crop.Height;
    }
  }
}
"@
[Cap]::SetProcessDpiAwarenessContext([IntPtr](-4)) | Out-Null   # 按物理像素取窗口范围
function Find-Win($pattern, $seconds) {
  $end = (Get-Date).AddSeconds($seconds)
  while ((Get-Date) -lt $end) {
    $hit = [Cap]::List() | Where-Object { ($_ -split '\|', 3)[2] -match $pattern } | Select-Object -First 1
    if ($hit) { return [int64](($hit -split '\|')[0]) }
    Start-Sleep -Milliseconds 500
  }
  return $null
}
$WM_CLOSE = 0x10

if (-not $CloseOnly) {
# 1）Windows 功能
Start-Process OptionalFeatures.exe
$h = Find-Win '^Windows (功能|Features)$' 20
if ($h) { Start-Sleep -Seconds 12; "features " + [Cap]::ScreenShot($h, (Join-Path $out 'shot-features.png')); [Cap]::PostMessage([IntPtr]$h, $WM_CLOSE, [IntPtr]::Zero, [IntPtr]::Zero) | Out-Null } else { 'features: 没有找到窗口' }

if ($FeaturesOnly) { exit 0 }
# 2）沙盒窗口
Start-Process 'C:\Windows\System32\WindowsSandbox.exe'
$h = Find-Win '^Windows (沙盒|Sandbox)' 90
if (-not $h) { 'sandbox: 没有找到窗口'; exit 1 }
Start-Sleep -Seconds 4;  "sandbox-boot " + [Cap]::Shot($h, (Join-Path $out 'shot-sandbox-boot.png'))
Start-Sleep -Seconds 40; "sandbox " + [Cap]::Shot($h, (Join-Path $out 'shot-sandbox.png'))

}
# 3）关闭时的确认框：发关闭消息，截这时沙盒进程新弹出的窗口
$before = [Cap]::List()
$sb = $before | Where-Object { ($_ -split '\|', 3)[2] -match '^Windows (沙盒|Sandbox)$' } | Select-Object -First 1
if (-not $sb) { 'sandbox: 没有开着'; exit 1 }
$h = [int64](($sb -split '\|')[0]); $sbpid = ($sb -split '\|')[1]
[Cap]::PostMessage([IntPtr]$h, $WM_CLOSE, [IntPtr]::Zero, [IntPtr]::Zero) | Out-Null
Start-Sleep -Seconds 3
foreach ($n in ([Cap]::List() | Where-Object { $before -notcontains $_ })) { $x = $n -split '\|', 3; "new: $($x[1]) $($x[2])"; if ($x[1] -eq $sbpid) { "dialog " + [Cap]::Shot([int64]$x[0], (Join-Path $out 'shot-close.png')) } }
"done"
