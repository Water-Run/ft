from __future__ import annotations

import hashlib
import json
import os
import subprocess
import sys
import zipfile
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

REPO = Path(os.environ.get("DSHU_REPO", "D:/Coding/deepseek-harness-uncensored")).resolve()
APK_REL = "apps/android/app/build/outputs/apk/candidate/app-candidate.apk"
APK = REPO / APK_REL
OUT = Path(__file__).resolve().parents[2] / "src" / "media" / "payloads.json"
NAMES = ["packages.zip", "host.zip", "usr.zip", "fedora.oci.tar.xz", "nim.tar.xz"]


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()


def main() -> None:
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=REPO, text=True, encoding="utf-8").strip()
    apk_bytes = APK.stat().st_size
    apk_sha = sha256(APK)
    payloads = []
    with zipfile.ZipFile(APK) as zf:
        entries = {info.filename: info for info in zf.infolist()}
        for name in NAMES:
            info = entries[f"assets/{name}"]
            packed = info.compress_size
            payloads.append({
                "name": name,
                "bytes": packed,
                "mib": round(packed / 1024**2, 4),
                "mb": round(packed / 10**6, 4),
                "share": round(packed / apk_bytes, 8),
                "share_percent": round(packed * 100 / apk_bytes, 4),
                "uncompressed_bytes": info.file_size,
                "uncompressed_mib": round(info.file_size / 1024**2, 4),
                "compress_type": info.compress_type,
            })
        asset_entries = [i for i in zf.infolist() if i.filename.startswith("assets/")]
        total_entries = len(zf.infolist())
        asset_packed_sum = sum(i.compress_size for i in asset_entries)

    payload_sum = sum(p["bytes"] for p in payloads)
    result = {
        "apk_path": APK_REL,
        "source_commit": commit,
        "apk_bytes": apk_bytes,
        "apk_mib": round(apk_bytes / 1024**2, 4),
        "apk_mb": round(apk_bytes / 10**6, 4),
        "apk_sha256": apk_sha,
        "payloads": payloads,
        "five_payloads_sum_bytes": payload_sum,
        "five_payloads_share": round(payload_sum / apk_bytes, 8),
        "five_payloads_share_percent": round(payload_sum * 100 / apk_bytes, 4),
        "all_assets_packed_bytes": asset_packed_sum,
        "other_apk_bytes_excluding_five": apk_bytes - payload_sum,
        "zip_entry_count": total_entries,
        "docs_reference": {
            "free_space_required": "3 GB",
            "first_boot_minutes": "2-5 minutes (2-5 分钟)",
            "source": "apps/android/README.zh.md lines 30, 53",
        },
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"APK (relative): {APK_REL}")
    print(f"Source commit (git rev-parse HEAD): {commit}")
    print(f"APK exact bytes: {apk_bytes}")
    print(f"APK MiB (bytes / 2^20): {apk_bytes / 1024**2:.6f} (json rounded: {result['apk_mib']})")
    print(f"APK MB (bytes / 10^6): {apk_bytes / 10**6:.6f} (json rounded: {result['apk_mb']})")
    print(f"APK SHA-256: {apk_sha}")
    print(f"ZIP total entries: {total_entries}; all assets packed bytes: {asset_packed_sum} ({asset_packed_sum * 100 / apk_bytes:.4f}%)")
    print("\nPayload compressed sizes inside APK (zipfile ZipInfo.compress_size):")
    print("name | packed_bytes | MiB | MB | share_of_APK_% | uncompressed_entry_bytes | compress_type")
    for p in payloads:
        ctype = "STORED(0)" if p["compress_type"] == 0 else str(p["compress_type"])
        print(f"{p['name']} | {p['bytes']} | {p['bytes'] / 1024**2:.6f} | {p['bytes'] / 10**6:.6f} | {p['share_percent']:.4f}% | {p['uncompressed_bytes']} | {ctype}")
    print(f"\nFive payloads sum: {payload_sum} bytes = {payload_sum / 1024**2:.6f} MiB = {payload_sum * 100 / apk_bytes:.4f}% of APK")
    print(f"Remaining APK (other entries + ZIP overhead): {apk_bytes - payload_sum} bytes ({(apk_bytes - payload_sum) * 100 / apk_bytes:.4f}%)")
    print("\nNote: fedora.oci.tar.xz and nim.tar.xz uncompressed_entry_bytes are archive bytes before xz decompression,")
    print("not installed filesystem size. 3 GB free-space recommendation and 2-5 minute first-boot expansion time")
    print("come from apps/android/README.zh.md lines 30 and 53; this script does not measure Android device installation.")
    print(f"Wrote {OUT.name} to src/media (no personal path recorded).")


if __name__ == "__main__":
    main()
