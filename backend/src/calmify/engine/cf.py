"""Primitif Certainty Factor. Fungsi murni, tanpa I/O.

Fase 0: hanya kombinasi bukti positif (perilaku sistem lama). Bukti negatif = item I3.
"""

from __future__ import annotations

from collections.abc import Iterable


def combine_positive(cfs: Iterable[float]) -> float:
    """CF_gabung = CF_lama + CF_baru * (1 - CF_lama), iteratif. Hanya valid untuk nilai >= 0."""
    result = 0.0
    first = True
    for cf in cfs:
        if first:
            result, first = cf, False
        else:
            result = result + cf * (1 - result)
    return result
