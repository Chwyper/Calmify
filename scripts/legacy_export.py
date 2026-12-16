"""Satu kali jalan: ekspor data aplikasi Flask lama (seed_data.py + cerna.db) ke berkas JSON v2.

Pemakaian:
    python scripts/legacy_export.py <path-repo-lama> [<path-repo-baru>]

Hasil:
    data/kb/categories.json
    data/kb/diagnoses/P01.json ... P12.json        (skema KB v2)
    data/nlp/keywords/P01.json ... P12.json        (kata kunci per diagnosa)

Catatan penting:
- Semua nilai klinis (cf_pakar, urgensi, rekomendasi, kontak) disalin APA ADANYA dari seed_data.py
  dan ditandai status_verifikasi = "belum_tervalidasi". Skrip ini tidak mengisi atau menebak
  nilai klinis baru (tipe mayor/minor, durasi, dst. dibiarkan kosong/belum_ditentukan).
- Kontak diambil dari seed_data.py, BUKAN dari cerna.db (di DB lama kontak P12 salah, temuan S1).
- Kata kunci diambil dari cerna.db; kolom `asal` menandai sumbernya agar pembersihan noise (N4) mudah.
"""
from __future__ import annotations

import json
import re
import sqlite3
import sys
from pathlib import Path

LEGACY = Path(sys.argv[1]).resolve()
ROOT = Path(sys.argv[2]).resolve() if len(sys.argv) > 2 else Path(__file__).resolve().parent.parent
sys.path.insert(0, str(LEGACY))

import seed_data  # noqa: E402  (modul lama, hanya berisi data)

OUT_KB = ROOT / "data" / "kb"
OUT_KW = ROOT / "data" / "nlp" / "keywords"
(OUT_KB / "diagnoses").mkdir(parents=True, exist_ok=True)
OUT_KW.mkdir(parents=True, exist_ok=True)


def dump(path: Path, obj) -> None:
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


# ---------- kategori ----------
categories = []
for cid, c in seed_data.KATEGORI.items():
    categories.append({"id": cid, **c})
dump(OUT_KB / "categories.json", categories)

# ---------- diagnosa ----------
SRC = "legacy:seed_data.py"
gejala_to_diag: dict[str, str] = {}
for kode, d in seed_data.KNOWLEDGE_BASE.items():
    rek = d["rekomendasi"]
    doc = {
        "kode": kode,
        "nama": d["nama_penyakit"],
        "kategori": d["kategori"],
        "kerangka_acuan": "SDKI",
        "deskripsi": d["deskripsi"],
        "urgensi": rek["urgensi"],
        "kritis": rek["urgensi"] == "critical",
        "min_mayor": None,
        "durasi_min": None,
        "rekomendasi": {
            "ringkas": rek["ringkas"],
            "detail": rek["detail"],
            "hubungi": rek["hubungi"],
        },
        "gejala": [],
        "sumber": SRC,
        "status_verifikasi": "belum_tervalidasi",
    }
    for gk, g in d["gejala"].items():
        gejala_to_diag[gk] = kode
        doc["gejala"].append(
            {
                "kode": gk,
                "nama": g["nama"],
                "cf_pakar": g["cf_pakar"],
                "tipe": "belum_ditentukan",
                "sumber": SRC,
                "status_verifikasi": "belum_tervalidasi",
            }
        )
    dump(OUT_KB / "diagnoses" / f"{kode}.json", doc)

# ---------- kata kunci ----------
def load_pairs(fname: str) -> set[tuple[str, str]]:
    data = json.loads((LEGACY / fname).read_text(encoding="utf-8"))
    return {(x["gejala_kode"], x["kata"].strip().lower()) for x in data}


inject1 = load_pairs("keyword_for_inject1.json")
inject2 = load_pairs("keyword_for_inject2.json")
src_slang = (LEGACY / "inject_keywords_slang.py").read_text(encoding="utf-8")
m = re.search(r"TAMBAHAN_KEYWORDS = (\{.*?\n\})\n", src_slang, flags=re.S)
slang = {(g, w.lower()) for g, lst in eval(m.group(1)).items() for (w, _b) in lst}  # noqa: S307 (data lokal tepercaya)


def asal(g: str, k: str) -> str:
    key = (g, k.lower())
    if key in inject1:
        return "inject1"
    if key in inject2:
        return "inject2"
    if key in slang:
        return "slang"
    return "tidak_terlacak"


con = sqlite3.connect(LEGACY / "cerna.db")
by_diag: dict[str, dict[str, list[dict]]] = {k: {} for k in seed_data.KNOWLEDGE_BASE}
total = 0
for g, kata, bobot in con.execute("select gejala_kode, kata, bobot from kata_kunci order by gejala_kode, kata"):
    diag = gejala_to_diag.get(g)
    if diag is None:
        continue
    by_diag[diag].setdefault(g, []).append({"kata": kata, "bobot": bobot, "asal": asal(g, kata)})
    total += 1
for diag, gej in by_diag.items():
    dump(OUT_KW / f"{diag}.json", {"diagnosa": diag, "gejala": dict(sorted(gej.items()))})

print(f"kategori={len(categories)} diagnosa={len(seed_data.KNOWLEDGE_BASE)} gejala={len(gejala_to_diag)} kata_kunci={total}")
