# 由 research/lab/ 实测回显生成 src/js/data.js（唯一通道）。
# 用法（仓库根目录）：
#   python videos/in-seconds/how-ram-works/tools/gen_data.py
import json
import os
import re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LAB = os.path.join(ROOT, 'research', 'lab')
OUT = os.path.join(ROOT, 'src', 'js', 'data.js')


def read_text(name):
    with open(os.path.join(LAB, name), 'r', encoding='utf-8-sig') as f:
        return f.read()


def parse_01(txt):
    rows = []
    for m in re.finditer(
        r'\+0x([0-9A-F]{2})\s+\'(.)\'\s+(\d+)\s+0x([0-9A-F]{2})\s+([01]{8})\s+(\d+)\s+(\d+)',
        txt,
    ):
        rows.append({
            'offset': f'+0x{m.group(1)}',
            'char': m.group(2),
            'dec': int(m.group(3)),
            'hex': f'0x{m.group(4)}',
            'bits': m.group(5),
            'ones': int(m.group(6)),
            'zeros': int(m.group(7)),
        })
    word64 = re.search(r'64-bit little-endian word.*?:\s*(0x[0-9A-F]+)', txt).group(1)
    flipped = int(re.search(r'\((\d+) bits flipped in-place\)', txt).group(1))
    after_bits = re.search(r"after\s*:\s*'B'\s+0x42\s+([01]{8})", txt).group(1)
    assert len(rows) == 8 and rows[0]['char'] == 'A' and rows[0]['bits'] == '01000001'
    return {
        'sample_text': ''.join(r['char'] for r in rows),
        'bytes': rows,
        'word64_hex': word64,
        'inplace_update': {
            'offset': '+0x00',
            'before_char': 'A',
            'before_hex': '0x41',
            'before_bits': rows[0]['bits'],
            'after_char': 'B',
            'after_hex': '0x42',
            'after_bits': after_bits,
            'flipped_bits': flipped,
        },
    }


def parse_02(txt):
    tiers = []
    for m in re.finditer(
        r'^(\d+\s+(?:KB|MB)\s+\([^)]+\))\s+([\d.]+)\s+([\d.]+)\s*$',
        txt,
        re.M,
    ):
        tiers.append({
            'label': m.group(1).strip(),
            'page_local_ns': float(m.group(2)),
            'full_rand_ns': float(m.group(3)),
        })
    bw1 = float(re.search(r'seq_read_1thread_GBs\s*=\s*([\d.]+)', txt).group(1))
    bw4 = float(re.search(r'seq_read_4thread_GBs\s*=\s*([\d.]+)', txt).group(1))
    ns64_4t = float(re.search(r'seq_read_4thread_GBs\s*=.*?\(([\d.]+)\s*ns', txt).group(1))
    assert len(tiers) == 6
    return {
        'tiers': tiers,
        'seq_1t_gbs': bw1,
        'seq_4t_gbs': bw4,
        'seq_4t_ns_per_64b': ns64_4t,
    }


def parse_03(txt):
    ram_ns = float(re.search(r'ram_random_64B_ns\s*=\s*([\d.]+)', txt).group(1))
    ssd_us = float(re.search(r'ssd_random_4KB_us\s*=\s*([\d.]+)', txt).group(1))
    ssd_ns = float(re.search(r'ssd_random_4KB_us\s*=.*?\(([\d.]+)\s*ns', txt).group(1))
    ratio_ssd = int(re.search(r'ratio_ssd_over_ram\s*=\s*(\d+)x', txt).group(1))
    hdd_rot_ns = float(re.search(r'hdd_7200rpm_half_rot_ns\s*=\s*([\d.]+)', txt).group(1))
    hdd_rot_ms = float(re.search(r'hdd_7200rpm_half_rot_ns\s*=.*?\(([\d.]+)\s*ms', txt).group(1))
    ratio_hdd_rot = int(re.search(r'ratio_hdd_rot_over_ram\s*=\s*(\d+)x', txt).group(1))
    return {
        'ram_random_64b_ns': ram_ns,
        'ssd_random_4kb_us': ssd_us,
        'ssd_random_4kb_ns': ssd_ns,
        'ratio_ssd_over_ram': ratio_ssd,
        'hdd_7200_half_rot_ms': hdd_rot_ms,
        'hdd_7200_half_rot_ns': hdd_rot_ns,
        'ratio_hdd_rot_over_ram': ratio_hdd_rot,
    }


def main():
    data = {
        'generated_from': [
            'research/lab/out_01_mem_layout.txt',
            'research/lab/out_02_latency_hierarchy.txt',
            'research/lab/out_03_ram_vs_ssd.txt',
        ],
        'layout': parse_01(read_text('out_01_mem_layout.txt')),
        'hierarchy': parse_02(read_text('out_02_latency_hierarchy.txt')),
        'ram_vs_storage': parse_03(read_text('out_03_ram_vs_ssd.txt')),
    }
    js = (
        '// 由 tools/gen_data.py 从 research/lab/ 实测回显生成，不要手改。\n'
        'window.LAB_DATA = ' + json.dumps(data, ensure_ascii=False, indent=2) + ';\n'
    )
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(js)
    print(f'Wrote {OUT} ({len(js)} bytes)')


if __name__ == '__main__':
    main()
