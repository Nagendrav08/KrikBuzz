from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.match import Match

from app.services.prediction_service import (
    get_leaderboard,
)


router = APIRouter(prefix="/matches")


@router.get("/{match_id}/leaderboard")
def leaderboard(
    match_id: str,
    db: Session = Depends(get_db),
):

    if db.get(Match, match_id) is None:
        raise HTTPException(
            status_code=404,
            detail="Match not found",
        )

    return {
        "leaderboard": get_leaderboard(
            db,
            match_id,
        )
    }
