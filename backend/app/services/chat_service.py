from fastapi import HTTPException

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.connection import SessionLocal

from app.models.chat import ChatMessage
from app.models.match import Match
from app.models.user import User


def ensure_match_exists(match_id: str):

    with SessionLocal() as db:

        if db.get(Match, match_id) is None:

            raise HTTPException(
                status_code=404,
                detail="Match not found",
            )


def serialize_message(
    message: ChatMessage,
    user_name: str,
):

    return {
        "type": "chat",
        "id": message.id,
        "match_id": message.match_id,
        "user_id": message.user_id,
        "name": user_name,
        "text": message.text,
        "moderation_status": message.moderation_status,
        "created_at": message.created_at.isoformat(),
    }


def save_chat_message(
    match_id: str,
    user_id: str,
    user_name: str,
    text: str,
):

    with SessionLocal() as db:

        message = ChatMessage(
            match_id=match_id,
            user_id=user_id,
            text=text,
            moderation_status="approved",
        )

        db.add(message)

        db.commit()

        db.refresh(message)

        return serialize_message(
            message,
            user_name,
        )


def get_chat_history(
    db: Session,
    match_id: str,
    limit: int = 50,
):

    statement = (
        select(
            ChatMessage,
            User.name,
        )
        .join(
            User,
            User.id == ChatMessage.user_id,
        )
        .where(
            ChatMessage.match_id == match_id,
            ChatMessage.moderation_status == "approved",
        )
        .order_by(
            ChatMessage.id.desc()
        )
        .limit(limit)
    )

    rows = db.execute(statement).all()

    return [
        serialize_message(message, name)
        for message, name in reversed(rows)
    ]
