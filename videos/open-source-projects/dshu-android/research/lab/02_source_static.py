from __future__ import annotations

import ast
import os
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
REPO = Path(os.environ.get("DSHU_REPO", "D:/Coding/deepseek-harness-uncensored")).resolve()
ANDROID_NS = "{http://schemas.android.com/apk/res/android}"


def rel_lines(rel: str, start: int, end: int) -> None:
    lines = (REPO / rel).read_text(encoding="utf-8").splitlines()
    print(f"\n[{rel} lines {start}-{end}]")
    for n in range(start, min(end, len(lines)) + 1):
        print(f"{rel}:{n}: {lines[n - 1]}")


def main() -> None:
    manifest_rel = "apps/android/app/src/main/AndroidManifest.xml"
    root = ET.parse(REPO / manifest_rel).getroot()
    perms = [el.attrib[ANDROID_NS + "name"] for el in root.findall("uses-permission")]
    app = root.find("application")
    service = root.find("application/service")
    print("=== AndroidManifest.xml ===")
    print("uses-permission:", ", ".join(perms))
    for key in ("allowBackup", "usesCleartextTraffic", "resizeableActivity"):
        print(f"application {key} = {app.attrib.get(ANDROID_NS + key)}")
    print("RuntimeService exported =", service.attrib.get(ANDROID_NS + "exported"),
          "stopWithTask =", service.attrib.get(ANDROID_NS + "stopWithTask"))
    for required in ("android.permission.FOREGROUND_SERVICE", "android.permission.POST_NOTIFICATIONS",
                     "android.permission.WAKE_LOCK", "android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS"):
        assert required in perms, required
    assert app.attrib[ANDROID_NS + "allowBackup"] == "false"

    gradle_rel = "apps/android/app/build.gradle"
    root_gradle_rel = "apps/android/build.gradle"
    gradle = (REPO / gradle_rel).read_text(encoding="utf-8")
    root_gradle = (REPO / root_gradle_rel).read_text(encoding="utf-8")
    print("\n=== build.gradle SDK / ABI / package ===")
    for key in ("namespace", "applicationId", "minSdk", "targetSdk", "versionName"):
        m = re.search(rf"^\s*{key}\s*=?\s*(.+)$", gradle, re.M)
        print(f"{key} = {m.group(1).strip() if m else 'NOT FOUND'}")
    abi_m = re.search(r'ext\.abi\s*=\s*(.+)', root_gradle)
    abi_allowed = re.search(r'if\s*\(!\(abi in\s*(\[[^\]]+\])', root_gradle)
    print("default abi =", abi_m.group(1).strip() if abi_m else None)
    print("allowed abi =", abi_allowed.group(1) if abi_allowed else None)
    assert "minSdk 28" in gradle and "targetSdk 28" in gradle
    assert '"arm64-v8a"' in abi_m.group(1) and '"x86_64"' in abi_allowed.group(1)

    host_rel = "apps/android/runtime/host.py"
    host_src = (REPO / host_rel).read_text(encoding="utf-8")
    tree = ast.parse(host_src)
    skip = omit = None
    for node in tree.body:
        if isinstance(node, ast.Assign):
            names = [t.id for t in node.targets if isinstance(t, ast.Name)]
            if "SKIP" in names:
                skip = ast.literal_eval(node.value)
            if "OMIT" in names:
                omit = ast.literal_eval(node.value.args[0])
    print("\n=== host.py packaging exclusions ===")
    print("SKIP =", sorted(skip))
    print("OMIT regex =", omit)
    print("removes cua.patch.yml =", '"./cua.patch.yml"' in host_src)
    assert "frida" in skip and any("dsh-cua" in s for s in skip)
    assert "|exe|" in omit and "|node|" in omit

    checks = [
        ("apps/android/app/src/main/java/com/dshuai/TerminalInput.kt", 16, 20),
        ("apps/android/app/src/main/java/com/dshuai/Sessions.kt", 29, 33),
        ("apps/android/app/src/main/java/com/dshuai/Sessions.kt", 52, 58),
        ("apps/android/app/src/main/res/values-zh/strings.xml", 327, 328),
        ("apps/android/app/src/main/java/com/dshuai/PtyView.kt", 627, 661),
        ("apps/android/app/src/main/java/com/dshuai/RuntimePaths.kt", 75, 105),
        ("apps/android/app/src/main/java/com/dshuai/WebHost.kt", 57, 68),
        ("apps/android/app/src/main/java/com/dshuai/InAppBrowser.kt", 239, 257),
        ("apps/android/app/src/main/java/com/dshuai/MainActivity.kt", 301, 334),
        ("apps/android/app/src/main/java/com/dshuai/PanelDeck.kt", 17, 32),
        ("apps/android/runtime/android.overlay.yml", 12, 15),
        ("packages/context/prompt-appends/src/index.ts", 38, 42),
        ("packages/context/prompt-appends/src/index.ts", 80, 84),
        ("packages/client/ui-settings-general/src/client/locales.ts", 137, 139),
        ("product.json", 1, 10),
    ]
    print("\n=== Exact current-worktree source lines ===")
    for rel, start, end in checks:
        rel_lines(rel, start, end)

    print("\nSTATIC CHECK RESULT: PASS (all assertions passed; paths above are relative to DSHU repository).")


if __name__ == "__main__":
    main()
