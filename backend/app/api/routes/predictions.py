from fastapi import APIRouter, Depends

from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.permissions import require_fan
from app.models.user import User

from app.schemas.prediction import PredictionRequest

from app.services.prediction_service import (
    submit_prediction,
)


router = APIRouter(prefix="/matches")


@router.post("/{match_id}/predictions")
def create_prediction(
    match_id: str,
    data: PredictionRequest,
    db: Session = Depends(get_db),
    user: User = Depends(require_fan),
):

    return submit_prediction(
        db,
        match_id,
        user,
        data,
    )
