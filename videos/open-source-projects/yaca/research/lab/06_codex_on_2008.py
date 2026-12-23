import subprocess,ctypes,time
ctypes.windll.kernel32.SetErrorMode(3)
p=subprocess.Popen(["codex.exe","--version"],stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
t=time.time(); print(repr(p.communicate()[0]),hex(p.returncode & 0xffffffff),round(time.time()-t,1))
import struct,ctypes,mmap
k=ctypes.windll.kernel32; k.SetErrorMode(3)
k.LoadLibraryExA.restype=k.GetModuleHandleA.restype=ctypes.c_void_p
f=open("codex.exe","rb"); b=mmap.mmap(f.fileno(),0,access=mmap.ACCESS_READ)
pe=struct.unpack_from("<I",b,60)[0]; ns=struct.unpack_from("<H",b,pe+6)[0]; so=struct.unpack_from("<H",b,pe+20)[0]
imp=struct.unpack_from("<I",b,pe+24+112+8)[0]
S=[struct.unpack_from("<IIII",b,pe+24+so+40*i+8) for i in range(ns)]
def off(r):
    for vs,va,rs,ro in S:
        if va<=r<va+max(vs,rs): return r-va+ro
def st(r):
    o=off(r); return b[o:b.find("\0",o)]
def exports(path):
    d=open(path,"rb").read(); pe=struct.unpack_from("<I",d,60)[0]; ns=struct.unpack_from("<H",d,pe+6)[0]; so=struct.unpack_from("<H",d,pe+20)[0]
    ex=struct.unpack_from("<I",d,pe+24+112)[0]; T=[struct.unpack_from("<IIII",d,pe+24+so+40*i+8) for i in range(ns)]
    def o(r):
        for vs,va,rs,ro in T:
            if va<=r<va+max(vs,rs): return r-va+ro
    e=o(ex); n=struct.unpack_from("<I",d,e+24)[0]; nm=o(struct.unpack_from("<I",d,e+32)[0]); R=set()
    for i in range(n):
        q=o(struct.unpack_from("<I",d,nm+4*i)[0]); R.add(d[q:d.find("\0",q)])
    return R
import os
i=off(imp)
while 1:
    oft,_,_,nm,ft=struct.unpack_from("<IIIII",b,i); i+=20
    if not nm: break
    n=st(nm); names=[]; q=off(oft or ft)
    while 1:
        v=struct.unpack_from("<Q",b,q)[0]; q+=8
        if not v: break
        if not v>>63: names.append(st((v&0x7fffffff)+2))
    p=[x for x in (r"C:\Windows\Sysnative\\"+n, r"C:\Windows\System32\\"+n) if os.path.exists(x)]
    if not p: print n,"DLL MISSING",len(names),names[:4]; continue
    m=[x for x in names if x not in exports(p[0])]
    if m: print n,len(m),m[:12]
