# -*- coding: utf-8 -*-
# Author: Claude Opus 5.6
# 在 Server 2008 上以 Python 2.7 运行：整屏录制一张私有桌面（真的资源管理器、任务栏和 yaca），不碰已登录的桌面。
# 每一拍记下所有可见窗口的位置与层次；窗口内容变了才存，只存变化的行带。合成由 08_compose.py 完成，像素原样，不缩放。
# 用法：python 08_record_desktop.py own <输出目录> <文件夹>      自建桌面：先看「关于 Windows」，再打开文件夹，双击里面的 yaca.exe
#       python 08_record_desktop.py join <输出目录>             加入 test/interactive.lua 建的桌面，出现 stop 文件时结束
import ctypes,struct,sys,time,os,zlib,json
from ctypes import wintypes as W
u=ctypes.WinDLL('user32'); g=ctypes.WinDLL('gdi32'); k=ctypes.WinDLL('kernel32',use_last_error=True)
mode,out=sys.argv[1],sys.argv[2].decode('mbcs'); here=lambda n: os.path.join(out,n)
log=open(here('rec.log'),'w')
def say(*a): log.write('%8.3f '%time.clock()+' '.join(x.encode('utf-8') if isinstance(x,unicode) else str(x) for x in a)+'\n'); log.flush()
P=ctypes.c_void_p
for lib,name,res,args in [(u,'CreateDesktopW',P,[W.LPCWSTR,W.LPCWSTR,P,W.DWORD,W.DWORD,P]),(u,'OpenDesktopW',P,[W.LPCWSTR,W.DWORD,W.BOOL,W.DWORD]),(u,'SetThreadDesktop',W.BOOL,[P]),(u,'GetProcessWindowStation',P,[]),(u,'EnumDesktopsW',W.BOOL,[P,P,P]),(u,'EnumDesktopWindows',W.BOOL,[P,P,P]),(u,'CloseDesktop',W.BOOL,[P]),
    (u,'IsWindowVisible',W.BOOL,[P]),(u,'IsIconic',W.BOOL,[P]),(u,'GetWindowRect',W.BOOL,[P,P]),(u,'GetClassNameW',ctypes.c_int,[P,W.LPWSTR,ctypes.c_int]),(u,'GetWindowTextW',ctypes.c_int,[P,W.LPWSTR,ctypes.c_int]),(u,'FindWindowW',P,[W.LPCWSTR,W.LPCWSTR]),(u,'FindWindowExW',P,[P,P,W.LPCWSTR,W.LPCWSTR]),(u,'ShowWindow',W.BOOL,[P,ctypes.c_int]),
    (u,'PrintWindow',W.BOOL,[P,P,W.UINT]),(u,'GetDC',P,[P]),(u,'ReleaseDC',ctypes.c_int,[P,P]),(u,'PostMessageW',W.BOOL,[P,W.UINT,P,P]),(u,'MoveWindow',W.BOOL,[P]+[ctypes.c_int]*4+[W.BOOL]),(u,'GetWindowThreadProcessId',W.DWORD,[P,P]),(u,'EnumChildWindows',W.BOOL,[P,P,P]),
    (g,'CreateCompatibleDC',P,[P]),(g,'CreateDIBSection',P,[P,P,W.UINT,P,P,W.DWORD]),(g,'SelectObject',P,[P,P]),(g,'DeleteObject',W.BOOL,[P]),(g,'DeleteDC',W.BOOL,[P]),(g,'GdiFlush',W.BOOL,[]),
    (k,'CreateProcessW',W.BOOL,[P,P,P,P,W.BOOL,W.DWORD,P,W.LPCWSTR,P,P]),(k,'TerminateProcess',W.BOOL,[P,W.UINT]),(k,'WaitForSingleObject',W.DWORD,[P,W.DWORD]),(k,'OpenProcess',P,[W.DWORD,W.BOOL,W.DWORD])]:
    f=getattr(lib,name); f.restype=res; f.argtypes=args
class SI(ctypes.Structure): _fields_=[('cb',W.DWORD),('r',W.LPWSTR),('desk',W.LPWSTR),('title',W.LPWSTR),('x',W.DWORD),('y',W.DWORD),('xs',W.DWORD),('ys',W.DWORD),('xc',W.DWORD),('yc',W.DWORD),('fill',W.DWORD),('flags',W.DWORD),('show',W.WORD),('cbr',W.WORD),('lpr',P),('i',P),('o',P),('e',P)]
class PI(ctypes.Structure): _fields_=[('hp',P),('ht',P),('pid',W.DWORD),('tid',W.DWORD)]
CB=ctypes.WINFUNCTYPE(W.BOOL,P,P); NB=ctypes.WINFUNCTYPE(W.BOOL,W.LPWSTR,P)
k.SetErrorMode(3)
def find_desktop():
    names=[]; f=NB(lambda n,_: (names.append(n),True)[1]); u.EnumDesktopsW(u.GetProcessWindowStation(),f,None)
    return [n for n in names if n.startswith(u'YacaFixture')]
if mode=='own': name=u'yftdesk%d'%os.getpid(); desk=u.CreateDesktopW(name,None,None,0,0x10000000,None)
else:
    # 机器上可能留着别的测试建的同名前缀桌面：先记下已有的，再等新出现的那一张
    old=set(find_desktop()); open(here('armed'),'w').close(); end=time.clock()+20; L=[]
    while not L and time.clock()<end: time.sleep(.05); L=[n for n in find_desktop() if n not in old]
    assert len(L)==1,L; name=L[0]; desk=u.OpenDesktopW(name,0,False,0x10000000)
assert desk and u.SetThreadDesktop(desk); say('desktop',name)
def run(cmd,cwd):
    s=SI(); s.cb=ctypes.sizeof(SI); s.desk=name; p=PI(); c=ctypes.create_unicode_buffer(cmd); ok=k.CreateProcessW(None,c,None,None,False,0,None,cwd,ctypes.byref(s),ctypes.byref(p)); say('run',cmd,ok,p.pid); return p
def text(w): b=ctypes.create_unicode_buffer(260); u.GetWindowTextW(w,b,260); return b.value
def cls(w): b=ctypes.create_unicode_buffer(100); u.GetClassNameW(w,b,100); return b.value
def tops():
    L=[]
    def f(w,_):
        if u.IsWindowVisible(w) and not u.IsIconic(w):
            r=W.RECT(); u.GetWindowRect(w,ctypes.byref(r))
            if r.right-r.left>1 and r.bottom-r.top>1: L.append((w,r.left,r.top,r.right-r.left,r.bottom-r.top))
        return True
    u.EnumDesktopWindows(desk,CB(f),None); return L
def kids(w,want):
    L=[]; u.EnumChildWindows(w,CB(lambda c,_: (L.append(c) if cls(c)==want else None,True)[1]),None); return L
class Shot(object):
    def __init__(s): s.w=s.h=0; s.dc=g.CreateCompatibleDC(None); s.bm=None
    def take(s,w,cx,cy):
        if (cx,cy)!=(s.w,s.h):
            old=s.bm; s.bits=P(); hd=ctypes.create_string_buffer(struct.pack('<IiiHHIIiiII',40,cx,-cy,1,32,0,0,0,0,0,0),44); s.bm=g.CreateDIBSection(s.dc,hd,0,ctypes.byref(s.bits),None,0); g.SelectObject(s.dc,s.bm)
            if old: g.DeleteObject(old)
            s.w,s.h=cx,cy
        ctypes.memset(s.bits,0,cx*cy*4); ok=u.PrintWindow(w,s.dc,0); g.GdiFlush(); return ctypes.string_at(s.bits,cx*cy*4) if ok else None
shots,last,info={}, {}, {}; data=open(here('win.bin'),'wb'); index=open(here('index.jsonl'),'w'); t0=[None]; ticks=[0]
def tick():
    now=time.clock(); t0[0]=t0[0] if t0[0] is not None else now; row=[]
    for w,x,y,cx,cy in tops():
        if w not in info: info[w]=(cls(w),text(w)); index.write(json.dumps({'win':w,'cls':info[w][0],'title':info[w][1]})+'\n')
        still=info[w][0] in ('Progman','WorkerW')
        if still and w in last: row.append([w,x,y,cx,cy,-1]); continue
        px=shots.setdefault(w,Shot()).take(w,cx,cy); at,y0,n=-1,0,0
        if px is not None:
            old=last.get(w); st=cx*4*8; full=old is None or old[:2]!=(cx,cy)
            if full: y0,n=0,cy
            elif old[2]!=px:
                hit=[i for i in xrange((cy+7)//8) if px[i*st:i*st+st]!=old[2][i*st:i*st+st]]; y0=hit[0]*8; n=min(cy,hit[-1]*8+8)-y0
            if n: last[w]=(cx,cy,px); at=data.tell(); z=zlib.compress(px[y0*cx*4:(y0+n)*cx*4],1); data.write(struct.pack('<I',len(z))+z)
        row.append([w,x,y,cx,cy,at,y0,n])
    index.write(json.dumps({'t':int((now-t0[0])*1000),'z':row})+'\n'); ticks[0]+=1
def film(sec,until=None):
    end=time.clock()+sec
    while time.clock()<end and not (until and until()):
        a=time.clock(); tick(); time.sleep(max(.002,.033-(time.clock()-a)))
def mark(n): index.write(json.dumps({'mark':n,'t':int((time.clock()-(t0[0] or time.clock()))*1000)})+'\n'); say('mark',n)
def pointer():
    # 系统自己的箭头：黑底白底各画一次，差值就是透明度
    u.LoadCursorW.restype=P; u.LoadCursorW.argtypes=[P,P]; u.DrawIconEx.argtypes=[P,ctypes.c_int,ctypes.c_int,P,ctypes.c_int,ctypes.c_int,W.UINT,P,W.UINT]; c=u.LoadCursorW(None,32512); q=Shot(); f=open(here('cursor.bin'),'wb'); q.take(u.FindWindowW(u'Shell_TrayWnd',None),32,32)
    for v in (0,255): ctypes.memset(q.bits,v,4096); u.DrawIconEx(q.dc,0,0,c,32,32,0,None,3); g.GdiFlush(); f.write(ctypes.string_at(q.bits,4096))
    f.close()
def prune(box):
    # 文件夹树里会列出这台机器上别的目录名：只在这扇窗口里把无关的节点去掉
    u.SendMessageW.restype=P; u.SendMessageW.argtypes=[P,W.UINT,P,P]; n=0
    for tv in kids(box,u'SysTreeView32'):
        nxt=lambda c,h: u.SendMessageW(tv,0x110A,c,h); h=nxt(9,None)
        while h:
            for way in (1,2):
                b=nxt(way,h)
                while b: c=nxt(way,b); u.SendMessageW(tv,0x1101,None,b); n+=1; b=c
            h=nxt(3,h)
    return n
def place(want=(203,70,960,600)):
    y=u.FindWindowW(u'YacaWindow',None)
    if y: u.MoveWindow(y,want[0],want[1],want[2],want[3],True)
    return y
mine=[]
try:
    sh=run(u'explorer.exe',u'C:\\Windows'); mine.append(sh.hp); end=time.clock()+25; tray=None
    while not tray and time.clock()<end: time.sleep(.2); tray=u.FindWindowW(u'Shell_TrayWnd',None)
    say('tray',tray); assert tray; time.sleep(3)
    # 登录用户桌面上的图标属于别人的文件，先藏起来再开始拍；只影响这张私有桌面
    prog=u.FindWindowW(u'Progman',None); hidden=0
    for v in kids(prog,u'SHELLDLL_DefView'):
        for lv in kids(v,u'SysListView32'): u.ShowWindow(lv,0); hidden+=1
    say('icons hidden',hidden); assert hidden; pointer()
    if mode=='join':
        film(.5); open(here('ready'),'w').close(); end=time.clock()+20
        while not place() and time.clock()<end: tick(); time.sleep(.01)
        mark('window'); film(float(sys.argv[3]) if len(sys.argv)>3 else 60,lambda: os.path.exists(here('stop')))
    else:
        folder=sys.argv[3].decode('mbcs'); film(1.0); mark('winver'); wv=run(u'winver.exe',folder); mine.append(wv.hp); film(2.6); b=u.FindWindowW(None,u'关于“Windows”'); say('about',b,[(cls(w),text(w)) for w,_,_,_,_ in tops()]); film(.1)
        for w,_,_,_,_ in tops():
            if cls(w)==u'#32770': u.PostMessageW(w,0x111,1,None)
        film(.8); mark('folder'); fo=run(u'explorer.exe /separate,'+folder,folder); mine.append(fo.hp); end=time.clock()+15; box=None
        while not box and time.clock()<end: tick(); box=u.FindWindowW(u'CabinetWClass',None) or u.FindWindowW(u'ExploreWClass',None); time.sleep(.05)
        say('folder',box); assert box; u.MoveWindow(box,303,120,760,440,True); say('pruned',prune(box)); film(2.0); say('pruned',prune(box)); mark('clean'); lv=[c for c in kids(box,u'SysListView32')]; say('lists',len(lv))
        if lv:
            mark('select'); u.PostMessageW(lv[0],0x102,ord('y'),1); film(.7); mark('open'); u.PostMessageW(lv[0],0x100,13,1); u.PostMessageW(lv[0],0x101,13,1); end=time.clock()+15
            while not place() and time.clock()<end: tick(); time.sleep(.01)
            mark('window'); film(9); y=u.FindWindowW(u'YacaWindow',None); say('yaca',y)
            for w,x,yy,cx,cy in tops(): say('top',cls(w),text(w),x,yy,cx,cy)
            if y: pid=W.DWORD(); u.GetWindowThreadProcessId(y,ctypes.byref(pid)); mine.append(k.OpenProcess(0x100001,False,pid.value)); u.PostMessageW(y,0x10,None,None); film(1.0)
except Exception as e: import traceback; say(traceback.format_exc())
finally:
    # 只结束自己启动的进程
    for h in reversed(mine):
        if h and k.WaitForSingleObject(h,0)!=0: say('end',k.TerminateProcess(h,0))
    say('ticks',ticks[0],'bytes',data.tell()); index.close(); data.close(); log.close(); open(here('finished'),'w').close()
