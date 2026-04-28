from datetime import datetime
from sqlmodel import SQLModel, Field
from typing import Optional


class Project(SQLModel, table=True):
    """Project table schema. Stores project metadata with timestamps."""

    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(min_length=1, max_length=255, index=True)
    description: str = Field(min_length=1, max_length=1000)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
