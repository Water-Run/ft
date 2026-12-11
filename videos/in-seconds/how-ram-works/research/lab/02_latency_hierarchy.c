/*
 * 02_latency_hierarchy.c — 实测 L1 / L2 / L3 缓存到主内存（DRAM）的延迟阶梯与顺序读取带宽
 * 编译（在仓库根目录执行）：
 *   gcc -O2 -std=c11 videos/in-seconds/how-ram-works/research/lab/02_latency_hierarchy.c -o videos/in-seconds/how-ram-works/build/02_latency_hierarchy.exe
 * 说明：
 *   1. 页内随机 64B 步长跳转（避免小容量 L3 阶段被 4KB TLB 抖动掩盖，同时仍以数据依赖链阻止 CPU 乱序与预取）
 *      展示从 L1 → L2 → L3 → 主内存（DRAM）的延迟阶梯。
 *   2. 另测 256 MB 缓冲区上的单线程与 4 线程顺序读带宽（GB/s），展示行缓存命中、突发传输与多通道宽总线的真实吞吐。
 */
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>

static uint64_t rng_state = 0x9E3779B97F4A7C15ULL;
static uint64_t xorshift64(void) {
    uint64_t x = rng_state;
    x ^= x << 13;
    x ^= x >> 7;
    x ^= x << 17;
    rng_state = x;
    return x;
}

static double now_sec(LARGE_INTEGER freq) {
    LARGE_INTEGER t;
    QueryPerformanceCounter(&t);
    return (double)t.QuadPart / (double)freq.QuadPart;
}

typedef struct {
    size_t next;
    uint64_t pad[7]; /* 64 字节 = 1 cache line */
} Node;

__attribute__((noinline))
static size_t run_chase(const Node *arr, size_t steps, size_t idx) {
    for (size_t i = 0; i < steps; ++i) idx = arr[idx].next;
    return idx;
}

/* 在每个 4KB 页内随机走 16 个 64B 缓存行再跳到下一个随机页：既打破顺序预取，又减少 L3 阶段的 TLB 页表遍历干扰 */
static double bench_hierarchy(size_t bytes, size_t steps, int full_rand, LARGE_INTEGER freq, size_t *sink) {
    size_t n = bytes / sizeof(Node);
    Node *arr = (Node *)_aligned_malloc(n * sizeof(Node), 64);
    if (!arr) { fprintf(stderr, "alloc failed\n"); exit(1); }
    rng_state = 0x20261211ULL ^ bytes ^ (uint64_t)full_rand;

    if (full_rand) {
        size_t *p = (size_t *)malloc(n * sizeof(size_t));
        for (size_t i = 0; i < n; ++i) p[i] = i;
        for (size_t i = n - 1; i > 0; --i) {
            size_t j = (size_t)(xorshift64() % i);
            size_t t = p[i]; p[i] = p[j]; p[j] = t;
        }
        for (size_t i = 0; i < n; ++i) arr[i].next = p[i];
        free(p);
    } else {
        size_t np = n / 64;
        size_t *pp = (size_t *)malloc(np * sizeof(size_t));
        for (size_t i = 0; i < np; ++i) pp[i] = i;
        for (size_t i = np - 1; i > 0; --i) {
            size_t j = (size_t)(xorshift64() % i);
            size_t t = pp[i]; pp[i] = pp[j]; pp[j] = t;
        }
        for (size_t pg = 0; pg < np; ++pg) {
            size_t base = pg * 64;
            size_t ord[64];
            for (int k = 0; k < 64; ++k) ord[k] = k;
            for (int k = 63; k > 0; --k) {
                int j = (int)(xorshift64() % k);
                size_t t = ord[k]; ord[k] = ord[j]; ord[j] = t;
            }
            for (int k = 0; k < 63; ++k) arr[base + ord[k]].next = base + ord[k + 1];
            arr[base + ord[63]].next = pp[pg] * 64;
        }
        free(pp);
    }

    size_t idx = run_chase(arr, 200000, 0);
    double t0 = now_sec(freq);
    idx = run_chase(arr, steps, idx);
    double t1 = now_sec(freq);
    *sink ^= idx;
    _aligned_free(arr);
    return (t1 - t0) * 1e9 / (double)steps;
}

typedef struct {
    const uint64_t *buf;
    size_t start;
    size_t end;
    int rounds;
    uint64_t sum;
} SeqTask;

static DWORD WINAPI seq_worker(LPVOID arg) {
    SeqTask *t = (SeqTask *)arg;
    uint64_t s0 = 0, s1 = 0, s2 = 0, s3 = 0;
    for (int r = 0; r < t->rounds; ++r) {
        for (size_t i = t->start; i < t->end; i += 4) {
            s0 += t->buf[i];
            s1 += t->buf[i + 1];
            s2 += t->buf[i + 2];
            s3 += t->buf[i + 3];
        }
    }
    t->sum = s0 + s1 + s2 + s3;
    return 0;
}

static double bench_seq_mt(size_t bytes, int nthreads, int rounds, LARGE_INTEGER freq, uint64_t *sink) {
    size_t n = bytes / sizeof(uint64_t);
    uint64_t *buf = (uint64_t *)_aligned_malloc(bytes, 64);
    if (!buf) { fprintf(stderr, "seq alloc failed\n"); exit(1); }
    for (size_t i = 0; i < n; ++i) buf[i] = i * 2654435761ULL;

    SeqTask tasks[8];
    HANDLE handles[8];
    size_t chunk = (n / (size_t)nthreads) & ~3ULL;

    /* 预热 */
    uint64_t w = 0;
    for (size_t i = 0; i < n; i += 8) w += buf[i];

    double t0 = now_sec(freq);
    for (int k = 0; k < nthreads; ++k) {
        tasks[k].buf = buf;
        tasks[k].start = (size_t)k * chunk;
        tasks[k].end = (k == nthreads - 1) ? (n & ~3ULL) : ((size_t)(k + 1) * chunk);
        tasks[k].rounds = rounds;
        tasks[k].sum = 0;
        handles[k] = CreateThread(NULL, 0, seq_worker, &tasks[k], 0, NULL);
    }
    WaitForMultipleObjects(nthreads, handles, TRUE, INFINITE);
    double t1 = now_sec(freq);

    for (int k = 0; k < nthreads; ++k) { CloseHandle(handles[k]); *sink ^= tasks[k].sum; }
    *sink ^= w;
    _aligned_free(buf);
    return ((double)bytes * rounds / 1e9) / (t1 - t0);
}

static double median3(double a, double b, double c) {
    if (a > b) { double t = a; a = b; b = t; }
    if (b > c) { double t = b; b = c; c = t; }
    if (a > b) { double t = a; a = b; b = t; }
    return b;
}

int main(void) {
    LARGE_INTEGER freq;
    QueryPerformanceFrequency(&freq);
    SetThreadAffinityMask(GetCurrentThread(), 1);

    printf("=== 02_latency_hierarchy: 缓存到主内存延迟阶梯 (64B pointer-chasing) ===\n");
    const size_t sizes_kb[] = { 16, 256, 4096, 16384, 131072, 262144 };
    const char *labels[]    = { "16 KB (L1)", "256 KB (L2)", "4 MB (L3)", "16 MB (L3)", "128 MB (DRAM)", "256 MB (DRAM)" };
    int count = (int)(sizeof(sizes_kb) / sizeof(sizes_kb[0]));
    size_t sink = 0;

    printf("%-16s  %14s  %14s\n", "working_set", "page_local_ns", "full_rand_ns");
    for (int i = 0; i < count; ++i) {
        size_t bytes = sizes_kb[i] * 1024ULL;
        size_t st = (sizes_kb[i] >= 65536) ? 3000000ULL : 10000000ULL;
        double pl = median3(
            bench_hierarchy(bytes, st, 0, freq, &sink),
            bench_hierarchy(bytes, st, 0, freq, &sink),
            bench_hierarchy(bytes, st, 0, freq, &sink)
        );
        double fr = median3(
            bench_hierarchy(bytes, st, 1, freq, &sink),
            bench_hierarchy(bytes, st, 1, freq, &sink),
            bench_hierarchy(bytes, st, 1, freq, &sink)
        );
        printf("%-16s  %14.2f  %14.2f\n", labels[i], pl, fr);
    }

    printf("\n=== 256 MB 主内存顺序读取吞吐 (单线程 vs 4 线程) ===\n");
    uint64_t bsink = 0;
    double bw1 = median3(
        bench_seq_mt(256ULL * 1024 * 1024, 1, 6, freq, &bsink),
        bench_seq_mt(256ULL * 1024 * 1024, 1, 6, freq, &bsink),
        bench_seq_mt(256ULL * 1024 * 1024, 1, 6, freq, &bsink)
    );
    double bw4 = median3(
        bench_seq_mt(256ULL * 1024 * 1024, 4, 6, freq, &bsink),
        bench_seq_mt(256ULL * 1024 * 1024, 4, 6, freq, &bsink),
        bench_seq_mt(256ULL * 1024 * 1024, 4, 6, freq, &bsink)
    );
    printf("seq_read_1thread_GBs = %.2f GB/s (%.2f ns / 64B line)\n", bw1, 64.0 / bw1);
    printf("seq_read_4thread_GBs = %.2f GB/s (%.2f ns / 64B line)\n", bw4, 64.0 / bw4);
    printf("sink_check           = %zu / %llu\n", sink & 0xFFFF, (unsigned long long)(bsink & 0xFFFF));
    return 0;
}
