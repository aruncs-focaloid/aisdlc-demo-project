# POST /projects Endpoint Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a POST /projects endpoint that validates and persists new project definitions to SQLite.

**Architecture:** Layered design with database setup, SQLModel ORM schema, Pydantic validation, and FastAPI route. Database layer handles persistence, models layer defines schema, schemas layer validates HTTP contracts, and main.py orchestrates the route.

**Tech Stack:** FastAPI 0.104.1, SQLModel 0.0.14, SQLite (file-based), Pydantic (built into FastAPI)

---

## File Structure

**New files to create:**
- `backend/app/__init__.py` — Python package marker
- `backend/app/database.py` — SQLite connection, session management
- `backend/app/models.py` — SQLModel Project schema
- `backend/app/schemas.py` — Pydantic ProjectCreate and ProjectResponse
- `backend/app/main.py` — FastAPI app and POST /projects route
- `backend/app/tests/__init__.py` — Test package marker
- `backend/app/tests/test_projects.py` — Tests for POST /projects

**Modified files:**
- None (greenfield backend)

---

## Task 1: Set Up Database Layer

**Files:**
- Create: `backend/app/__init__.py`
- Create: `backend/app/database.py`

**Purpose:** Initialize SQLite connection and session management. This provides the foundation for all database operations.

- [ ] **Step 1: Create the app package marker**

Create `backend/app/__init__.py` (empty file):
```python
```

**Run:** `touch backend/app/__init__.py`

- [ ] **Step 2: Implement database.py**

Create `backend/app/database.py`:
```python
from sqlalchemy import create_engine
from sqlmodel import Session, SQLModel

DATABASE_URL = "sqlite:///projects.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    echo=False,
)


def create_db_and_tables():
    """Create database tables if they don't exist."""
    SQLModel.metadata.create_all(engine)


def get_session():
    """Get a database session for dependency injection."""
    with Session(engine) as session:
        yield session
```

**Why this code:**
- `create_engine()` initializes SQLite file database
- `check_same_thread=False` allows FastAPI to access DB from multiple async contexts
- `SQLModel.metadata.create_all()` creates tables from model definitions
- `get_session()` is a FastAPI dependency that yields sessions for route handlers

- [ ] **Step 3: Verify the file exists**

Run: `cat backend/app/database.py`

Expected: See the database.py code above printed to console.

- [ ] **Step 4: Commit**

```bash
cd backend
git add app/__init__.py app/database.py
git commit -m "feat: add database layer with SQLite setup"
```

---

## Task 2: Define SQLModel Project Schema

**Files:**
- Create: `backend/app/models.py`

**Purpose:** Define the Project table schema using SQLModel. This serves as both the ORM model and database schema.

- [ ] **Step 1: Implement models.py**

Create `backend/app/models.py`:
```python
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
    
    class Config:
        validate_assignment = True
```

**Why this code:**
- `table=True` tells SQLModel this is a database table
- `Optional[int]` with `default=None` allows auto-increment on insert
- `index=True` on name enables faster lookups (projects often queried by name later)
- `Field(default_factory=datetime.utcnow)` auto-sets timestamps to current UTC time
- `min_length=1` enforces non-empty validation at ORM level
- `validate_assignment=True` ensures validation on property assignment

- [ ] **Step 2: Verify the file**

Run: `cat backend/app/models.py`

Expected: See the models.py code above printed.

- [ ] **Step 3: Commit**

```bash
cd backend
git add app/models.py
git commit -m "feat: define Project SQLModel schema with timestamps"
```

---

## Task 3: Define Pydantic Schemas

**Files:**
- Create: `backend/app/schemas.py`

**Purpose:** Define request and response schemas for HTTP validation. Pydantic handles input validation; schemas decouple the HTTP contract from the database model.

- [ ] **Step 1: Implement schemas.py**

Create `backend/app/schemas.py`:
```python
from datetime import datetime
from pydantic import BaseModel, Field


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
    
    class Config:
        from_attributes = True
```

**Why this code:**
- `ProjectCreate` accepts only name and description (client doesn't provide id or timestamps)
- `ProjectResponse` includes all fields including id and timestamps (server-generated)
- `Field()` descriptions appear in OpenAPI/Swagger documentation
- `from_attributes=True` allows Pydantic to read from SQLModel instances via attributes
- Separation keeps HTTP contract independent of database schema (if schema changes, response doesn't)

- [ ] **Step 2: Verify the file**

Run: `cat backend/app/schemas.py`

Expected: See the schemas.py code above printed.

- [ ] **Step 3: Commit**

```bash
cd backend
git add app/schemas.py
git commit -m "feat: define Pydantic request/response schemas"
```

---

## Task 4: Write Failing Tests for POST /projects

**Files:**
- Create: `backend/app/tests/__init__.py`
- Create: `backend/app/tests/test_projects.py`

**Purpose:** TDD approach — write tests first, then implement the endpoint. Tests define the expected behavior and serve as verification.

- [ ] **Step 1: Create tests package marker**

Run: `touch backend/app/tests/__init__.py`

- [ ] **Step 2: Write tests for POST /projects**

Create `backend/app/tests/test_projects.py`:
```python
from fastapi.testclient import TestClient
from sqlmodel import Session, create_engine
from sqlmodel import SQLModel
from backend.app.main import app
from backend.app.database import get_session
from backend.app.models import Project

# Use in-memory SQLite for tests
TEST_DATABASE_URL = "sqlite:///:memory:"
test_engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})


def setup_function():
    """Create test database tables before each test."""
    SQLModel.metadata.create_all(test_engine)


def get_test_session():
    """Provide test session for dependency injection."""
    with Session(test_engine) as session:
        yield session


# Override the dependency
app.dependency_overrides[get_session] = get_test_session
client = TestClient(app)


def test_create_project_success():
    """Test successful project creation."""
    response = client.post(
        "/projects",
        json={
            "name": "Test Project",
            "description": "A test project description"
        }
    )
    
    assert response.status_code == 201
    data = response.json()
    assert data["id"] is not None
    assert data["name"] == "Test Project"
    assert data["description"] == "A test project description"
    assert data["created_at"] is not None
    assert data["updated_at"] is not None


def test_create_project_empty_name():
    """Test rejection of empty project name."""
    response = client.post(
        "/projects",
        json={
            "name": "",
            "description": "Description"
        }
    )
    
    assert response.status_code == 422


def test_create_project_empty_description():
    """Test rejection of empty project description."""
    response = client.post(
        "/projects",
        json={
            "name": "Project Name",
            "description": ""
        }
    )
    
    assert response.status_code == 422


def test_create_project_missing_name():
    """Test rejection when name is missing."""
    response = client.post(
        "/projects",
        json={"description": "Description"}
    )
    
    assert response.status_code == 422


def test_create_project_missing_description():
    """Test rejection when description is missing."""
    response = client.post(
        "/projects",
        json={"name": "Project Name"}
    )
    
    assert response.status_code == 422


def test_create_project_name_too_long():
    """Test rejection of name exceeding max length."""
    response = client.post(
        "/projects",
        json={
            "name": "x" * 256,  # exceeds 255 char limit
            "description": "Description"
        }
    )
    
    assert response.status_code == 422


def test_create_project_description_too_long():
    """Test rejection of description exceeding max length."""
    response = client.post(
        "/projects",
        json={
            "name": "Project Name",
            "description": "x" * 1001  # exceeds 1000 char limit
        }
    )
    
    assert response.status_code == 422
```

**Why these tests:**
- `test_create_project_success` validates the happy path with all required fields
- Empty/missing field tests verify Pydantic validation catches bad input
- Length tests verify max_length constraints work
- In-memory SQLite isolates tests from file system
- `TestClient` provides FastAPI testing without running a server

- [ ] **Step 3: Verify tests are written**

Run: `cat backend/app/tests/test_projects.py`

Expected: See the test code above.

- [ ] **Step 4: Run tests (they should fail)**

```bash
cd backend
python -m pytest app/tests/test_projects.py -v
```

Expected output: Tests fail with "ModuleNotFoundError" or similar (main.py doesn't exist yet).

```
ERROR app/tests/test_projects.py - ModuleNotFoundError: No module named 'backend.app.main'
```

- [ ] **Step 5: Commit**

```bash
cd backend
git add app/tests/__init__.py app/tests/test_projects.py
git commit -m "test: add comprehensive tests for POST /projects endpoint"
```

---

## Task 5: Implement the FastAPI Application and POST /projects Route

**Files:**
- Create: `backend/app/main.py`

**Purpose:** Create the FastAPI app, initialize the database, and implement the POST /projects endpoint.

- [ ] **Step 1: Implement main.py**

Create `backend/app/main.py`:
```python
from fastapi import FastAPI, Depends, HTTPException
from sqlmodel import Session
from backend.app.database import create_db_and_tables, get_session
from backend.app.models import Project
from backend.app.schemas import ProjectCreate, ProjectResponse

app = FastAPI(
    title="Projects API",
    description="Simple project management API",
    version="0.1.0"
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
```

**Why this code:**
- `@app.on_event("startup")` initializes database tables when app starts
- `response_model=ProjectResponse` tells FastAPI to validate response against schema
- `status_code=201` sets HTTP response status (Created)
- `Depends(get_session)` injects database session from dependency
- `ProjectCreate` is automatically validated by FastAPI from request body
- `session.refresh()` fetches the inserted row to get auto-generated id and timestamps
- Docstring appears in OpenAPI/Swagger UI

- [ ] **Step 2: Verify the file**

Run: `cat backend/app/main.py`

Expected: See the main.py code above.

- [ ] **Step 3: Run the tests (they should pass)**

```bash
cd backend
python -m pytest app/tests/test_projects.py -v
```

Expected output: All tests pass.

```
app/tests/test_projects.py::test_create_project_success PASSED
app/tests/test_projects.py::test_create_project_empty_name PASSED
app/tests/test_projects.py::test_create_project_empty_description PASSED
app/tests/test_projects.py::test_create_project_missing_name PASSED
app/tests/test_projects.py::test_create_project_missing_description PASSED
app/tests/test_projects.py::test_create_project_name_too_long PASSED
app/tests/test_projects.py::test_create_project_description_too_long PASSED

====== 7 passed in 0.XX s ======
```

- [ ] **Step 4: Commit**

```bash
cd backend
git add app/main.py
git commit -m "feat: implement POST /projects endpoint with validation"
```

---

## Task 6: Manual Testing via HTTP

**Files:**
- No files created (manual verification)

**Purpose:** Verify the endpoint works end-to-end with actual HTTP requests.

- [ ] **Step 1: Start the FastAPI development server**

```bash
cd backend
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Expected output:
```
Uvicorn running on http://127.0.0.1:8000
```

- [ ] **Step 2: Open a second terminal and test successful project creation**

```bash
curl -X POST http://127.0.0.1:8000/projects \
  -H "Content-Type: application/json" \
  -d '{"name": "My First Project", "description": "A test project"}'
```

Expected response (201 Created):
```json
{
  "id": 1,
  "name": "My First Project",
  "description": "A test project",
  "created_at": "2026-04-26T10:30:00.123456",
  "updated_at": "2026-04-26T10:30:00.123456"
}
```

- [ ] **Step 3: Test validation — empty name**

```bash
curl -X POST http://127.0.0.1:8000/projects \
  -H "Content-Type: application/json" \
  -d '{"name": "", "description": "Description"}'
```

Expected response (422 Unprocessable Entity):
```json
{
  "detail": [
    {
      "type": "string_too_short",
      "loc": ["body", "name"],
      "msg": "String should have at least 1 characters",
      "input": ""
    }
  ]
}
```

- [ ] **Step 4: Test validation — missing field**

```bash
curl -X POST http://127.0.0.1:8000/projects \
  -H "Content-Type: application/json" \
  -d '{"name": "Project Name"}'
```

Expected response (422 Unprocessable Entity):
```json
{
  "detail": [
    {
      "type": "missing",
      "loc": ["body", "description"],
      "msg": "Field required",
      "input": {}
    }
  ]
}
```

- [ ] **Step 5: Create another project and verify different id**

```bash
curl -X POST http://127.0.0.1:8000/projects \
  -H "Content-Type: application/json" \
  -d '{"name": "Second Project", "description": "Another project"}'
```

Expected response (201 Created with id=2):
```json
{
  "id": 2,
  "name": "Second Project",
  "description": "Another project",
  "created_at": "2026-04-26T10:31:00.654321",
  "updated_at": "2026-04-26T10:31:00.654321"
}
```

- [ ] **Step 6: Check database file was created**

```bash
ls -lh backend/projects.db
```

Expected: File exists (e.g., `-rw-r--r-- 1 user group 8.0K Apr 26 10:30 backend/projects.db`)

- [ ] **Step 7: Stop the server**

In the terminal running uvicorn, press `Ctrl+C` to stop.

- [ ] **Step 8: No commit needed**

Manual testing is verification, not code changes.

---

## Task 7: Final Verification and Summary

**Files:**
- No files modified

**Purpose:** Verify all tests pass and the implementation is complete.

- [ ] **Step 1: Run full test suite one final time**

```bash
cd backend
python -m pytest app/tests/test_projects.py -v --tb=short
```

Expected output: All 7 tests pass.

```
app/tests/test_projects.py::test_create_project_success PASSED
app/tests/test_projects.py::test_create_project_empty_name PASSED
app/tests/test_projects.py::test_create_project_empty_description PASSED
app/tests/test_projects.py::test_create_project_missing_name PASSED
app/tests/test_projects.py::test_create_project_missing_description PASSED
app/tests/test_projects.py::test_create_project_name_too_long PASSED
app/tests/test_projects.py::test_create_project_description_too_long PASSED

====== 7 passed in 0.XX s ======
```

- [ ] **Step 2: Verify file structure**

```bash
find backend/app -type f -name "*.py" | sort
```

Expected output:
```
backend/app/__init__.py
backend/app/database.py
backend/app/main.py
backend/app/models.py
backend/app/schemas.py
backend/app/tests/__init__.py
backend/app/tests/test_projects.py
```

- [ ] **Step 3: Verify git history**

```bash
cd backend
git log --oneline | head -5
```

Expected: See 4 commits related to this feature (database, models, schemas, main, tests)

- [ ] **Step 4: Final commit and summary**

```bash
cd backend
git log --oneline | head -10
```

**Implementation complete!**

Summary:
- ✅ SQLite database setup with automatic table creation
- ✅ SQLModel Project schema with validation and timestamps
- ✅ Pydantic request/response schemas
- ✅ POST /projects endpoint with 201 Created response
- ✅ Comprehensive validation (empty fields, max lengths, required fields)
- ✅ 7 passing tests covering happy path and error cases
- ✅ Manual HTTP testing verified end-to-end functionality

---

## Implementation Notes

**Validation layers:**
1. Pydantic validates at HTTP boundary (422 Unprocessable Entity)
2. SQLModel ORM enforces constraints at database level

**Database initialization:**
- `on_startup` event creates tables if they don't exist
- Safe to restart app — tables only created once

**Timestamps:**
- `created_at` is set once on insert, never changes
- `updated_at` is set on insert, could be updated in future PUT endpoint

**Testing approach:**
- In-memory SQLite keeps tests fast and isolated
- Dependency override injects test session
- Each test is independent (fresh database via setup_function)

**Next steps for expansion:**
- GET /projects (list all or by id)
- PUT /projects/{id} (update)
- DELETE /projects/{id}
- Query filtering and pagination
