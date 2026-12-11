/*
 * 03_ram_vs_ssd.c — 同一台机器上实测：主内存随机读 vs NVMe SSD 无缓冲随机 4 KB 读
 * 编译（在仓库根目录执行）：
 *   gcc -O2 videos/in-seconds/how-ram-works/research/lab/03_ram_vs_ssd.c -o videos/in-seconds/how-ram-works/build/03_ram_vs_ssd.exe
 * 说明：
 *   - 内存侧：128 MB 缓冲区，Sattolo 单环 64 字节随机跳转（绕过 CPU 缓存与预取）。
 *   - SSD 侧：在 build/ 下创建 128 MB 临时文件，使用 FILE_FLAG_NO_BUFFERING | FILE_FLAG_RANDOM_ACCESS
 *     绕过操作系统页缓存，执行 2,000 次 4 KB 对齐随机读，测试后立即删除临时文件。
 *   - 输出只打印相对文件名，不包含本机绝对路径或主机名。
 */
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>

static uint64_t rng = 0xD1B54A32D192ED03ULL;
static uint64_t next_u64(void) {
    uint64_t x = rng;
    x ^= x << 13;
    x ^= x >> 7;
    x ^= x << 17;
    rng = x;
    return x;
}

static double now_sec(LARGE_INTEGER freq) {
    LARGE_INTEGER t;
    QueryPerformanceCounter(&t);
    return (double)t.QuadPart / (double)freq.QuadPart;
}

typedef struct { size_t next; uint64_t pad[7]; } Node;

static double measure_ram_ns(LARGE_INTEGER freq, size_t *sink) {
    const size_t bytes = 128ULL * 1024 * 1024;
    const size_t n = bytes / sizeof(Node);
    const size_t steps = 2000000ULL;
    Node *arr = (Node *)_aligned_malloc(n * sizeof(Node), 64);
    size_t *perm = (size_t *)malloc(n * sizeof(size_t));
    if (!arr || !perm) { fprintf(stderr, "ram alloc failed\n"); exit(1); }
    for (size_t i = 0; i < n; ++i) perm[i] = i;
    rng = 0x128128128ULL;
    for (size_t i = n - 1; i > 0; --i) {
        size_t j = (size_t)(next_u64() % i);
        size_t tmp = perm[i]; perm[i] = perm[j]; perm[j] = tmp;
    }
    for (size_t i = 0; i < n; ++i) arr[i].next = perm[i];
    free(perm);

    size_t idx = 0;
    for (size_t i = 0; i < 100000; ++i) idx = arr[idx].next;
    double t0 = now_sec(freq);
    for (size_t i = 0; i < steps; ++i) idx = arr[idx].next;
    double t1 = now_sec(freq);
    *sink ^= idx;
    _aligned_free(arr);
    return (t1 - t0) * 1e9 / (double)steps;
}

static double measure_ssd_us(const char *path, LARGE_INTEGER freq, uint64_t *sink) {
    const uint64_t file_bytes = 128ULL * 1024 * 1024;
    const DWORD chunk = 1024 * 1024;
    uint8_t *wbuf = (uint8_t *)_aligned_malloc(chunk, 4096);
    if (!wbuf) { fprintf(stderr, "wbuf alloc failed\n"); exit(1); }
    for (DWORD i = 0; i < chunk; ++i) wbuf[i] = (uint8_t)(i * 31 + 7);

    HANDLE hf = CreateFileA(path, GENERIC_WRITE, 0, NULL, CREATE_ALWAYS,
                            FILE_FLAG_NO_BUFFERING | FILE_FLAG_WRITE_THROUGH, NULL);
    if (hf == INVALID_HANDLE_VALUE) { fprintf(stderr, "create temp file failed: %lu\n", GetLastError()); exit(1); }
    for (uint64_t off = 0; off < file_bytes; off += chunk) {
        DWORD written = 0;
        if (!WriteFile(hf, wbuf, chunk, &written, NULL) || written != chunk) {
            fprintf(stderr, "write failed\n"); exit(1);
        }
    }
    CloseHandle(hf);
    _aligned_free(wbuf);

    hf = CreateFileA(path, GENERIC_READ, 0, NULL, OPEN_EXISTING,
                     FILE_FLAG_NO_BUFFERING | FILE_FLAG_RANDOM_ACCESS, NULL);
    if (hf == INVALID_HANDLE_VALUE) { fprintf(stderr, "reopen temp file failed: %lu\n", GetLastError()); exit(1); }

    const DWORD blk = 4096;
    const uint64_t nblocks = file_bytes / blk;
    const int reads = 2000;
    uint8_t *rbuf = (uint8_t *)_aligned_malloc(blk, 4096);
    rng = 0x55D4096ULL;

    /* 预热 64 次 */
    for (int i = 0; i < 64; ++i) {
        LARGE_INTEGER pos;
        pos.QuadPart = (LONGLONG)((next_u64() % nblocks) * blk);
        SetFilePointerEx(hf, pos, NULL, FILE_BEGIN);
        DWORD got = 0;
        ReadFile(hf, rbuf, blk, &got, NULL);
    }

    uint64_t acc = 0;
    double t0 = now_sec(freq);
    for (int i = 0; i < reads; ++i) {
        LARGE_INTEGER pos;
        pos.QuadPart = (LONGLONG)((next_u64() % nblocks) * blk);
        SetFilePointerEx(hf, pos, NULL, FILE_BEGIN);
        DWORD got = 0;
        if (!ReadFile(hf, rbuf, blk, &got, NULL) || got != blk) {
            fprintf(stderr, "read failed at %d\n", i); exit(1);
        }
        acc += rbuf[0];
    }
    double t1 = now_sec(freq);
    *sink ^= acc;

    CloseHandle(hf);
    _aligned_free(rbuf);
    DeleteFileA(path);
    return (t1 - t0) * 1e6 / (double)reads;
}

int main(int argc, char **argv) {
    const char *tmp = (argc > 1) ? argv[1] : "ssd_bench_tmp.bin";
    LARGE_INTEGER freq;
    QueryPerformanceFrequency(&freq);
    SetThreadAffinityMask(GetCurrentThread(), 1);

    size_t rsink = 0;
    uint64_t ssink = 0;
    double ram_ns = measure_ram_ns(freq, &rsink);
    double ssd_us = measure_ssd_us(tmp, freq, &ssink);
    double ssd_ns = ssd_us * 1000.0;
    double hdd_rot_ns = (60.0 / 7200.0 / 2.0) * 1e9; /* 7200 RPM 半圈理论均值 4,166,667 ns */

    printf("=== 03_ram_vs_ssd: 同机单次随机读取延迟实测对照 ===\n");
    printf("ram_random_64B_ns       = %.2f ns\n", ram_ns);
    printf("ssd_random_4KB_us       = %.2f us  (%.0f ns, FILE_FLAG_NO_BUFFERING)\n", ssd_us, ssd_ns);
    printf("ratio_ssd_over_ram      = %.0fx\n", ssd_ns / ram_ns);
    printf("hdd_7200rpm_half_rot_ns = %.0f ns  (%.2f ms, 仅半圈等待下限，未计寻道)\n", hdd_rot_ns, hdd_rot_ns / 1e6);
    printf("ratio_hdd_rot_over_ram  = %.0fx\n", hdd_rot_ns / ram_ns);
    printf("sink_check              = %zu / %llu\n", rsink & 0xFFFF, (unsigned long long)(ssink & 0xFFFF));
    return 0;
}
