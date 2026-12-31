# Author: Claude Opus 5.6
# scipy.signal.lfilter 的 numpy 等价实现，本片配乐只用到两种：短的双二阶，和只有首尾两项的梳状、全通。
# 双二阶：冲激响应衰减到 1e-15 以下后截断，用 FFT 卷积；梳状与全通：反馈隔 d 个样本，按 d 分块逐块算，没有近似。
import functools
import numpy as np

def _fft(x, h):
    n = 1 << int(np.ceil(np.log2(len(x) + len(h))))
    return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(h, n), n)[:len(x)]

def _one(b, a, x):
    b, a = np.asarray(b, float) / a[0], np.asarray(a, float) / a[0]
    if len(a) > 3:
        if np.any(a[1:-1]) or np.any(b[1:-1]): raise NotImplementedError('只支持首尾两项')
        d, g, y = len(a) - 1, -a[-1], b[0] * x
        if len(b) > 1 and b[-1]: y[len(b) - 1:] += b[-1] * x[:len(x) - len(b) + 1]
        for i in range(d, len(y), d): j = min(i + d, len(y)); y[i:j] += g * y[i - d:j - d]
        return y
    h = _impulse(tuple(np.append(b, np.zeros(3 - len(b)))), tuple(np.append(a, np.zeros(3 - len(a)))))
    return _fft(x, h[:len(x)])

@functools.lru_cache(maxsize=4096)
def _impulse(b, a):
    h, y1, y2, quiet = [], 0.0, 0.0, 0
    for n in range(1 << 18):
        y = (b[n] if n < 3 else 0.0) - a[1] * y1 - a[2] * y2; h.append(y); y2, y1 = y1, y; quiet = quiet + 1 if abs(y) < 1e-15 else 0
        if quiet > 64: break
    return np.array(h)

def lfilter(b, a, x, axis=-1):
    x = np.moveaxis(np.asarray(x, float), axis, 0)
    if len(x) <= 8 and x.ndim > 1 and len(a) <= 3:   # 原曲有几处沿声道轴滤波（长度 2）：照样算，一次算完所有列
        b, a, y = np.asarray(b, float) / a[0], np.asarray(a, float) / a[0], np.zeros_like(x)
        for n in range(len(x)): y[n] = sum(b[k] * x[n - k] for k in range(len(b)) if k <= n) - sum(a[k] * y[n - k] for k in range(1, len(a)) if k <= n)
    else: y = np.apply_along_axis(lambda v: _one(b, a, v), 0, x)
    return np.moveaxis(y, 0, axis)
