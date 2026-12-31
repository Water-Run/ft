# -*- coding: utf-8 -*-
# Author: Claude Opus 5.6
# 在 Server 2008 上以 Python 2.7 运行：整屏录制一张私有桌面（真的资源管理器、任务栏和 yaca），不碰已登录的桌面。
# 每一拍记下所有可见窗口的位置与层次；窗口内容变了才存，只存变化的行带。合成由 08_compose.js 完成，像素原样，不缩放。
# 与 08_record_desktop.py 相同，另加两样：窗口位置由 place.txt 指定；post.txt 里逐行写「消息 wParam lParam」，原样投递给 yaca 主窗口，用来打开真正的系统菜单。
# 用法：python 10_record_film.py desk <输出目录> <场次>        自建桌面：open size codex drag console ie，见 DESK
#       python 10_record_film.py join <输出目录>             加入 test/interactive.lua 建的桌面，出现 stop 文件时结束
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
if mode=='desk': name=u'yftdesk%d'%os.getpid(); desk=u.CreateDesktopW(name,None,None,0,0x10000000,None)
else:
    # 机器上可能留着别的测试建的同名前缀桌面：先记下已有的，再等新出现的那一张
    old=set(find_desktop()); open(here('armed'),'w').close(); end=time.clock()+20; L=[]
    while not L and time.clock()<end: time.sleep(.05); L=[n for n in find_desktop() if n not in old]
    assert len(L)==1,L; name=L[0]; desk=u.OpenDesktopW(name,0,False,0x10000000)
assert desk and u.SetThreadDesktop(desk); say('desktop',name)
def run(cmd,cwd):
    s=SI(); s.cb=ctypes.sizeof(SI); s.desk=name; p=PI(); c=ctypes.create_unicode_buffer(cmd); ok=k.CreateProcessW(None,c,None,None,False,0x04000010 if cmd.startswith(u'cmd') else 0x04000000,None,cwd,ctypes.byref(s),ctypes.byref(p)); say('run',cmd,ok,p.pid); return p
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
    now=time.clock()
    if t0[0] is None: t0[0]=now; index.write(json.dumps({'tick':k.GetTickCount(),'t':0,'z':[]})+'\n')
    row=[]
    for w,x,y,cx,cy in tops():
        # 系统把消息框放在整块屏幕的正中；登录会话比 1366 × 768 大时会落到取景之外，照 1366 × 768 时的位置摆回正中
        if w not in info and cls(w)==u'#32770' and (x+cx>1366 or y+cy>738): u.MoveWindow(w,(1366-cx)//2,(738-cy)//2,cx,cy,True); x,y=(1366-cx)//2,(738-cy)//2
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
def post():
    p=here('post.txt')
    if not os.path.exists(p): return
    try: rows=open(p).read().split('\n'); os.remove(p)
    except (IOError,OSError): return
    y=u.FindWindowW(u'YacaWindow',None)
    for r in rows:
        if r.strip(): m,w,l=[int(v,0) for v in r.split()]; u.PostMessageW(y,m,w,l)
def film(sec,until=None):
    end=time.clock()+sec
    while time.clock()<end and not (until and until()):
        a=time.clock(); post(); tick(); time.sleep(max(.002,.033-(time.clock()-a)))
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
def place(want=None):
    want=want or (tuple(int(v) for v in open(here('place.txt')).read().split()) if os.path.exists(here('place.txt')) else (203,70,960,600))
    y=u.FindWindowW(u'YacaWindow',None)
    if y: u.MoveWindow(y,want[0],want[1],want[2],want[3],True)
    return y
DESK=ur'''
# desk 模式：不经过 yaca 的测试驱动，直接在这张桌面上操作资源管理器和系统自己的程序。场次由 argv[3] 指定
what=sys.argv[3]; WORK=u'C:\\Work'
def wait_for(c,t=None,sec=20):
    end=time.clock()+sec; w=None
    while not w and time.clock()<end: tick(); w=u.FindWindowW(c,t); time.sleep(.03)
    return w
def box_of(w):
    r=W.RECT(); u.GetWindowRect(w,ctypes.byref(r)); return ' %d %d %d %d'%(r.left,r.top,r.right,r.bottom)
def folder(path,at=(303,120,760,440),grid=None):
    mark('folder'); fo=run(u'explorer.exe /separate,'+path,path); mine.append(fo.hp); b=wait_for(u'CabinetWClass',None,3) or wait_for(u'ExploreWClass'); u.MoveWindow(b,at[0],at[1],at[2],at[3],True); prune(b); film(1.2); prune(b); film(.8); mark('listed'+box_of(b)); return b
def item(b,letter):
    lv=kids(b,u'SysListView32')[0]; u.PostMessageW(lv,0x102,ord(letter),1); film(.5); r=W.RECT(); mark('item '+letter+box_of(lv)); return lv
def enter(lv): u.PostMessageW(lv,0x100,13,1); u.PostMessageW(lv,0x101,13,1)
def ok(w): u.PostMessageW(w,0x111,1,None)
def yaca_ready(sec=9):
    end=time.clock()+20
    while not place() and time.clock()<end: tick(); time.sleep(.01)
    mark('window'); film(sec); y=u.FindWindowW(u'YacaWindow',None)
    if y: pid=W.DWORD(); u.GetWindowThreadProcessId(y,ctypes.byref(pid)); mine.append(k.OpenProcess(0x100001,False,pid.value)); return y
class SHELL(ctypes.Structure): _fields_=[('cb',W.DWORD),('mask',W.DWORD),('hwnd',P),('verb',W.LPCWSTR),('file',W.LPCWSTR),('args',W.LPCWSTR),('dir',W.LPCWSTR),('show',ctypes.c_int),('inst',P),('idl',P),('cls',W.LPCWSTR),('key',P),('hot',W.DWORD),('icon',P),('proc',P)]
class MSG(ctypes.Structure): _fields_=[('hwnd',P),('m',W.UINT),('w',P),('l',P),('t',W.DWORD),('pt',W.POINT)]
def properties(path,name,at):
    # 系统自己的「属性」对话框，在本线程里弹出，所以录制时要顺手分发消息
    ctypes.windll.ole32.CoInitialize(None); q=SHELL(); q.cb=ctypes.sizeof(SHELL); q.mask=0xC; q.verb=u'properties'; q.file=path; q.show=1; sh=ctypes.WinDLL('shell32'); sh.ShellExecuteExW.argtypes=[P]; say('properties',sh.ShellExecuteExW(ctypes.byref(q)))
    m=MSG(); u.PeekMessageW.argtypes=[P,P,W.UINT,W.UINT,W.UINT]; end=time.clock()+4.5; w=None
    while time.clock()<end:
        while u.PeekMessageW(ctypes.byref(m),None,0,0,1): u.TranslateMessage(ctypes.byref(m)); u.DispatchMessageW(ctypes.byref(m))
        if not w:
            w=([a for a,_,_,_,_ in tops() if cls(a)==u'#32770' and text(a).endswith(name)] or [None])[0]
            if w: r=W.RECT(); u.GetWindowRect(w,ctypes.byref(r)); u.MoveWindow(w,at[0],at[1],r.right-r.left,r.bottom-r.top,True); mark('properties'+box_of(w))
        tick(); time.sleep(.01)
    if w: u.PostMessageW(w,0x111,2,None); end=time.clock()+.8
    while time.clock()<end:
        while u.PeekMessageW(ctypes.byref(m),None,0,0,1): u.DispatchMessageW(ctypes.byref(m))
        tick(); time.sleep(.01)
class KEY(ctypes.Structure): _fields_=[('type',W.WORD),('pad',W.WORD),('down',W.BOOL),('n',W.WORD),('vk',W.WORD),('scan',W.WORD),('ch',W.WCHAR),('state',W.DWORD)]
def console(lines):
    p=run(u'cmd.exe',u'C:\\'); mine.append(p.hp); w=wait_for(u'ConsoleWindowClass'); u.MoveWindow(w,203,90,960,560,True); film(1.0); mark('console'+box_of(w)); k.FreeConsole(); say('attach',k.AttachConsole(p.pid)); k.CreateFileW.restype=P; k.CreateFileW.argtypes=[W.LPCWSTR,W.DWORD,W.DWORD,P,W.DWORD,W.DWORD,P]; h=k.CreateFileW(u'CONIN$',0xC0000000,3,None,3,0,None); k.WriteConsoleInputW.argtypes=[P,P,W.DWORD,P]; n=W.DWORD()
    for i,(line,sec) in enumerate(lines):
        mark('cmd%d'%(i+1))
        for c in line+u'\r':
            if c==u'\r': film(.35)
            for d in (1,0): e=KEY(1,0,d,1,13 if c==u'\r' else 0,0,c,0); k.WriteConsoleInputW(h,ctypes.byref(e),1,ctypes.byref(n))
            film(.06)
        mark('run%d'%(i+1)); film(sec)
    k.FreeConsole(); return w
if what=='open':
    film(.8); mark('winver'); mine.append(run(u'winver.exe',WORK).hp); w=wait_for(u'#32770'); mark('about'+box_of(w)); film(3.6); ok(w); film(.6)
    b=folder(WORK); lv=item(b,'y'); film(.6); mark('open'); enter(lv); y=yaca_ready(9); u.PostMessageW(y,0x10,None,None); film(1.2)
elif what=='size':
    film(.5); b=folder(WORK); lv=item(b,'y'); film(.6); properties(WORK+u'\\yaca.exe',u' 属性',(480,110))
elif what=='codex':
    film(.5); b=folder(u'C:\\Codex'); lv=item(b,'c'); film(.7); mark('open'); enter(lv); w=wait_for(u'#32770',None,40); say('error',w,text(w) if w else ''); film(.2); mark('error'+(box_of(w) if w else '')); film(6)
    if w: u.PostMessageW(w,0x111,1,None); u.PostMessageW(w,0x111,2,None)
    film(1)
elif what=='drag':
    film(.5); b=folder(WORK); lv=item(b,'l'); film(1.4); mark('over'); item(b,'y'); film(.4); mark('drop'); mine.append(run(WORK+u'\\yaca.exe "'+WORK+u'\\Logs"',WORK).hp); y=yaca_ready(6); u.PostMessageW(y,0x10,None,None); film(1.2)
elif what=='console':
    console([(u'ver',2.6),(u'date /t',3.4),(u'powershell -command $host.version < nul',5.0)])
elif what=='ie':
    film(.5); mark('ie'); mine.append(run(u'"C:\\Program Files\\Internet Explorer\\iexplore.exe" https://www.lua.org/',WORK).hp); w=wait_for(u'IEFrame'); u.MoveWindow(w,163,40,1040,660,True); film(1); mark('frame'+box_of(w)); film(18); say([(cls(a),text(a)) for a,_,_,_,_ in tops()]); u.PostMessageW(w,0x10,None,None); film(1)
'''
mine=[]
try:
    sh=run(u'explorer.exe',u'C:\\Windows'); mine.append(sh.hp); end=time.clock()+25; tray=None
    while not tray and time.clock()<end: time.sleep(.2); tray=u.FindWindowW(u'Shell_TrayWnd',None)
    say('tray',tray); assert tray; time.sleep(3)
    # 登录会话的分辨率可能更大：把这张私有桌面自己的任务栏和开始按钮摆到 1366 × 768 的底边，尺寸与该分辨率下的原样一致
    if u.GetSystemMetrics(0)!=1366 or u.GetSystemMetrics(1)!=768:
        u.SetWindowPos.argtypes=[P,P]+[ctypes.c_int]*4+[W.UINT]; r=W.RECT(); u.GetWindowRect(tray,ctypes.byref(r)); th=r.bottom-r.top; say('screen',u.GetSystemMetrics(0),u.GetSystemMetrics(1),'tray',r.left,r.top,r.right,r.bottom)
        u.MoveWindow(tray,-2,768-th+2,1370,th,True); sb=u.FindWindowW(u'Button',None)
        if sb: b=W.RECT(); u.GetWindowRect(sb,ctypes.byref(b)); u.MoveWindow(sb,2,768-th+2+(b.top-r.top),b.right-b.left,b.bottom-b.top,True)
        time.sleep(.5); u.GetWindowRect(tray,ctypes.byref(r)); say('tray now',r.left,r.top,r.right,r.bottom)
    # 登录用户桌面上的图标属于别人的文件，先藏起来再开始拍；只影响这张私有桌面
    prog=u.FindWindowW(u'Progman',None); hidden=0
    for v in kids(prog,u'SHELLDLL_DefView'):
        for lv in kids(v,u'SysListView32'): u.ShowWindow(lv,0); hidden+=1
    say('icons hidden',hidden); assert hidden; pointer()
    if mode=='join':
        film(.5); open(here('ready'),'w').close(); end=time.clock()+20
        while not place() and time.clock()<end: tick(); time.sleep(.01)
        mark('window'); film(float(sys.argv[3]) if len(sys.argv)>3 else 60,lambda: os.path.exists(here('stop')))
    else: exec(compile(DESK,'desk','exec'))
except Exception as e: import traceback; say(traceback.format_exc())
finally:
    # 只结束自己启动的进程
    for h in reversed(mine):
        if h and k.WaitForSingleObject(h,0)!=0: say('end',k.TerminateProcess(h,0))
    say('ticks',ticks[0],'bytes',data.tell()); index.close(); data.close(); log.close(); open(here('finished'),'w').close()
