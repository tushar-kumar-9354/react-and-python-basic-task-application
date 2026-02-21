from fastapi import FastAPI, HTTPException, Depends, status, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from typing import Optional, List
import logging
import time
from contextlib import asynccontextmanager
from datetime import datetime
import pytz

from database import engine, get_db
from models import Base, Task, get_ist_now
from schemas import (
    TaskCreate, TaskUpdate, TaskResponse, 
    ErrorResponse, SuccessResponse
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create database tables
Base.metadata.create_all(bind=engine)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan events for startup and shutdown."""
    logger.info("Starting up...")
    yield
    logger.info("Shutting down...")

# Initialize FastAPI app
app = FastAPI(
    title="Task Manager API",
    description="A professional task management API with CRUD operations",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Middleware for request logging
@app.middleware("http")
async def log_requests(request, call_next):
    """Log all incoming requests and their processing time."""
    start_time = time.time()
    
    response = await call_next(request)
    
    process_time = time.time() - start_time
    logger.info(
        f"{request.method} {request.url.path} - "
        f"{response.status_code} - {process_time:.3f}s"
    )
    
    response.headers["X-Process-Time"] = str(process_time)
    return response

# Exception handlers
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    """Handle HTTP exceptions."""
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "detail": exc.detail,
            "code": f"HTTP_{exc.status_code}",
            "timestamp": datetime.now(pytz.timezone('Asia/Kolkata')).isoformat()
        }
    )

@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    """Handle unhandled exceptions."""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "An unexpected error occurred",
            "code": "INTERNAL_SERVER_ERROR",
            "timestamp": datetime.now(pytz.timezone('Asia/Kolkata')).isoformat()
        }
    )

# Health check endpoint
@app.get(
    "/",
    tags=["Health"],
    summary="Health check",
    description="Check if the API is running"
)
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "version": app.version,
        "timestamp": datetime.now(pytz.timezone('Asia/Kolkata')).isoformat()
    }

# Task endpoints
@app.get(
    "/tasks",
    response_model=List[TaskResponse],
    tags=["Tasks"],
    summary="Get all tasks",
    description="Retrieve all tasks with optional filtering"
)
async def get_tasks(
    db: Session = Depends(get_db),
    completed: Optional[bool] = Query(None, description="Filter by completion status"),
    search: Optional[str] = Query(None, description="Search in task titles")
):
    """
    Get all tasks with optional filtering.
    
    - **completed**: Filter by completion status (true/false)
    - **search**: Search in task titles (case-insensitive)
    """
    try:
        query = db.query(Task)
        
        if completed is not None:
            query = query.filter(Task.completed == completed)
        
        if search:
            query = query.filter(Task.title.ilike(f"%{search}%"))
        
        tasks = query.order_by(Task.created_at.desc()).all()
        logger.info(f"Retrieved {len(tasks)} tasks")
        return tasks
        
    except SQLAlchemyError as e:
        logger.error(f"Database error while fetching tasks: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database error occurred"
        )

@app.get(
    "/tasks/{task_id}",
    response_model=TaskResponse,
    tags=["Tasks"],
    summary="Get task by ID",
    description="Retrieve a specific task by its ID"
)
async def get_task(task_id: int, db: Session = Depends(get_db)):
    """
    Get a specific task by ID.
    
    - **task_id**: The ID of the task to retrieve
    """
    try:
        # Log the request
        logger.info(f"Attempting to fetch task with id: {task_id}")
        
        # Query the database
        task = db.query(Task).filter(Task.id == task_id).first()
        
        # Check if task exists
        if not task:
            logger.warning(f"Task with id {task_id} not found in database")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Task with id {task_id} not found"
            )
        
        # Log success
        logger.info(f"Successfully retrieved task {task_id}: {task.title}")
        return task
        
    except HTTPException:
        # Re-raise HTTP exceptions (like 404)
        raise
    except SQLAlchemyError as e:
        # Handle database errors
        logger.error(f"Database error while fetching task {task_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database error occurred while fetching the task"
        )
    except Exception as e:
        # Handle any other unexpected errors
        logger.error(f"Unexpected error while fetching task {task_id}: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred while retrieving the task"
        )

@app.post(
    "/tasks",
    response_model=TaskResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["Tasks"],
    summary="Create task",
    description="Create a new task"
)
async def create_task(task: TaskCreate, db: Session = Depends(get_db)):
    """
    Create a new task.
    
    - **title**: Task title (required)
    - **description**: Task description (optional)
    - **completed**: Initial completion status (default: false)
    """
    try:
        # Create new task with IST timestamp
        new_task = Task(
            title=task.title,
            description=task.description,
            completed=task.completed,
            created_at=get_ist_now(),
            updated_at=get_ist_now()
        )
        
        db.add(new_task)
        db.commit()
        db.refresh(new_task)
        
        logger.info(f"Task created: {new_task.id} at {new_task.created_at}")
        return new_task
        
    except SQLAlchemyError as e:
        db.rollback()
        logger.error(f"Database error while creating task: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database error occurred while creating the task"
        )
    except Exception as e:
        db.rollback()
        logger.error(f"Unexpected error while creating task: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create task due to an unexpected error"
        )

@app.put(
    "/tasks/{task_id}",
    response_model=TaskResponse,
    tags=["Tasks"],
    summary="Update task",
    description="Update an existing task"
)
async def update_task(
    task_id: int,
    task_update: TaskUpdate,
    db: Session = Depends(get_db)
):
    """
    Update an existing task.
    
    - **task_id**: The ID of the task to update
    - **title**: New task title (optional)
    - **description**: New task description (optional)
    - **completed**: New completion status (optional)
    """
    try:
        # Find the task
        db_task = db.query(Task).filter(Task.id == task_id).first()
        
        if not db_task:
            logger.warning(f"Task with id {task_id} not found for update")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Task with id {task_id} not found"
            )
        
        # Track if completion status changed
        was_completed = db_task.completed
        
        # Update fields if provided
        update_data = task_update.model_dump(exclude_unset=True)
        
        # Special handling for completion
        if 'completed' in update_data and update_data['completed'] and not was_completed:
            db_task.completed_at = get_ist_now()
        
        for field, value in update_data.items():
            setattr(db_task, field, value)
        
        # Update the updated_at timestamp
        db_task.updated_at = get_ist_now()
        
        db.commit()
        db.refresh(db_task)
        
        logger.info(f"Task updated: {task_id}")
        return db_task
        
    except HTTPException:
        raise
    except SQLAlchemyError as e:
        db.rollback()
        logger.error(f"Database error while updating task {task_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database error occurred while updating the task"
        )
    except Exception as e:
        db.rollback()
        logger.error(f"Unexpected error while updating task {task_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update task due to an unexpected error"
        )

@app.delete(
    "/tasks/{task_id}",
    response_model=SuccessResponse,
    tags=["Tasks"],
    summary="Delete task",
    description="Delete a task by ID"
)
async def delete_task(task_id: int, db: Session = Depends(get_db)):
    """
    Delete a task by ID.
    
    - **task_id**: The ID of the task to delete
    """
    try:
        # Find the task
        db_task = db.query(Task).filter(Task.id == task_id).first()
        
        if not db_task:
            logger.warning(f"Task with id {task_id} not found for deletion")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Task with id {task_id} not found"
            )
        
        # Delete the task
        db.delete(db_task)
        db.commit()
        
        logger.info(f"Task deleted: {task_id}")
        return SuccessResponse(
            message="Task deleted successfully",
            data={"id": task_id}
        )
        
    except HTTPException:
        raise
    except SQLAlchemyError as e:
        db.rollback()
        logger.error(f"Database error while deleting task {task_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database error occurred while deleting the task"
        )
    except Exception as e:
        db.rollback()
        logger.error(f"Unexpected error while deleting task {task_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete task due to an unexpected error"
        )