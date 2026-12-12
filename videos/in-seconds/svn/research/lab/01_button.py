"""在全新的本地 SVN 库复现同一行的两种改法。需要 svn、svnadmin、svnlook。"""
import os
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory

LAB = Path(__file__).resolve().parent
BIN = LAB.parent / "_src" / "dist" / "bin"
OUT = LAB / "out_01_button.txt"
NAME = "index.html"
log = []


def record(label):
    log.append(f"\n## {label}\n")


def run(cwd, tool, *args, author=None, fail=False):
    exe = shutil.which(tool, path=str(BIN)) or shutil.which(tool)
    if not exe:
        raise FileNotFoundError(tool)
    cmd = [exe, *args]
    if tool == "svn":
        cmd.extend(["--non-interactive", "--no-auth-cache", "--config-dir", str(base / "conf")])
        if author:
            cmd.extend(["--username", author])
    proc = subprocess.run(cmd, cwd=cwd, env={**os.environ, "LC_ALL": "C", "LANG": "C"},
                          stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    # 消除本机环境信息。file URL 和文件系统绝对路径统一指向虚构的 /demo。
    def clean(s):
        for src, dst in [(base.as_uri(), "file:///demo"), (str(base), "/demo"),
                         (base.as_posix(), "/demo")]:
            s = s.replace(src, dst)
        return s.replace("\r\n", "\n")
    body = clean(proc.stdout.decode("utf-8"))
    log.append(clean(f"[{cwd.relative_to(base).as_posix()}] $ {tool} {subprocess.list2cmdline(args)}\n"))
    log.append(body)
    log.append(f"(exit {proc.returncode})\n")
    assert (proc.returncode != 0) == fail, body
    return body.strip()


def read(work):
    text = (work / NAME).read_text(encoding="utf-8")
    log.append(f"[{work.name}/{NAME}]\n{text}")
    return text


def edit(work, text):
    (work / NAME).write_text(text, encoding="utf-8", newline="\n")
    return read(work)


def button(label):
    return f"<button>{label}</button>\n"


def trial(control=False):
    root = base / ("control" if control else "main")
    root.mkdir()
    origin, zhang, lin = (root / d for d in ["repo", "zhang", "lin"])
    url = origin.as_uri()
    record("control" if control else "seed")
    run(root, "svnadmin", "create", "repo")
    assert run(root, "svnlook", "youngest", "repo") == "0"
    (root / "initial").mkdir()
    start = button("下载")
    if control:
        start = "<h1>相册</h1>\n<p>照片</p>\n" + start
    edit(root / "initial", start)
    run(root, "svn", "import", "initial", url, "-m", "Add button", author="team")
    for wc in (zhang, lin):
        run(root, "svn", "checkout", url, wc.name)
        assert read(wc) == start
    record("control-edit" if control else "edit")
    a = edit(zhang, start.replace("下载", "免费下载"))
    b = edit(lin, start.replace("相册", "我的相册") if control else start.replace("下载", "下载原图"))
    assert run(root, "svnlook", "cat", "repo", NAME) == start.strip()
    run(zhang, "svn", "commit", "-m", "Add free", author="zhang")
    assert read(lin) == b
    assert run(root, "svnlook", "youngest", "repo") == "2"
    assert run(root, "svnlook", "cat", "repo", NAME) == a.strip()
    record("control-stale" if control else "stale")
    err = run(lin, "svn", "commit", "-m", "Edit page", author="lin", fail=True)
    assert "out of date" in err.lower() or "out-of-date" in err.lower()
    assert run(root, "svnlook", "youngest", "repo") == "2"
    assert run(root, "svnlook", "cat", "repo", NAME) == a.strip()
    record("control-update" if control else "update")
    run(lin, "svn", "update")
    status = run(lin, "svn", "status", NAME)
    actual = read(lin)
    if control:
        assert status.startswith("M") and actual == b.replace("下载", "免费下载")
        return
    assert status.startswith("C") and a in actual and b in actual and "<<<<<<<" in actual
    sidecars = sorted(p.name for p in lin.iterdir() if p.name.startswith(NAME + "."))
    log.append("[lin conflict files]\n" + "\n".join(sidecars) + "\n")
    assert sidecars == ["index.html.mine", "index.html.r1", "index.html.r2"]
    record("resolve")
    merged = edit(lin, button("免费下载原图"))
    run(lin, "svn", "resolve", "--accept", "working", NAME)
    assert run(lin, "svn", "status", NAME).startswith("M")
    assert run(root, "svnlook", "youngest", "repo") == "2"
    run(lin, "svn", "commit", "-m", "Include original", author="lin")
    assert run(root, "svnlook", "youngest", "repo") == "3"
    assert read(zhang) == a
    run(zhang, "svn", "update")
    assert read(zhang) == merged
    record("history")
    for number, expected in enumerate([start, a, merged], 1):
        assert run(zhang, "svn", "cat", "-r", str(number), NAME) == expected.strip()
        run(root, "svnlook", "author", "-r", str(number), "repo")
    record("unreachable")
    # 只把本次实验新建的库改名，模拟原地址不可用，不改变系统网络。
    hidden = root / "unavailable"
    if origin.resolve().parent != root.resolve() or hidden.exists() or not root.resolve().is_relative_to(base):
        raise RuntimeError("Unexpected test location")
    origin.rename(hidden)
    try:
        edit(zhang, button("下载"))
        assert "+<button>" in run(zhang, "svn", "diff")
        run(zhang, "svn", "commit", "-m", "Offline change", author="zhang", fail=True)
    finally:
        hidden.rename(origin)
    assert run(root, "svnlook", "youngest", "repo") == "3"


def trial_extra():
    """实测单子目录签出与二进制文件加锁拦截（svn lock）。"""
    root = base / "extra"
    root.mkdir()
    origin = root / "repo"
    url = origin.as_uri()
    record("subdir-and-lock")
    run(root, "svnadmin", "create", "repo")
    seed = root / "seed"
    (seed / "art").mkdir(parents=True)
    (seed / "code").mkdir(parents=True)
    (seed / "art" / "hero.bin").write_bytes(b"\x89PNG\r\n\x1a\nV1")
    (seed / "code" / "app.js").write_text("console.log(1);\n", encoding="utf-8", newline="\n")
    run(root, "svn", "import", "seed", url, "-m", "Add art and code", author="team")
    # 仅签出 art 子目录，不拉取 code 目录
    run(root, "svn", "checkout", url + "/art", "art_zhang")
    run(root, "svn", "checkout", url + "/art", "art_lin")
    art_z, art_l = root / "art_zhang", root / "art_lin"
    only_files = sorted(p.name for p in art_z.iterdir() if p.name != ".svn")
    log.append("[art_zhang files]\n" + "\n".join(only_files) + "\n")
    assert only_files == ["hero.bin"]
    # 小张对不可合并的二进制资源加锁，小林尝试提交被拒
    locked_out = run(art_z, "svn", "lock", "hero.bin", "-m", "Editing hero art", author="zhang")
    assert "locked by user 'zhang'" in locked_out
    (art_l / "hero.bin").write_bytes(b"\x89PNG\r\n\x1a\nV2_LIN")
    lock_err = run(art_l, "svn", "commit", "-m", "Overwrite art", author="lin", fail=True)
    assert "lock" in lock_err.lower()


if __name__ == "__main__":
    with TemporaryDirectory(dir=LAB.parent / "_src" if BIN.exists() else LAB) as temp:
        base = Path(temp).resolve()
        record("version")
        for name in ("svn", "svnadmin", "svnlook"):
            run(base, name, "--version", "--quiet")
        trial()
        trial(control=True)
        trial_extra()
        transcript = "".join(log).lstrip()
        assert base.name not in transcript and str(LAB) not in transcript
        OUT.write_text(transcript, encoding="utf-8", newline="\n")
        print(OUT.name)
