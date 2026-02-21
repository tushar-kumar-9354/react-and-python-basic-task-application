from pydantic import BaseModel, Field, ConfigDict, field_validator
from datetime import datetime
from typing import Optional, List

class TaskBase(BaseModel):
    """Base task schema with common attributes."""
    title: str = Field(
        ..., 
        min_length=1, 
        max_length=200,
        description="Task title"
    )
    description: Optional[str] = Field(
        None,
        max_length=1000,
        description="Task description"
    )
    completed: bool = Field(
        False,
        description="Task completion status"
    )
    
    @field_validator('title')
    def validate_title(cls, v):
        """Validate that title is not empty."""
        if not v or not v.strip():
            raise ValueError('Title cannot be empty')
        return v.strip()

class TaskCreate(TaskBase):
    """Schema for creating a new task."""
    pass

class TaskUpdate(BaseModel):
    """Schema for updating an existing task."""
    title: Optional[str] = Field(
        None,
        min_length=1,
        max_length=200
    )
    description: Optional[str] = Field(
        None,
        max_length=1000
    )
    completed: Optional[bool] = None
    
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "title": "Updated task title",
                "description": "Updated description",
                "completed": True
            }
        }
    )

class TaskResponse(TaskBase):
    """Schema for task response."""
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)

class TaskListResponse(BaseModel):
    """Schema for paginated task list response."""
    items: List[TaskResponse]
    total: int
    page: int
    size: int
    pages: int

class ErrorResponse(BaseModel):
    """Schema for error responses."""
    detail: str
    code: str = "INTERNAL_ERROR"
    timestamp: datetime = Field(default_factory=datetime.now)

class SuccessResponse(BaseModel):
    """Schema for success responses."""
    message: str
    data: Optional[dict] = None