
from fastapi import APIRouter, Depends

from starlette.concurrency import run_in_threadpool

from app.core.permissions import require_fan

from app.models.user import User

from app.schemas.ask import (
    AskRequest,
    AskResponse,
)

from app.services.ai_service import (
    classify_match_question,
)

from app.services.local_intent_service import (
    classify_local_question,
)

from app.services.ask_service import (
    answer_match_question,
)


router = APIRouter(prefix="/matches")


@router.post(
    "/{match_id}/ask",
    response_model=AskResponse,
)
async def ask_match(
    match_id: str,
    data: AskRequest,
    user: User = Depends(require_fan),
):

    intents = classify_local_question(
        data.question
    )

    if intents is None:

        intents = await classify_match_question(
            data.question
        )

    answer = await run_in_threadpool(
        answer_match_question,
        match_id,
        intents,
    )

    return {
        "answer": answer
    }
