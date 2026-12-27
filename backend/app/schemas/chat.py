from pydantic import (
    BaseModel,
    Field,
    field_validator,
)


class ChatRequest(BaseModel):

    text: str = Field(
        min_length=1,
        max_length=500,
    )

    @field_validator("text")
    @classmethod
    def validate_text(cls, value: str):

        value = value.strip()

        if not value:
            raise ValueError(
                "Message cannot be empty"
            )

        return value
