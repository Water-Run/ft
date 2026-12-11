/*
 * 01_mem_layout.c — 内存中的字节、位与就地修改实测
 * 编译（在仓库根目录执行）：
 *   gcc -O2 videos/in-seconds/how-ram-works/research/lab/01_mem_layout.c -o videos/in-seconds/how-ram-works/build/01_mem_layout.exe
 * 说明：展示单个字符 'A'（0x41 = 01000001）以及相邻 8 字节 "ABCDEFGH"（64 位）在内存中的连续布局与就地改写。
 * 地址仅输出相对偏移（脱敏，不暴露进程绝对虚拟地址）。
 */
#include <stdio.h>
#include <stdint.h>
#include <stdalign.h>
#include <string.h>

static void print_bits(uint8_t b) {
    for (int i = 7; i >= 0; --i) {
        putchar((b >> i) & 1 ? '1' : '0');
    }
}

int main(void) {
    alignas(64) uint8_t line[64];
    memset(line, 0, sizeof(line));
    const char *sample = "ABCDEFGH";
    memcpy(line, sample, 8);

    printf("=== 01_mem_layout: 字节、位与 64 位并行总线对照 ===\n");
    printf("cache_line_bytes = %zu\n", sizeof(line));
    printf("sample_bytes     = 8 (64 bits, 对应一条 DDR 64-bit 数据总线单拍位宽)\n\n");

    printf("offset  char  dec   hex   binary    charged_1s  empty_0s\n");
    for (int i = 0; i < 8; ++i) {
        uint8_t v = line[i];
        int ones = 0;
        for (int b = 0; b < 8; ++b) ones += (v >> b) & 1;
        printf("+0x%02X   '%c'   %3u   0x%02X  ", i, v, v, v);
        print_bits(v);
        printf("  %2d          %2d\n", ones, 8 - ones);
    }

    uint64_t bus64 = 0;
    memcpy(&bus64, line, 8);
    printf("\n64-bit little-endian word at +0x00..+0x07: 0x%016llX\n", (unsigned long long)bus64);

    uint8_t before = line[0];
    line[0] = 'B';
    uint8_t after = line[0];
    uint8_t diff = before ^ after;
    int flipped = 0;
    for (int b = 0; b < 8; ++b) flipped += (diff >> b) & 1;

    printf("\n=== 就地修改单个字节 (+0x00: 'A' -> 'B') ===\n");
    printf("before: '%c' 0x%02X ", before, before); print_bits(before); putchar('\n');
    printf("after : '%c' 0x%02X ", after, after);   print_bits(after);  putchar('\n');
    printf("xor   :     0x%02X ", diff);           print_bits(diff);   printf(" (%d bits flipped in-place)\n", flipped);
    printf("neighbor +0x01 unchanged: '%c' 0x%02X\n", line[1], line[1]);
    return 0;
}
