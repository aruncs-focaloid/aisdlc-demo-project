from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from sqlmodel import Session, select
from app.database import create_db_and_tables, get_session
from app.models import Project
from app.schemas import ProjectCreate, ProjectResponse, ProjectUpdate

app = FastAPI(
    title="Projects API",
    description="Simple project management API",
    version="0.1.0"
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """
    Convert Pydantic validation errors to spec-compliant format.

    Returns {"detail": "Field 'X' must be between Y and Z characters"} instead of
    the default verbose format.
    """
    if exc.errors():
        # Get the first error
        error = exc.errors()[0]
        # Extract the custom message if it's a value_error with our custom message
        if error["type"] == "value_error" and "Field" in error["msg"]:
            # Extract the custom message from the error message
            # Format is typically: "Value error, Field 'X' must be ..."
            custom_msg = error["msg"].replace("Value error, ", "")
            return JSONResponse(
                status_code=422,
                content={"detail": custom_msg}
            )

    # Fallback for other validation errors
    return JSONResponse(
        status_code=422,
        content={"detail": str(exc.errors()[0]["msg"]) if exc.errors() else "Validation error"}
    )


@app.on_event("startup")
def on_startup():
    """Initialize database on application startup."""
    create_db_and_tables()


@app.post("/projects", response_model=ProjectResponse, status_code=201)
def create_project(
    project_create: ProjectCreate,
    session: Session = Depends(get_session)
) -> ProjectResponse:
    """
    Create a new project.

    - **name**: Project name (required, 1-255 characters)
    - **description**: Project description (required, 1-1000 characters)

    Returns the created project with id and timestamps.
    """
    # Create Project instance from validated input
    db_project = Project(
        name=project_create.name,
        description=project_create.description
    )

    # Insert into database
    session.add(db_project)
    session.commit()
    session.refresh(db_project)  # Fetch generated id and timestamps

    return db_project


@app.patch("/projects/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    project_update: ProjectUpdate,
    session: Session = Depends(get_session)
) -> ProjectResponse:
    """
    Update an existing project.

    - **project_id**: The ID of the project to update
    - **name**: New project name (optional, 1-255 characters)
    - **description**: New project description (optional, 1-1000 characters)
    - At least one field must be provided

    Returns the updated project with new `updated_at` timestamp.
    """
    # Fetch project
    db_project = session.get(Project, project_id)
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Validate at least one field is provided
    if project_update.name is None and project_update.description is None:
        raise HTTPException(
            status_code=422,
            detail="At least one field (name or description) must be provided"
        )

    # Update provided fields
    if project_update.name is not None:
        db_project.name = project_update.name

    if project_update.description is not None:
        db_project.description = project_update.description

    # Update timestamp
    from datetime import datetime
    db_project.updated_at = datetime.utcnow()

    # Commit and refresh
    session.add(db_project)
    session.commit()
    session.refresh(db_project)

    return db_project


@app.delete("/projects/{project_id}", status_code=204)
def delete_project(
    project_id: int,
    session: Session = Depends(get_session)
) -> None:
    """
    Delete a project and all associated tasks.

    - **project_id**: The ID of the project to delete

    Returns 204 No Content on success.
    Returns 404 if project does not exist.
    """
    # Fetch project
    db_project = session.get(Project, project_id)
    if not db_project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Delete the project (cascade will handle tasks when Task model is added)
    session.delete(db_project)
    session.commit()


@app.get("/projects", response_model=list[ProjectResponse])
def get_all_projects(session: Session = Depends(get_session)) -> list[ProjectResponse]:
    """
    Retrieve all projects.

    Returns a list of all projects in the system. Returns an empty list if no projects exist.
    """
    projects = session.exec(select(Project)).all()
    return projects
