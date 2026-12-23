# -*- coding: utf-8 -*-
# Author: Claude Opus 5.6
# 在 Server 2008 上以 Python 2.7 运行：先关掉系统的错误对话框，再启动后面的命令，录制时弹窗不会挡住画面。
# 用法：python quiet.py <程序> [参数…]
import sys,ctypes,subprocess
ctypes.windll.kernel32.SetErrorMode(3)
sys.exit(subprocess.call(sys.argv[1:]))

