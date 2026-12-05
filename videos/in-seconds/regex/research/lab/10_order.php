<?php
// 10（PHP / PCRE）：同一个顺序问题交给 PCRE，对照 10_order.py
// 第 j 层的 (a+) 是外层 + 的第 j 轮；每层后面的零宽前瞻只放行「这一轮之后剩下的 a 不少于目标分法」的分支。
// 嵌套写法只写到目标分法的轮数，轮数更多的分法走不通，期望值按这一点从参照实现里取。
$S = 'aaaab';
$A_END = strpos($S, 'b');

function ways(int $n, array $acc = []): array {
    if ($n === 0) return [$acc];
    $out = [];
    for ($k = $n; $k >= 1; $k--) foreach (ways($n - $k, array_merge($acc, [$k])) as $w) $out[] = $w;
    return $out;
}
$WAYS = ways(4);

function fmt($w): string { return $w ? '(' . implode(')(', array_map(fn($k) => str_repeat('a', $k), $w)) . ')' : '无匹配'; }
function has(array $list, array $w): bool { foreach ($list as $x) if ($x === $w) return true; return false; }
function pad(string $s, int $n): string { return $s . str_repeat(' ', max(0, $n - strlen($s))); }

function explore(bool $lazy): array {
    global $S, $A_END;
    $log = [];
    $loop = function (int $pos, array $runs) use (&$loop, &$log, $lazy, $S, $A_END) {
        $n = 0;
        while ($pos + $n < strlen($S) && $S[$pos + $n] === 'a') $n++;
        for ($i = 0; $i < $n; $i++) {
            $k = $lazy ? $i + 1 : $n - $i;
            if ($loop($pos + $k, array_merge($runs, [$k]))) return true;
        }
        if ($pos === $A_END) $log[] = $runs;
        return $pos === strlen($S);
    };
    $counts = [];
    for ($start = 0; $start < strlen($S); $start++) {
        $before = count($log);
        $hit = $loop($start, []);
        $counts[] = count($log) - $before;
        if ($hit) break;
    }
    return [$counts, array_slice($log, 0, $counts[0])];
}

function pattern_for(array $target, bool $lazy): string {
    global $A_END;
    $rec = function (int $j) use (&$rec, $target, $lazy, $A_END) {
        if ($j === count($target)) return '';
        $r = $A_END - array_sum(array_slice($target, 0, $j + 1));
        $la = $r ? '(?=a{' . $r . '})' : '';
        $inner = $rec($j + 1);
        return '(a+' . ($lazy ? '?' : '') . ')' . $la . ($inner ? '(?:' . $inner . ')?' : '');
    };
    return $rec(0) . 'b';
}

function allowed(array $way, array $target): bool {
    global $A_END;
    for ($j = 1; $j <= count($way); $j++) {
        if ($A_END - array_sum(array_slice($way, 0, $j)) < $A_END - array_sum(array_slice($target, 0, $j))) return false;
    }
    return true;
}

function ask(array $engineOrder, bool $lazy): array {
    global $WAYS, $S;
    $rows = [];
    foreach ($WAYS as $target) {
        $keep = array_values(array_filter($WAYS, fn($w) => allowed($w, $target)));
        $expected = null;
        foreach ($engineOrder as $w) if (has($keep, $w) && count($w) <= count($target)) { $expected = $w; break; }   // 嵌套写法只写到目标分法的轮数
        $p = pattern_for($target, $lazy);
        $got = null;
        if (preg_match('/' . $p . '/', $S, $m)) {
            $got = [];
            for ($i = 1; $i <= 4; $i++) $got[] = isset($m[$i]) && $m[$i] !== '' ? strlen($m[$i]) : 0;   // 没参与的组是空串
            $got = array_values(array_filter($got, fn($k) => $k > 0));
        }
        $rows[] = [$target, $keep, $expected, $p, $got];
    }
    return $rows;
}

function report(array $rows): void {
    $sameTarget = 0; $sameRef = 0;
    foreach ($rows as $i => [$target, $keep, $expected, $p, $got]) {
        $eqT = $got === $target; $eqR = $got === $expected;
        if ($eqT) $sameTarget++;
        if ($eqR) $sameRef++;
        echo ($i + 1) . '  目标 ' . pad(fmt($target), 20) . ' 放行 ' . count($keep) . ' 种  引擎停在 ' . pad(fmt($got), 20)
            . ' 等于目标 ' . ($eqT ? '是' : '否') . '  等于参照实现 ' . ($eqR ? '是' : '否') . '  ' . $p . "\n";
    }
    echo "引擎停在目标分法上 $sameTarget/8；与参照实现一致 $sameRef/8\n\n";
}

echo 'php ', PHP_VERSION, ' pcre ', PCRE_VERSION, ' ', PHP_OS, "\n";
echo '输入: ', $S, ' 起点 0 上 a 的个数: ', $A_END, "\n\n";
echo "== 1. 参照实现：按回溯语义展开 (a+)+$ ==\n";
[$gCounts, $gOrder] = explore(false);
[$lCounts, $lOrder] = explore(true);
echo '贪婪 (a+)  各起点分完去对 $ 的次数 ', implode(' ', $gCounts), ' 起点 0 的顺序: ', implode(' ', array_map('fmt', $gOrder)), "\n";
echo '懒惰 (a+?) 各起点分完去对 $ 的次数 ', implode(' ', $lCounts), ' 起点 0 的顺序: ', implode(' ', array_map('fmt', $lOrder)), "\n";
echo '贪婪顺序与 09 的枚举顺序相同: ', $gOrder === $WAYS ? 'True' : 'False', ' 懒惰顺序是贪婪顺序的倒序: ', $lOrder === array_reverse($WAYS) ? 'True' : 'False', "\n\n";
echo "== 2. PCRE：贪婪的嵌套写法 ==\n";
$gRows = ask($gOrder, false);
foreach ($gRows as $i => [$target, $keep, $expected, $p, $got]) {
    $bad = $expected !== $target;
    foreach (array_slice($gOrder, 0, $i) as $w) if (has($keep, $w)) $bad = true;
    if ($bad) { fwrite(STDERR, "放行集合应恰好排除排在目标之前的分法\n"); exit(1); }
}
report($gRows);
echo "== 3. 反证：内层换成懒惰量词 a+? ==\n";
report(ask($lOrder, true));
preg_match('/(a+)+b/', $S, $m);
echo '原式写法 (a+)+b（外层 +，不嵌套）最先停在: ', fmt([strlen($m[1])]), "（只留最后一轮）\n";
