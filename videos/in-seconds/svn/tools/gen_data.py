"""把一次实测的仓库快照、未提交的文字与 SVN 反馈分开抽取。"""
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
raw = (ROOT / "research/lab/out_01_button.txt").read_text(encoding="utf-8")
parts = re.split(r"^## ([\w-]+)\n", raw, flags=re.M)
sections = dict(zip(parts[1::2], parts[2::2]))


def match(key, pattern):
    found = re.search(pattern, sections[key], re.M)
    if not found:
        raise ValueError(f"{key}: {pattern}")
    return found[1]


def extract():
    version = match("version", r"\$ svn --version --quiet\n([0-9.]+)")
    revs = []
    for step in ("seed", "edit", "resolve"):
        n = int(match(step, r"Committed revision (\d+)\."))
        label = match("history", rf"svn cat -r {n} index\.html\n<button>(.+?)</button>")
        author = match("history", rf"svnlook author -r {n} repo\n(\w+)")
        revs.append({"n": n, "label": label, "author": author})
    mine = match("edit", r"\[lin/index.html\]\n<button>(.+?)</button>")
    added = match("edit", r"\[zhang/index.html\]\n<button>(.+?)</button>")
    markers = match("update", r"(?s:\[lin/index\.html\]\n(<<<<<<<.+?>>>>>>> .+?)\n)")
    sidecars = match("update", r"(?s:\[lin conflict files\]\n(.+?)\n\n)").splitlines()
    ctrl_init = match("control", r"(?s:\[initial/index\.html\]\n(<h1>.+?</button>)\n)").splitlines()
    ctrl_merged = match("control-update", r"(?s:\[lin/index\.html\]\n(<h1>.+?</button>)\n)").splitlines()
    ctrl_status = match("control-update", r"^(G +index\.html)$")
    offline_del = match("unreachable", r"^(-<button>.+?</button>)$")
    offline_add = match("unreachable", r"^(\+<button>.+?</button>)$")
    offline_err = match("unreachable", r"^(svn: E170013: Unable to connect to a repository)")
    subdir_file = match("subdir-and-lock", r"\[art_zhang files\]\n(.+)")
    lock_ok = match("subdir-and-lock", r"^('hero\.bin' locked by user 'zhang'\.)$")
    lock_err = match("subdir-and-lock", r"^(svn: E160039: User .+)$")
    assert [r["n"] for r in revs] == [1, 2, 3]
    assert [r["author"] for r in revs] == ["team", "zhang", "lin"]
    assert sidecars == ["index.html.mine", "index.html.r1", "index.html.r2"]
    assert added == revs[1]["label"] and mine not in [r["label"] for r in revs]
    assert re.findall(r"<button>(.+?)</button>", markers) == [mine, revs[0]["label"], added]
    assert "G    index.html" in sections["control-update"] and "(exit 1)" in sections["unreachable"]
    return dict(version=version, revs=revs, mine=mine, markers=markers.splitlines(),
                sidecars=sidecars,
                stale=match("stale", r"^(svn: E160028: .+)$"),
                conflict=match("update", r"^(C +index\.html)$"),
                resolved=match("resolve", r"^(M +index\.html)$"),
                updated=match("resolve", r"^(U +index\.html)$"),
                count=int(match("update", r"Text conflicts: (\d+)")),
                update=match("update", r"\$ (svn update)$"),
                file=match("seed", r"^\[initial/([^]]+)\]$"),
                control=dict(before=ctrl_init, merged=ctrl_merged, status=ctrl_status),
                offline=dict(del_line=offline_del, add_line=offline_add, err=offline_err),
                extra=dict(subdir="art/", subdir_file=subdir_file, lock_ok=lock_ok, lock_err=lock_err))


if __name__ == "__main__":
    data = json.dumps(extract(), ensure_ascii=False, indent=2)
    target = ROOT / "src/js/data.js"
    target.write_text("// 由 tools/gen_data.py 从 research/lab 生成，不要手改。\n"
                      f"const SVN = {data};\n"
                      "if (typeof module !== 'undefined') module.exports = SVN;\n",
                      encoding="utf-8", newline="\n")
