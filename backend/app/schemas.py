from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict, field_validator


class ProjectCreate(BaseModel):
    """Request body for POST /projects."""

    name: str = Field(min_length=1, max_length=255, description="Project name")
    description: str = Field(min_length=1, max_length=1000, description="Project description")


class ProjectResponse(BaseModel):
    """Response body for project endpoints."""

    id: int
    name: str
    description: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ProjectUpdate(BaseModel):
    """Request body for PATCH /projects/{id}.

    At least one field must be provided.
    """
    name: Optional[str] = Field(
        None,
        description="Project name"
    )
    description: Optional[str] = Field(
        None,
        description="Project description"
    )

    @field_validator('name')
    @classmethod
    def validate_name(cls, v):
        if v is not None:
            if len(v) < 1 or len(v) > 255:
                raise ValueError("Field 'name' must be between 1 and 255 characters")
        return v

    @field_validator('description')
    @classmethod
    def validate_description(cls, v):
        if v is not None:
            if len(v) < 1 or len(v) > 1000:
                raise ValueError("Field 'description' must be between 1 and 1000 characters")
        return v
