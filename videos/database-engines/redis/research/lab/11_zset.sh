# 有序集合：按分数排序的值。8.12 里元素少时是一段 listpack，元素多时是 B+ 树（btree）；
# 跳表只作 ZUNION/ZINTER/ZDIFF 及其 STORE 变体的临时结构，不存进键空间（t_zset.c 开头、zset_btree.c 开头）。
# 同一批 4096 个用户：分数取年龄，写进 users:by-age。
source "$(dirname "$0")/lab_common.sh"
fresh; start; load

section "有序集合 users:by-age：4096 个成员，分数是年龄"
gen_users | sed -E 's/^HSET (user:[0-9]+) name .* age ([0-9]+)$/ZADD users:by-age \2 \1/' | "$R/redis-cli" -p "$PORT" > /dev/null
c TYPE users:by-age
c ZCARD users:by-age
c OBJECT ENCODING users:by-age
c ZSCORE users:by-age user:2050
c ZREVRANGE users:by-age 0 2 WITHSCORES
c ZRANGE users:by-age 0 2 WITHSCORES
c ZRANK users:by-age user:2050
c ZREVRANK users:by-age user:2050
c MEMORY USAGE users:by-age

section "取前 3 名、按名次取、按成员取分数：服务端各用多少微秒（SLOWLOG，5 次）"
c CONFIG SET slowlog-log-slower-than 0
slow() { cq SLOWLOG GET 1 | tr -d '\r' | sed -n '3p'; }
for cmd in "ZREVRANGE users:by-age 0 2 WITHSCORES" "ZRANK users:by-age user:2050" "ZSCORE users:by-age user:2050"; do
  printf '%s：' "$cmd"
  for k in 1 2 3 4 5; do cq SLOWLOG RESET >/dev/null; cq $cmd >/dev/null; printf '%s ' "$(slow)"; done; printf '\n'
done
c CONFIG SET slowlog-log-slower-than 10000

section "DEBUG OBJECT：btree 的有序集合在服务端日志里记了什么"
c DEBUG OBJECT users:by-age | sed -E 's/Value at:0x[0-9a-f]+/Value at:0x…/'
printf -- '--- 服务端日志（Sorted set size / Skiplist level）---\n'
grep -E 'Sorted set size|Skiplist level' "$LAB/redis.log" | sed -E 's/^[0-9]+:([MC]) [0-9]+ [A-Za-z]+ [0-9]+ [0-9:.]+ /\1 /'

section "元素少时：前 3 名放进一个小集合 top3"
mapfile -t TOP3 < <(cq ZREVRANGE users:by-age 0 2)
args=(); for m in "${TOP3[@]}"; do args+=("$(cq ZSCORE users:by-age "$m")" "$m"); done
c ZADD top3 "${args[@]}"
c OBJECT ENCODING top3
c ZREVRANGE top3 0 -1 WITHSCORES
c MEMORY USAGE top3
c DEBUG LISTPACK top3

section "zset-max-listpack-entries 128：128 个成员是 listpack，第 129 个换成 btree"
c CONFIG GET zset-max-listpack-entries
c CONFIG GET zset-max-listpack-value
c DEL size:128
for i in $(seq 1 128); do printf 'ZADD size:128 %d m%04d\n' "$i" "$i"; done | cq > /dev/null
c ZCARD size:128
c OBJECT ENCODING size:128
c DEL size:129
for i in $(seq 1 129); do printf 'ZADD size:129 %d m%04d\n' "$i" "$i"; done | cq > /dev/null
c ZCARD size:129
c OBJECT ENCODING size:129

section "成员超过 zset-max-listpack-value 64 字节：只有 3 个成员也是 btree"
LONG=$(printf 'a%.0s' $(seq 1 65))
c ZADD longmember 1 "$LONG" 2 bbb 3 ccc
c ZCARD longmember
c OBJECT ENCODING longmember

section "并集、交集、差集：ZUNIONSTORE / ZINTERSTORE / ZDIFFSTORE 的结果存成什么"
c ZADD set:a 1 x 2 y 3 z
c ZADD set:b 2 y 3 z 4 w
c ZUNIONSTORE out:union 2 set:a set:b
c OBJECT ENCODING out:union
c ZINTERSTORE out:inter 2 set:a set:b
c OBJECT ENCODING out:inter
c ZDIFFSTORE out:diff 2 set:a set:b
c OBJECT ENCODING out:diff
c ZUNIONSTORE out:big 2 users:by-age set:a
c OBJECT ENCODING out:big

section "键空间里每一个键的编码：有没有 skiplist"
{ for k in $(cq KEYS '*'); do printf 'TYPE %s\nOBJECT ENCODING %s\n' "$k" "$k"; done; } | cq | paste - - | awk '{ n[$1" "$2]++ } END { for (k in n) print k, n[k] }' | sort
stop

section "top3 的 listpack（DEBUG LISTPACK 打印在服务端的 stdout，停机后读出）"
cat "$LAB/stdout.log"

section "源码：8.12 里有序集合的编码与跳表的去向"
grep -n 'Large ZSETs use the packed B+ tree' -A 5 "$R/t_zset.c"
grep -n 'traditional Redis encoding uses a hash table' -A 4 "$R/zset_btree.c"
grep -n '^robj \*zsetTypeCreate' -A 8 "$R/t_zset.c"
grep -n 'dstobj = createZsetObject' -B 4 "$R/t_zset.c"
grep -n 'zset-max-listpack-entries\|zset-max-listpack-value' "$R/../redis.conf"
