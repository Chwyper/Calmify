#!/usr/bin/env python3
"""Kelola skill agent. Sumber tunggal: `.agents/skills/<nama>/SKILL.md` (dibaca opencode, Zed, Antigravity).

Claude Code hanya membaca `.claude/skills/`, jadi skrip ini membuatnya dari sumber tunggal tadi:
symlink bila bisa, salinan bila tidak (mis. Windows tanpa Developer Mode). `.claude/skills/` di-gitignore.

    python scripts/sync_agent_skills.py              # buat/perbarui .claude/skills
    python scripts/sync_agent_skills.py --copy       # paksa salinan (tanpa symlink)
    python scripts/sync_agent_skills.py --check      # exit 1 bila .claude/skills tidak sinkron
    python scripts/sync_agent_skills.py --validate   # validasi format semua SKILL.md (dipakai CI)
    python scripts/sync_agent_skills.py --clean      # hapus hasil generate

Hanya stdlib. Aman dijalankan berulang.
"""
from __future__ import annotations

import argparse
import filecmp
import os
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / ".agents" / "skills"
DEST = ROOT / ".claude" / "skills"
MARKER = ".generated-from-agents"
NAME_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
MAX_BODY_LINES = 500  # batas yang disarankan Zed dan standar Agent Skills
MAX_DESC_BYTES = 1024


def skill_dirs() -> list[Path]:
    return sorted(p for p in SRC.iterdir() if p.is_dir()) if SRC.is_dir() else []


def frontmatter(text: str) -> tuple[dict[str, str], str]:
    m = re.match(r"^---\r?\n(.*?)\r?\n---\r?\n?(.*)$", text, flags=re.S)
    if not m:
        return {}, text
    meta: dict[str, str] = {}
    for line in m.group(1).splitlines():
        if ":" in line and not line.startswith((" ", "\t")):
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip().strip("'\"")
    return meta, m.group(2)


def validate() -> list[str]:
    errors: list[str] = []
    if not skill_dirs():
        errors.append(f"tidak ada skill di {SRC.relative_to(ROOT)}")
    for d in skill_dirs():
        f = d / "SKILL.md"
        if not f.is_file():
            errors.append(f"{d.name}: SKILL.md tidak ada (harus huruf besar semua)")
            continue
        meta, body = frontmatter(f.read_text(encoding="utf-8"))
        if meta.get("name") != d.name:
            errors.append(f"{d.name}: frontmatter name '{meta.get('name')}' harus sama dengan nama folder")
        if not NAME_RE.match(d.name) or not 1 <= len(d.name) <= 64:
            errors.append(f"{d.name}: nama harus huruf kecil/angka/tanda hubung, 1-64 karakter")
        desc = meta.get("description", "")
        if not desc:
            errors.append(f"{d.name}: description wajib ada")
        elif len(desc.encode("utf-8")) > MAX_DESC_BYTES:
            errors.append(f"{d.name}: description melebihi {MAX_DESC_BYTES} byte")
        if len(body.splitlines()) > MAX_BODY_LINES:
            errors.append(f"{d.name}: isi SKILL.md melebihi {MAX_BODY_LINES} baris; pindahkan detail ke references/")
        for nested in d.rglob("SKILL.md"):
            if nested != f:
                errors.append(f"{d.name}: SKILL.md bersarang ({nested.relative_to(d)}) tidak ditemukan oleh Zed/Antigravity")
    return errors


def _same_tree(a: Path, b: Path) -> bool:
    cmp = filecmp.dircmp(a, b, ignore=[MARKER])
    if cmp.left_only or cmp.right_only or cmp.funny_files:
        return False
    _, mismatch, errs = filecmp.cmpfiles(a, b, cmp.common_files, shallow=False)
    return not mismatch and not errs and all(_same_tree(a / s, b / s) for s in cmp.common_dirs)


def _is_generated(p: Path) -> bool:
    if p.is_symlink():
        return SRC.resolve() in Path(os.path.realpath(p)).parents
    return p.is_dir() and (p / MARKER).exists()


def _remove(p: Path) -> None:
    if p.is_symlink() or p.is_file():
        p.unlink()
    else:
        shutil.rmtree(p)


def sync(force_copy: bool) -> int:
    DEST.mkdir(parents=True, exist_ok=True)
    wanted = {d.name for d in skill_dirs()}
    for stale in sorted(p for p in DEST.iterdir() if p.name not in wanted and _is_generated(p)):
        _remove(stale)
        print(f"hapus   {stale.relative_to(ROOT)}")
    for d in skill_dirs():
        target = DEST / d.name
        if target.exists() or target.is_symlink():
            if not _is_generated(target):
                print(f"LEWATI  {target.relative_to(ROOT)} (bukan hasil generate; skill pribadi Anda tidak disentuh)")
                continue
            _remove(target)
        mode = "copy"
        if not force_copy:
            try:
                os.symlink(os.path.relpath(d, DEST), target, target_is_directory=True)
                mode = "symlink"
            except (OSError, NotImplementedError):
                pass
        if mode == "copy":
            shutil.copytree(d, target)
            (target / MARKER).write_text("Dibuat oleh scripts/sync_agent_skills.py. Jangan diedit; edit di .agents/skills/.\n")
        print(f"{mode:<7} {target.relative_to(ROOT)}")
    return 0


def check() -> int:
    problems = []
    for d in skill_dirs():
        t = DEST / d.name
        if not (t.exists() or t.is_symlink()):
            problems.append(f"{d.name}: belum ada di .claude/skills (jalankan skrip tanpa argumen)")
        elif not t.is_symlink() and not _same_tree(d, t):
            problems.append(f"{d.name}: salinan di .claude/skills sudah usang (jalankan ulang skrip)")
    for p in problems:
        print(p)
    print("sinkron" if not problems else f"{len(problems)} masalah")
    return 1 if problems else 0


def clean() -> int:
    if DEST.is_dir():
        for p in sorted(DEST.iterdir()):
            if _is_generated(p):
                _remove(p)
                print(f"hapus   {p.relative_to(ROOT)}")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    g = ap.add_mutually_exclusive_group()
    g.add_argument("--copy", action="store_true", help="paksa salinan, bukan symlink")
    g.add_argument("--check", action="store_true", help="cek sinkron (exit 1 bila tidak)")
    g.add_argument("--validate", action="store_true", help="validasi format SKILL.md")
    g.add_argument("--clean", action="store_true", help="hapus hasil generate")
    a = ap.parse_args()
    if a.validate:
        errs = validate()
        for e in errs:
            print("ERROR", e)
        print(f"{len(skill_dirs())} skill, {'valid' if not errs else f'{len(errs)} error'}")
        return 1 if errs else 0
    if a.check:
        return check()
    if a.clean:
        return clean()
    errs = validate()
    if errs:
        print("\n".join(f"ERROR {e}" for e in errs))
        return 1
    return sync(a.copy)


if __name__ == "__main__":
    sys.exit(main())
