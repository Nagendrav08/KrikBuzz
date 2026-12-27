from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
)

from sqlalchemy.orm import Session

from starlette.concurrency import run_in_threadpool

from app.database.connection import get_db

from app.core.permissions import require_fan

from app.models.user import User
from app.models.match import Match

from app.schemas.chat import ChatRequest

from app.realtime.rate_limiter import (
    check_chat_rate_limit,
)

from app.realtime.websocket_manager import manager

from app.services.ai_service import (
    moderate_chat_message,
)

from app.services.chat_service import (
    ensure_match_exists,
    save_chat_message,
    get_chat_history,
)


router = APIRouter(prefix="/matches")


@router.post("/{match_id}/chat")
async def send_chat_message(
    match_id: str,
    data: ChatRequest,
    user: User = Depends(require_fan),
):

    user_id = user.id
    user_name = user.name

    await run_in_threadpool(
        ensure_match_exists,
        match_id,
    )

    await check_chat_rate_limit(
        user_id
    )

    moderation = await moderate_chat_message(
        data.text
    )

    if not moderation["approved"]:

        raise HTTPException(
            status_code=422,
            detail="Message rejected by AI moderation",
        )

    message = await run_in_threadpool(
        save_chat_message,
        match_id,
        user_id,
        user_name,
        data.text,
    )

    await manager.broadcast(
        match_id,
        message,
    )

    return message


@router.get("/{match_id}/chat")
def chat_history(
    match_id: str,
    limit: int = Query(
        default=50,
        ge=1,
        le=100,
    ),
    db: Session = Depends(get_db),
):

    if db.get(Match, match_id) is None:

        raise HTTPException(
            status_code=404,
            detail="Match not found",
        )

    return {
        "messages": get_chat_history(
            db,
            match_id,
            limit,
        )
    }
