from pydantic import BaseModel
from typing import Optional


class IngestEvent(BaseModel):
    user_id: Optional[int]
    song_id: int
    duration: Optional[int] = None
    completed: Optional[bool] = False
    device: Optional[str] = None


class RecommendationResponse(BaseModel):
    user_id: int
    recommendations: list
