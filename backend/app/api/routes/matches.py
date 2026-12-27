from starlette.concurrency import run_in_threadpool
from app.realtime.websocket_manager import manager
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
)
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.match import Match
from app.models.user import User
from app.core.permissions import require_admin
from app.services import match_service


router = APIRouter(prefix="/matches")


@router.get("")
def list_matches(
    db: Session = Depends(get_db),
):
    return match_service.get_matches(db)


@router.get("/{match_id}/balls")
def list_balls(
    match_id: str,
    since: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    if db.get(Match, match_id) is None:
        raise HTTPException(
            status_code=404,
            detail="Match not found",
        )

    return {
        "balls": match_service.get_balls(
            db,
            match_id,
            since,
        )
    }



@router.post("/{match_id}/simulate")
async def simulate(
    match_id: str,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    result = await run_in_threadpool(
        match_service.simulate_ball,
        db,
        match_id,
    )

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Match not found",
        )

    await manager.broadcast(
        match_id,
        result,
    )

    return result
