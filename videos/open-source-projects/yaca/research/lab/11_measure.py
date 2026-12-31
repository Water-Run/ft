# -*- coding: utf-8 -*-
# Author: Claude Opus 5.6
# 在 Server 2008 上以 Python 2.7 运行（登录会话里的计划任务启动，经 10_asuser.py 降为普通权限）：重测当前 yaca.exe 的启动时间与空闲内存。
# 启动时间用 yaca 自己的 test\startup.lua；内存用 tasklist 采样。先记下已经在运行的 yaca，不计入、不碰。用法：python 11_measure.py <仓库副本>
import sys,os,subprocess,ctypes,time,hashlib
ctypes.windll.kernel32.SetErrorMode(3)
root=sys.argv[1]; lua=os.path.join(root,'build','host','lua.exe'); exe=os.path.join(root,'build','out','yaca.exe')
b=open(exe,'rb').read(); print len(b),hashlib.sha256(b).hexdigest(); sys.stdout.flush()
for _ in range(5): subprocess.call([lua,'test\\startup.lua',exe,'500'],cwd=root,stdout=sys.stdout,stderr=sys.stdout); sys.stdout.flush()
L=lambda:[r for r in subprocess.Popen(['tasklist','/FI','IMAGENAME eq yaca.exe','/FO','CSV','/NH'],stdout=subprocess.PIPE).communicate()[0].splitlines() if r.startswith('"')]
old=set(r.split(',')[1] for r in L()); print 'already running, left alone:',len(old)
p=subprocess.Popen([lua,'test\\ft_idle.lua',exe],cwd=root,stdout=open(os.path.join(root,'idle.txt'),'w'),stderr=subprocess.STDOUT)
time.sleep(1.5)
for i in range(8):
    print [r.split('","')[4].strip('"') for r in L() if r.split(',')[1] not in old]; sys.stdout.flush(); time.sleep(.7)
p.wait(); print open(os.path.join(root,'idle.txt')).read(); print 'ALL DONE'
