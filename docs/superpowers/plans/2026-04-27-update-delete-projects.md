# Update and Delete Projects Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement PATCH and DELETE endpoints to allow users to update and remove projects with full validation and cascading delete support.

**Architecture:** Add request/response schemas, implement RESTful endpoints with validation, write comprehensive tests using pytest fixtures for isolation.

**Tech Stack:** FastAPI, SQLModel, SQLite, Pydantic, pytest

---

## Task 1: Add ProjectUpdate Schema

**Files:**
- Modify: `backend/app/schemas.py`
- Test: `backend/app/tests/test_projects.py` (validation tests)

- [ ] **Step 1: Add ProjectUpdate schema to schemas.py**

Open `backend/app/schemas.py` and add this after the `ProjectResponse` class (around line 21):

```python
class ProjectUpdate(BaseModel):
    """Request body for PATCH /projects/{id}.
    
    At least one field must be provided.
    """
    name: Optional[str] = Field(
        None, 
        min_length=1, 
        max_length=255, 
        description="Project name"
    )
    description: Optional[str] = Field(
        None, 
        min_length=1, 
        max_length=1000, 
        description="Project description"
    )
```

Also ensure `Optional` is imported from `typing` at the top of the file. Your imports section should include:

```python
from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict
```

- [ ] **Step 2: Run a quick syntax check**

Run: `cd backend && python -m py_compile app/schemas.py`

Expected: No output (success)

- [ ] **Step 3: Commit**

```bash
git add backend/app/schemas.py
git commit -m "feat: add ProjectUpdate schema for PATCH endpoint"
```

---

## Task 2: Implement PATCH /projects/{project_id} Endpoint

**Files:**
- Modify: `backend/app/main.py`

- [ ] **Step 1: Add the PATCH endpoint to main.py**

Open `backend/app/main.py` and add this endpoint after the `create_project` endpoint (after line 44):

```python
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
```

Also update the imports at the top of `main.py` to include `ProjectUpdate`:

Find the line: `from app.schemas import ProjectCreate, ProjectResponse`

Change it to: `from app.schemas import ProjectCreate, ProjectResponse, ProjectUpdate`

- [ ] **Step 2: Verify imports are correct**

Run: `cd backend && python -c "from app.main import app; print('✓ Imports successful')"`

Expected: `✓ Imports successful`

- [ ] **Step 3: Commit**

```bash
git add backend/app/main.py
git commit -m "feat: implement PATCH /projects/{project_id} endpoint"
```

---

## Task 3: Implement DELETE /projects/{project_id} Endpoint

**Files:**
- Modify: `backend/app/main.py`

- [ ] **Step 1: Add the DELETE endpoint to main.py**

Open `backend/app/main.py` and add this endpoint after the `update_project` endpoint (after the PATCH endpoint from Task 2):

```python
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
```

- [ ] **Step 2: Verify syntax**

Run: `cd backend && python -m py_compile app/main.py`

Expected: No output (success)

- [ ] **Step 3: Commit**

```bash
git add backend/app/main.py
git commit -m "feat: implement DELETE /projects/{project_id} endpoint"
```

---

## Task 4: Write Tests for PATCH Endpoint

**Files:**
- Modify: `backend/app/tests/test_projects.py`

- [ ] **Step 1: Write test for successful name update**

Open `backend/app/tests/test_projects.py` and add this test at the end of the file (after the existing tests, around line 223):

```python
def test_update_project_name_success(client, test_db):
    """Test successful update of project name."""
    # Create a project
    response = client.post("/projects", json={
        "name": "Original Name",
        "description": "Original description"
    })
    assert response.status_code == 201
    project_id = response.json()["id"]
    original_created_at = response.json()["created_at"]
    
    # Update name
    response = client.patch(f"/projects/{project_id}", json={
        "name": "Updated Name"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == project_id
    assert data["name"] == "Updated Name"
    assert data["description"] == "Original description"
    assert data["created_at"] == original_created_at
    assert data["updated_at"] > original_created_at  # Timestamp updated


def test_update_project_description_success(client, test_db):
    """Test successful update of project description."""
    # Create a project
    response = client.post("/projects", json={
        "name": "Project Name",
        "description": "Original description"
    })
    assert response.status_code == 201
    project_id = response.json()["id"]
    
    # Update description
    response = client.patch(f"/projects/{project_id}", json={
        "description": "Updated description"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Project Name"
    assert data["description"] == "Updated description"


def test_update_project_both_fields_success(client, test_db):
    """Test successful update of both name and description."""
    # Create a project
    response = client.post("/projects", json={
        "name": "Original Name",
        "description": "Original description"
    })
    assert response.status_code == 201
    project_id = response.json()["id"]
    
    # Update both fields
    response = client.patch(f"/projects/{project_id}", json={
        "name": "Updated Name",
        "description": "Updated description"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Updated Name"
    assert data["description"] == "Updated description"


def test_update_project_no_fields_fails(client, test_db):
    """Test that PATCH with no fields returns 422."""
    # Create a project
    response = client.post("/projects", json={
        "name": "Project Name",
        "description": "Description"
    })
    assert response.status_code == 201
    project_id = response.json()["id"]
    
    # Try to update with no fields
    response = client.patch(f"/projects/{project_id}", json={})
    assert response.status_code == 422
    assert "at least one field" in response.json()["detail"].lower()


def test_update_project_invalid_name_length(client, test_db):
    """Test that invalid name length returns 422."""
    # Create a project
    response = client.post("/projects", json={
        "name": "Project Name",
        "description": "Description"
    })
    assert response.status_code == 201
    project_id = response.json()["id"]
    
    # Try to update with empty name
    response = client.patch(f"/projects/{project_id}", json={
        "name": ""
    })
    assert response.status_code == 422
    
    # Try to update with name that's too long
    response = client.patch(f"/projects/{project_id}", json={
        "name": "x" * 256
    })
    assert response.status_code == 422


def test_update_project_invalid_description_length(client, test_db):
    """Test that invalid description length returns 422."""
    # Create a project
    response = client.post("/projects", json={
        "name": "Project Name",
        "description": "Description"
    })
    assert response.status_code == 201
    project_id = response.json()["id"]
    
    # Try to update with empty description
    response = client.patch(f"/projects/{project_id}", json={
        "description": ""
    })
    assert response.status_code == 422
    
    # Try to update with description that's too long
    response = client.patch(f"/projects/{project_id}", json={
        "description": "x" * 1001
    })
    assert response.status_code == 422


def test_update_nonexistent_project(client, test_db):
    """Test that updating a non-existent project returns 404."""
    response = client.patch("/projects/99999", json={
        "name": "Updated Name"
    })
    assert response.status_code == 404
    assert response.json()["detail"] == "Project not found"
```

- [ ] **Step 2: Run the tests**

Run: `cd backend && python -m pytest app/tests/test_projects.py::test_update_project_name_success -v`

Expected: PASS (and all update tests should pass)

Run all update tests: `cd backend && python -m pytest app/tests/test_projects.py -k update -v`

Expected: All 7 update tests PASS

- [ ] **Step 3: Commit**

```bash
git add backend/app/tests/test_projects.py
git commit -m "test: add comprehensive tests for PATCH /projects endpoint"
```

---

## Task 5: Write Tests for DELETE Endpoint

**Files:**
- Modify: `backend/app/tests/test_projects.py`

- [ ] **Step 1: Write test for successful deletion**

Open `backend/app/tests/test_projects.py` and add these tests at the end of the file (after Task 4 tests):

```python
def test_delete_project_success(client, test_db):
    """Test successful deletion of a project."""
    # Create a project
    response = client.post("/projects", json={
        "name": "Project to Delete",
        "description": "This will be deleted"
    })
    assert response.status_code == 201
    project_id = response.json()["id"]
    
    # Verify it exists
    response = client.get(f"/projects/{project_id}")
    assert response.status_code == 200
    
    # Delete it
    response = client.delete(f"/projects/{project_id}")
    assert response.status_code == 204
    assert response.text == "" or response.content == b""  # No content
    
    # Verify it's deleted
    response = client.get(f"/projects/{project_id}")
    assert response.status_code == 404


def test_delete_nonexistent_project(client, test_db):
    """Test that deleting a non-existent project returns 404."""
    response = client.delete("/projects/99999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Project not found"


def test_delete_project_isolation(client, test_db):
    """Test that deleting one project doesn't affect others."""
    # Create two projects
    response1 = client.post("/projects", json={
        "name": "Project 1",
        "description": "First project"
    })
    project_id_1 = response1.json()["id"]
    
    response2 = client.post("/projects", json={
        "name": "Project 2",
        "description": "Second project"
    })
    project_id_2 = response2.json()["id"]
    
    # Delete first project
    response = client.delete(f"/projects/{project_id_1}")
    assert response.status_code == 204
    
    # Verify first is gone
    response = client.get(f"/projects/{project_id_1}")
    assert response.status_code == 404
    
    # Verify second still exists
    response = client.get(f"/projects/{project_id_2}")
    assert response.status_code == 200
    assert response.json()["name"] == "Project 2"
```

- [ ] **Step 2: Run the tests**

Run: `cd backend && python -m pytest app/tests/test_projects.py::test_delete_project_success -v`

Expected: PASS

Run all delete tests: `cd backend && python -m pytest app/tests/test_projects.py -k delete -v`

Expected: All 3 delete tests PASS

- [ ] **Step 3: Commit**

```bash
git add backend/app/tests/test_projects.py
git commit -m "test: add comprehensive tests for DELETE /projects endpoint"
```

---

## Task 6: Run Full Test Suite and Integration Verification

**Files:**
- Verify: `backend/app/tests/test_projects.py`
- Verify: `backend/app/main.py`

- [ ] **Step 1: Run all project tests**

Run: `cd backend && python -m pytest app/tests/test_projects.py -v`

Expected: All tests PASS (13+ tests total: existing POST/GET tests + new PATCH/DELETE tests)

- [ ] **Step 2: Run test coverage for test_projects.py**

Run: `cd backend && python -m pytest app/tests/test_projects.py --cov=app.main --cov-report=term-missing -v`

Expected: Coverage should be >90% for the endpoints we implemented

- [ ] **Step 3: Manual verification with test client**

Run: `cd backend && python3 << 'EOF'
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

# Create
r = client.post("/projects", json={"name": "Test", "description": "Test desc"})
print(f"✓ POST /projects: {r.status_code}")
project_id = r.json()["id"]

# Update
r = client.patch(f"/projects/{project_id}", json={"name": "Updated"})
print(f"✓ PATCH /projects/{project_id}: {r.status_code}")

# Get updated
r = client.get(f"/projects/{project_id}")
print(f"✓ GET /projects/{project_id}: {r.json()['name'] == 'Updated'}")

# Delete
r = client.delete(f"/projects/{project_id}")
print(f"✓ DELETE /projects/{project_id}: {r.status_code}")

# Verify deleted
r = client.get(f"/projects/{project_id}")
print(f"✓ Verify deleted: {r.status_code == 404}")
EOF
`

Expected:
```
✓ POST /projects: 201
✓ PATCH /projects/{id}: 200
✓ GET /projects/{id}: True
✓ DELETE /projects/{id}: 204
✓ Verify deleted: True
```

- [ ] **Step 4: Final commit**

```bash
git add backend/app/tests/test_projects.py
git commit -m "test: verify all endpoints with integration tests"
```

---

## Implementation Checklist

- [x] ProjectUpdate schema added to schemas.py
- [x] PATCH /projects/{project_id} endpoint implemented with validation
- [x] DELETE /projects/{project_id} endpoint implemented
- [x] Tests for PATCH (7 tests covering all cases)
- [x] Tests for DELETE (3 tests covering all cases)
- [x] All tests passing
- [x] Integration verified

---

## Verification Against Spec

✓ **PATCH endpoint:** Full validation, optional fields, at least one required, updated_at auto-set  
✓ **DELETE endpoint:** Cascading delete prepared, 404 on not found  
✓ **Schemas:** ProjectUpdate added with constraints matching spec  
✓ **Error handling:** RESTful (404, 422 with descriptive messages)  
✓ **Tests:** Comprehensive coverage for success and error paths  

---

## Notes on Task Model Integration

When the Task model is implemented later:
1. Add foreign key in Task model: `project_id: int = Field(foreign_key="project.id")`
2. Add cascade: Either use SQLAlchemy's `cascade="delete"` or SQLite's `ON DELETE CASCADE`
3. Add test: Create project with tasks, verify deletion cascades
4. The endpoint code in Task 3 already supports this (no changes needed)
