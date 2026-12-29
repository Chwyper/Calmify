"""Application factory.

Router ditemukan otomatis: menambah endpoint = menambah SATU berkas di `api/routers/` yang mengekspos
`router`. Tidak ada daftar bersama yang harus diedit, jadi perubahan antar anggota tim jarang bertabrakan.
"""

from __future__ import annotations

import importlib
import pkgutil
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI

from calmify import __version__, config
from calmify.api import routers
from calmify.api.deps import RateLimiter
from calmify.kb import load_kb
from calmify.nlp import GroqNormalizer, LexiconExtractor, NoopNormalizer


def create_app(data_dir: Path | None = None) -> FastAPI:
    directory = data_dir or config.data_dir()

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        app.state.kb = load_kb(directory)  # gagal cepat bila KB tidak valid
        app.state.extractor = LexiconExtractor(kb=app.state.kb)
        llm = config.llm_config()
        app.state.normalizer = (
            GroqNormalizer(llm.api_key, llm.model, timeout=llm.timeout)
            if llm is not None
            else NoopNormalizer()
        )
        app.state.llm_limiter = RateLimiter(limit=20, window=60.0)
        yield

    app = FastAPI(title="Calmify API", version=__version__, lifespan=lifespan)
    for info in pkgutil.iter_modules(routers.__path__):
        module = importlib.import_module(f"{routers.__name__}.{info.name}")
        app.include_router(module.router)  # berkas tanpa `router` = error yang jelas saat startup
    return app


app = create_app()
