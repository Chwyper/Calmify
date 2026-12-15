"""Menjaga batas modul agar anggota tim bisa bekerja paralel (lihat .agents/docs/architecture.md, Bagian 4).

Menambah paket baru di src/cerna WAJIB menambah barisnya di ALLOWED sekaligus di architecture.md.
"""

import ast
from pathlib import Path

import pytest

SRC = Path(__file__).resolve().parents[2] / "src" / "cerna"

# modul -> modul cerna lain yang boleh diimpor
ALLOWED: dict[str, set[str]] = {
    "kb": set(),
    "engine": {"kb"},
    "nlp": {"kb"},
    "safety": set(),
    "dialog": {"engine", "nlp", "safety", "kb"},
    "api": {"engine", "nlp", "safety", "dialog", "kb", "config"},
    "config": set(),
}
HTTP_FRAMEWORKS = {"fastapi", "starlette", "uvicorn"}  # hanya boleh di `api`


def _imports(path: Path):
    tree = ast.parse(path.read_text(encoding="utf-8"))
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                yield alias.name
        elif isinstance(node, ast.ImportFrom) and node.level == 0 and node.module:
            if node.module == "cerna":
                for alias in node.names:
                    yield f"cerna.{alias.name}"
            else:
                yield node.module


def _files(module: str):
    target = SRC / module
    return [target] if target.is_file() else sorted(target.rglob("*.py"))


def test_every_package_is_declared():
    found = {
        p.stem if p.is_file() else p.name
        for p in SRC.iterdir()
        if p.name != "__init__.py" and not p.name.startswith("__")
    }
    assert found <= set(ALLOWED), (
        f"modul belum didaftarkan di ALLOWED: {sorted(found - set(ALLOWED))}"
    )


@pytest.mark.parametrize("module", sorted(ALLOWED))
def test_module_respects_boundaries(module):
    files = _files(module if (SRC / module).is_dir() else f"{module}.py")
    for path in files:
        for name in _imports(path):
            top = name.split(".")[0]
            if top == "cerna":
                target = name.split(".")[1]
                if target in {module, "__version__"}:
                    continue
                assert target in ALLOWED[module], (
                    f"{path.relative_to(SRC)}: '{module}' tidak boleh mengimpor 'cerna.{target}'"
                )
            elif top in HTTP_FRAMEWORKS:
                assert module == "api", (
                    f"{path.relative_to(SRC)}: '{top}' hanya boleh dipakai di modul api"
                )
