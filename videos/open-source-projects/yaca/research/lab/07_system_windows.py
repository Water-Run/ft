# -*- coding: utf-8 -*-
# Author: Claude Opus 5.6
# 在 Server 2008 上以 Python 2.7 运行：新建一张私有桌面，在上面打开系统自带的窗口，逐个存成 BMP。不碰已登录的桌面。
# 用法：python winshot.py <输出目录>
import ctypes,struct,sys,time,os
from ctypes import wintypes as W
u=ctypes.windll.user32; g=ctypes.windll.gdi32; k=ctypes.windll.kernel32; out=sys.argv[1]
log=open(os.path.join(out,'winshot.log'),'w')
class SI(ctypes.Structure): _fields_=[('cb',W.DWORD),('r',W.LPWSTR),('desk',W.LPWSTR),('title',W.LPWSTR),('x',W.DWORD),('y',W.DWORD),('xs',W.DWORD),('ys',W.DWORD),('xc',W.DWORD),('yc',W.DWORD),('fill',W.DWORD),('flags',W.DWORD),('show',W.WORD),('cbr',W.WORD),('lpr',ctypes.c_void_p),('i',W.HANDLE),('o',W.HANDLE),('e',W.HANDLE)]
class PI(ctypes.Structure): _fields_=[('hp',W.HANDLE),('ht',W.HANDLE),('pid',W.DWORD),('tid',W.DWORD)]
u.CreateDesktopW.restype=W.HANDLE; h=u.CreateDesktopW(u'yftshot',None,None,0,0x10000000,None)
assert h; assert u.SetThreadDesktop(h)
CB=ctypes.WINFUNCTYPE(W.BOOL,W.HWND,W.LPARAM)
def wins():
    L=[]
    def f(w,_):
        if u.IsWindowVisible(w):
            t=ctypes.create_unicode_buffer(256); u.GetWindowTextW(w,t,256); r=W.RECT(); u.GetWindowRect(w,ctypes.byref(r)); L.append((w,t.value,r.right-r.left,r.bottom-r.top))
        return True
    u.EnumDesktopWindows(h,CB(f),0); return L
def shot(w,cx,cy,path):
    d=u.GetWindowDC(w); m=g.CreateCompatibleDC(d); b=g.CreateCompatibleBitmap(d,cx,cy); g.SelectObject(m,b); ok=u.PrintWindow(w,m,0)
    hd=struct.pack('<IiiHHIIiiII',40,cx,-cy,1,32,0,cx*cy*4,0,0,0,0); buf=ctypes.create_string_buffer(cx*cy*4); bi=ctypes.create_string_buffer(hd,44)
    n=g.GetDIBits(m,b,0,cy,buf,bi,0); open(path,'wb').write('BM'+struct.pack('<IHHI',54+len(buf.raw),0,0,54)+hd+buf.raw); g.DeleteObject(b); g.DeleteDC(m); u.ReleaseDC(w,d); return ok,n
jobs=[('winver',u'winver.exe',0,0),('notepad',u'notepad.exe '+os.path.join(out,'backup.log').decode('ascii'),760,360),('cmd',u'cmd.exe /k ver',0,0)]
for name,cmd,cx,cy in jobs:
    s=SI(); s.cb=ctypes.sizeof(SI); s.desk=u'yftshot'; p=PI(); c=ctypes.create_unicode_buffer(cmd)
    if not k.CreateProcessW(None,c,None,None,False,0,None,out.decode('ascii'),ctypes.byref(s),ctypes.byref(p)): log.write('%s start failed %d\n'%(name,k.GetLastError())); continue
    time.sleep(2.0)
    for i,(w,t,x,y) in enumerate(wins()):
        if x<60 or y<40: continue
        if cx: u.MoveWindow(w,40,40,cx,cy,True); time.sleep(0.5); x,y=cx,cy
        u.SetForegroundWindow(w); time.sleep(0.3); r=shot(w,x,y,os.path.join(out,'%s_%d.bmp'%(name,i))); log.write('%s %d %s %dx%d %r\n'%(name,i,t.encode('utf-8'),x,y,r))
    for w,t,x,y in wins(): u.PostMessageW(w,0x10,0,0)
    time.sleep(0.4); k.TerminateProcess(p.hp,0)
u.CloseDesktop(h); log.write('done\n'); log.close()
