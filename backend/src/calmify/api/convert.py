"""Konversi hasil engine ke kontrak API. Dipakai bersama oleh asesmen dan chat."""

from __future__ import annotations

from calmify.api.schemas import (
    GejalaKontribusiOut,
    HasilOut,
    KontakOut,
    KrisisOut,
    RekomendasiOut,
)
from calmify.engine import HasilDiagnosa
from calmify.kb import KnowledgeBase


def hasil_out(kb: KnowledgeBase, h: HasilDiagnosa) -> HasilOut:
    d = kb.diagnoses[h.kode]
    return HasilOut(
        kode=h.kode,
        nama=h.nama,
        keyakinan=h.keyakinan,
        gejala_cocok=h.gejala_cocok,
        total_gejala=h.total_gejala,
        status=h.status,
        trace=[GejalaKontribusiOut(**vars(t)) for t in h.trace],
        urgensi=d.urgensi,
        rekomendasi=RekomendasiOut(**d.rekomendasi.model_dump()),
        status_verifikasi=d.status_verifikasi,
    )


def krisis_out(kb: KnowledgeBase) -> KrisisOut:
    """Kontak P12 dari KB (bukan dari ingatan), selalu disertakan bersama penanda krisis."""
    p12 = kb.diagnoses["P12"]
    return KrisisOut(
        diagnosa="P12", kontak=[KontakOut(**k.model_dump()) for k in p12.rekomendasi.hubungi]
    )
