from __future__ import annotations

import datetime as dt
import json
import os
import subprocess
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
REPO = Path(os.environ.get("DSHU_REPO", "D:/Coding/deepseek-harness-uncensored")).resolve()


def run(args: list[str]) -> str:
    p = subprocess.run(args, cwd=REPO, capture_output=True, text=True, encoding="utf-8", errors="replace")
    out = (p.stdout + (("\n[stderr] " + p.stderr) if p.returncode else "")).strip()
    return out.replace(str(REPO), "<DSHU_REPO>").replace(str(REPO).replace("/", "\\"), "<DSHU_REPO>")


def main() -> None:
    print("Captured at (local timezone):", dt.datetime.now().astimezone().isoformat(timespec="seconds"))
    print("Git HEAD:", run(["git", "rev-parse", "HEAD"]))
    print("Git log -1 (commit, author date, committer date, subject):")
    print(run(["git", "log", "-1", "--format=%H%n%aI%n%cI%n%s"]))
    status = run(["git", "status", "--porcelain=v1"])
    rows = [r for r in status.splitlines() if r]
    tracked = [r for r in rows if not r.startswith("??")]
    untracked = [r for r in rows if r.startswith("??")]
    print(f"Worktree porcelain rows: total={len(rows)}, tracked_changes={len(tracked)}, untracked={len(untracked)}")
    print("Note: worktree is concurrently edited by another session; dirty state and line numbers are a snapshot.")

    cited = [
        "product.json", "发布稿/Release-下一版.md", "发布稿/下一版验收清单.md",
        "apps/android/README.zh.md", "apps/android/runtime/host.py", "apps/android/runtime/fedora.py",
        "apps/android/runtime/system_image.py", "apps/android/runtime/android.overlay.yml",
        "apps/android/app/src/main/AndroidManifest.xml", "apps/android/app/build.gradle", "apps/android/build.gradle",
        "apps/android/app/src/main/java/com/dshuai/MainActivity.kt",
        "apps/android/app/src/main/java/com/dshuai/PanelDeck.kt",
        "apps/android/app/src/main/java/com/dshuai/LayoutGeometry.kt",
        "apps/android/app/src/main/java/com/dshuai/Development.kt",
        "apps/android/app/src/main/java/com/dshuai/FilesPanel.kt",
        "apps/android/app/src/main/java/com/dshuai/InAppBrowser.kt",
        "apps/android/app/src/main/java/com/dshuai/RuntimePaths.kt",
        "apps/android/app/src/main/java/com/dshuai/RuntimeService.kt",
        "apps/android/app/src/main/java/com/dshuai/Sessions.kt",
        "apps/android/app/src/main/java/com/dshuai/TerminalInput.kt",
        "apps/android/app/src/main/java/com/dshuai/PtyView.kt",
        "packages/client/ui-theme/src/styles/base.css",
    ]
    print("\nDirty state of key cited files (relative paths):")
    porcelain_by_path = {r[3:]: r[:2] for r in rows}
    for rel in cited:
        print(f"{porcelain_by_path.get(rel, 'clean')!s:6} {rel}")

    print("\nReferenced commits:")
    for sha in ("7cdf315279", "2bd815d6a7", "05893b1c71"):
        print(run(["git", "show", "-s", "--format=%H | %aI | %s", sha]))

    print("\n=== GitHub latest public release (gh release view) ===")
    p = subprocess.run(
        ["gh", "release", "view", "--repo", "Water-Run/deepseek-harness-uncensored",
         "--json", "tagName,publishedAt,assets"],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    if p.returncode == 0:
        data = json.loads(p.stdout)
        names = [a["name"] for a in data.get("assets", [])]
        print("tagName:", data["tagName"])
        print("publishedAt:", data["publishedAt"])
        print("asset_count:", len(names))
        print("apk_assets:", [n for n in names if n.lower().endswith(".apk")])
        print("asset_names:", ", ".join(names))
    else:
        print("gh failed with code", p.returncode)


if __name__ == "__main__":
    main()
