from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from cerna import config
from cerna.api.app import create_app
from cerna.kb import KnowledgeBase, load_kb


@pytest.fixture(scope="session")
def kb() -> KnowledgeBase:
    """KB asli dari data/ (bukan fixture palsu): tes ini juga menjaga data tetap valid."""
    return load_kb(config.data_dir())


@pytest.fixture(scope="session")
def client():
    with TestClient(create_app()) as c:
        yield c
