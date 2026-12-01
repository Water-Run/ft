#!/bin/sh
# 08：grep --color 的缺省样式（不设 GREP_COLORS 时匹配处的转义序列）
unset GREP_COLORS GREP_COLOR
grep --version | head -1
echo "订单 730261 于 2026-11-28 发货" | grep --color=always -P '\d{4}-\d{2}-\d{2}' | od -c | head -5
