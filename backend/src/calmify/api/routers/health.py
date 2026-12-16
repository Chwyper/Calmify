from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends

from calmify.api.deps import get_kb
from calmify.api.schemas import HealthOut
from calmify.kb import KnowledgeBase

router = APIRouter(prefix="/api", tags=["health"])


@router.get("/health", response_model=HealthOut)
def health(kb: Annotated[KnowledgeBase, Depends(get_kb)]) -> HealthOut:
    return HealthOut(
        status="ok",
        diagnosa=len(kb.diagnoses),
        gejala=len(kb.gejala_names),
        kata_kunci=sum(len(v) for k in kb.keywords.values() for v in k.gejala.values()),
    )
