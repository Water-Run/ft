// 由 tools/gen_data.py 从 research/lab/ 实测回显生成，不要手改。
window.LAB_DATA = {
  "generated_from": [
    "research/lab/out_01_mem_layout.txt",
    "research/lab/out_02_latency_hierarchy.txt",
    "research/lab/out_03_ram_vs_ssd.txt"
  ],
  "layout": {
    "sample_text": "ABCDEFGH",
    "bytes": [
      {
        "offset": "+0x00",
        "char": "A",
        "dec": 65,
        "hex": "0x41",
        "bits": "01000001",
        "ones": 2,
        "zeros": 6
      },
      {
        "offset": "+0x01",
        "char": "B",
        "dec": 66,
        "hex": "0x42",
        "bits": "01000010",
        "ones": 2,
        "zeros": 6
      },
      {
        "offset": "+0x02",
        "char": "C",
        "dec": 67,
        "hex": "0x43",
        "bits": "01000011",
        "ones": 3,
        "zeros": 5
      },
      {
        "offset": "+0x03",
        "char": "D",
        "dec": 68,
        "hex": "0x44",
        "bits": "01000100",
        "ones": 2,
        "zeros": 6
      },
      {
        "offset": "+0x04",
        "char": "E",
        "dec": 69,
        "hex": "0x45",
        "bits": "01000101",
        "ones": 3,
        "zeros": 5
      },
      {
        "offset": "+0x05",
        "char": "F",
        "dec": 70,
        "hex": "0x46",
        "bits": "01000110",
        "ones": 3,
        "zeros": 5
      },
      {
        "offset": "+0x06",
        "char": "G",
        "dec": 71,
        "hex": "0x47",
        "bits": "01000111",
        "ones": 4,
        "zeros": 4
      },
      {
        "offset": "+0x07",
        "char": "H",
        "dec": 72,
        "hex": "0x48",
        "bits": "01001000",
        "ones": 2,
        "zeros": 6
      }
    ],
    "word64_hex": "0x4847464544434241",
    "inplace_update": {
      "offset": "+0x00",
      "before_char": "A",
      "before_hex": "0x41",
      "before_bits": "01000001",
      "after_char": "B",
      "after_hex": "0x42",
      "after_bits": "01000010",
      "flipped_bits": 2
    }
  },
  "hierarchy": {
    "tiers": [
      {
        "label": "16 KB (L1)",
        "page_local_ns": 1.59,
        "full_rand_ns": 1.84
      },
      {
        "label": "256 KB (L2)",
        "page_local_ns": 8.45,
        "full_rand_ns": 6.96
      },
      {
        "label": "4 MB (L3)",
        "page_local_ns": 9.78,
        "full_rand_ns": 126.99
      },
      {
        "label": "16 MB (L3)",
        "page_local_ns": 58.31,
        "full_rand_ns": 124.98
      },
      {
        "label": "128 MB (DRAM)",
        "page_local_ns": 51.96,
        "full_rand_ns": 129.57
      },
      {
        "label": "256 MB (DRAM)",
        "page_local_ns": 60.9,
        "full_rand_ns": 149.53
      }
    ],
    "seq_1t_gbs": 13.46,
    "seq_4t_gbs": 29.19,
    "seq_4t_ns_per_64b": 2.19
  },
  "ram_vs_storage": {
    "ram_random_64b_ns": 128.54,
    "ssd_random_4kb_us": 112.16,
    "ssd_random_4kb_ns": 112162.0,
    "ratio_ssd_over_ram": 873,
    "hdd_7200_half_rot_ms": 4.17,
    "hdd_7200_half_rot_ns": 4166667.0,
    "ratio_hdd_rot_over_ram": 32415
  }
};
