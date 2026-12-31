# -*- coding: utf-8 -*-
# Author: Claude Opus 5.6
# 在 Server 2008 上以 Python 2.7 运行（登录会话里的计划任务启动）：逐场录制 10_film.lua。用法：python run_film.py <仓库副本> <输出根目录> <素材目录> 场次,场次…
import sys,os,subprocess,ctypes,time
ctypes.windll.kernel32.SetErrorMode(3)
import shutil
root,base,extras,names=sys.argv[1:5]; WORK='C:\\Work'
def bench():
    # desk 场次的样例目录：C:\\Work 里放 yaca.exe 与 Logs\\backup.log；已经有这个目录就停下，不动别人的东西
    assert not os.path.exists(WORK),'C:\\Work exists'
    os.makedirs(WORK+'\\Logs'); shutil.copyfile(os.path.join(root,'build','out','yaca.exe'),WORK+'\\yaca.exe')
    open(WORK+'\\Logs\\backup.log','wb').write('08:30:00  INFO   Backup started\r\n08:30:04  ERROR  Access denied: D:\\Archive\\orders.zip\r\n08:30:05  INFO   Backup stopped\r\n')
def clear():
    for _ in range(40):
        try: shutil.rmtree(WORK); return
        except OSError: time.sleep(.25)
    print 'C:\\Work left behind'
for n in names.split(','):
    name,_,size=n.partition('@'); out=os.path.join(base,name+(sys.argv[5] if len(sys.argv)>5 else ''))
    if os.path.exists(out): print name,'exists, skipped'; continue
    os.makedirs(out)
    if name.startswith('desk-'):
        t=time.time(); bench(); code=subprocess.call([sys.executable,os.path.join(root,'test','ft_record.py'),'desk',out,name[5:].rstrip('0123456789')]); clear(); print name,'exit',code,'%.0fs'%(time.time()-t); sys.stdout.flush(); continue
    if size: open(os.path.join(out,'place.txt'),'w').write(size.replace('x',' '))
    rec=subprocess.Popen([sys.executable,os.path.join(root,'test','ft_record.py'),'join',out,'600'])
    log=open(os.path.join(out,'lua.log'),'w'); t=time.time()
    code=subprocess.call([os.path.join(root,'build','host','lua.exe'),'test\\ft_film.lua',root,out,extras,name],cwd=root,stdout=log,stderr=log)
    open(os.path.join(out,'stop'),'w').close(); end=time.time()+40
    while rec.poll() is None and time.time()<end: time.sleep(.2)
    if rec.poll() is None: rec.kill()
    print name,'exit',code,rec.returncode,'%.0fs'%(time.time()-t); sys.stdout.flush()
print 'ALL DONE'
