import asyncio
import logging
logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)s: %(name)s: %(message)s",
)

from contextlib import (
    asynccontextmanager,
    suppress,
)
from app.realtime.websocket_routes import router as ws_router

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import health, auth, matches
from app.core.config import settings
from app.database.connection import SessionLocal
from app.services.match_service import seed_demo_match
from app.simulator.match_simulator import run_simulator
from app.api.routes import predictions, leaderboard
from app.api.routes import chat
from app.workers.commentary_worker import (
    run_commentary_worker,
)
from app.api.routes import ask


def initialize_match():
    with SessionLocal() as db:
        seed_demo_match(db)




@asynccontextmanager
async def lifespan(app: FastAPI):

    await asyncio.to_thread(initialize_match)

    tasks = []

    try:
        if settings.SIMULATOR_ENABLED:
            tasks.append(
                asyncio.create_task(run_simulator())
            )
            print("Ball simulator started")

        if settings.COMMENTARY_ENABLED:
            tasks.append(
                asyncio.create_task(
                    run_commentary_worker()
                )
            )
            print("AI commentary worker started")

        yield

    finally:
        for task in tasks:
            task.cancel()

        if tasks:
            await asyncio.gather(
                *tasks,
                return_exceptions=True,
            )

        print("Background workers stopped")


    await asyncio.to_thread(
        initialize_match
    )

    tasks = []

    if settings.SIMULATOR_ENABLED:

        tasks.append(
            asyncio.create_task(
                run_simulator()
            )
        )

    if settings.COMMENTARY_ENABLED:

        tasks.append(
            asyncio.create_task(
                run_commentary_worker()
            )
        )

    try:

        yield

    finally:

        for task in tasks:
            task.cancel()

        await asyncio.gather(
            *tasks,
            return_exceptions=True,
        )

    await asyncio.to_thread(initialize_match)

    simulator_task = None

    if settings.SIMULATOR_ENABLED:
        simulator_task = asyncio.create_task(
            run_simulator()
        )

    try:
        yield

    finally:
        if simulator_task is not None:
            simulator_task.cancel()

            with suppress(asyncio.CancelledError):
                await simulator_task


app = FastAPI(
    title=settings.APP_NAME,
    description="Real-time AI-powered cricket match centre",
    version="1.0.0",
    debug=settings.DEBUG,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(
    health.router,
    prefix="/api",
    tags=["Health"],
)

app.include_router(
    auth.router,
    prefix="/api",
    tags=["Authentication"],
)

app.include_router(
    matches.router,
    prefix="/api",
    tags=["Matches"],
)


app.include_router(ws_router)

app.include_router(
    predictions.router,
    prefix="/api",
    tags=["Predictions"],
)

app.include_router(
    leaderboard.router,
    prefix="/api",
    tags=["Leaderboard"],
)

app.include_router(
    chat.router,
    prefix="/api",
    tags=["Chat"],
)


app.include_router(
    ask.router,
    prefix="/api",
    tags=["Ask the Match"],
)