# -*- coding: utf-8 -*-
# Author: Claude Opus 5.6
# 用普通用户权限启动一条命令：从当前令牌算出「普通用户」级别的受限令牌（管理员组只用于拒绝），完整性降到中，再启动。
# 登录的是内置 Administrator，直接启动的程序都带管理员权限；yaca 会因此在标签栏右侧显示盾牌，与日常使用不符。
# 用法：python asuser.py <命令行>
import ctypes,sys,struct
from ctypes import wintypes as W
a=ctypes.WinDLL('advapi32',use_last_error=True); k=ctypes.WinDLL('kernel32',use_last_error=True); P=ctypes.c_void_p
k.SetErrorMode(3); k.GetCurrentProcess.restype=P
a.SaferCreateLevel.argtypes=[W.DWORD,W.DWORD,W.DWORD,P,P]; a.SaferComputeTokenFromLevel.argtypes=[P,P,P,W.DWORD,P]; a.ConvertStringSidToSidW.argtypes=[W.LPCWSTR,P]; a.SetTokenInformation.argtypes=[P,ctypes.c_int,P,W.DWORD]; a.GetLengthSid.argtypes=[P]
a.CreateProcessAsUserW.argtypes=[P,W.LPCWSTR,W.LPWSTR,P,P,W.BOOL,W.DWORD,P,W.LPCWSTR,P,P]
def ok(r):
    if not r: raise ctypes.WinError(ctypes.get_last_error())
lv=P(); ok(a.SaferCreateLevel(2,0x20000,1,ctypes.byref(lv),None)); tk=P(); ok(a.SaferComputeTokenFromLevel(lv,None,ctypes.byref(tk),0,None))
sid=P(); ok(a.ConvertStringSidToSidW(u'S-1-16-8192',ctypes.byref(sid)))
class LABEL(ctypes.Structure): _fields_=[('sid',P),('attr',W.DWORD)]
l=LABEL(sid,0x20); ok(a.SetTokenInformation(tk,25,ctypes.byref(l),ctypes.sizeof(l)+a.GetLengthSid(sid)))
class SI(ctypes.Structure): _fields_=[('cb',W.DWORD),('r',W.LPWSTR),('desk',W.LPWSTR),('title',W.LPWSTR)]+[(n,W.DWORD) for n in ('x','y','xs','ys','xc','yc','fill','flags')]+[('show',W.WORD),('cbr',W.WORD),('lpr',P),('i',P),('o',P),('e',P)]
class PI(ctypes.Structure): _fields_=[('hp',P),('ht',P),('pid',W.DWORD),('tid',W.DWORD)]
k.GetStdHandle.restype=P; s=SI(); s.cb=ctypes.sizeof(SI); s.flags=0x100; s.i,s.o,s.e=[k.GetStdHandle(-n&0xffffffff) for n in (10,11,12)]; p=PI(); cmd=ctypes.create_unicode_buffer(u' '.join(x.decode('mbcs') for x in sys.argv[1:]))
ok(a.CreateProcessAsUserW(tk,None,cmd,None,None,True,0,None,None,ctypes.byref(s),ctypes.byref(p)))
k.WaitForSingleObject.argtypes=[P,W.DWORD]; k.WaitForSingleObject(p.hp,0xffffffff); c=W.DWORD(); k.GetExitCodeProcess.argtypes=[P,P]; k.GetExitCodeProcess(p.hp,ctypes.byref(c)); sys.exit(c.value&0x7fffffff)
