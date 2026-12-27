from typing import Literal

from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):

    innings: int = Field(ge=1)

    over: int = Field(ge=1)

    bucket: Literal["0-5", "6-10", "11+"]
