# GET /projects Endpoint Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a GET /projects endpoint that retrieves all existing projects for sidebar navigation.

**Architecture:** Add a single route handler to app/main.py that queries all Project records via SQLAlchemy and returns them as a list of ProjectResponse objects. Extend existing test suite with two test cases covering successful retrieval and empty database scenarios.

**Tech Stack:** FastAPI, SQLAlchemy, SQLModel, Pydantic

**Spec Reference:** `docs/superpowers/specs/2026-04-27-get-projects-endpoint-design.md`

---

## File Structure

**Modified Files:**
- `app/main.py` - Add GET /projects route handler
- `app/tests/test_projects.py` - Add test cases for GET /projects endpoint

**No new files created** — reuses existing models, schemas, and database patterns.

---

## Task 1: Write Failing Tests for GET /projects

**Files:**
- Modify: `app/tests/test_projects.py`

**Context:** The test file already has fixtures (`client`, `test_db`) set up. You'll add two test functions to the end of the file.

- [ ] **Step 1: Write test for retrieving all projects**

Open `app/tests/test_projects.py` and add this test function at the end of the file:

```python
def test_get_all_projects_success(client, test_db):
    """Test retrieving all projects returns list of ProjectResponse objects."""
    # Create two test projects
    session = test_db
    project1 = Project(name="Project 1", description="First project")
    project2 = Project(name="Project 2", description="Second project")
    session.add(project1)
    session.add(project2)
    session.commit()
    session.refresh(project1)
    session.refresh(project2)
    
    # Call GET /projects
    response = client.get("/projects")
    
    # Assertions
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    assert data[0]["id"] == project1.id
    assert data[0]["name"] == "Project 1"
    assert data[0]["description"] == "First project"
    assert "created_at" in data[0]
    assert "updated_at" in data[0]
    assert data[1]["id"] == project2.id
    assert data[1]["name"] == "Project 2"
```

- [ ] **Step 2: Write test for empty projects list**

In the same file, add this second test function:

```python
def test_get_all_projects_empty(client, test_db):
    """Test retrieving projects when database is empty returns empty list."""
    # Database is empty (no projects created in this test)
    response = client.get("/projects")
    
    # Assertions
    assert response.status_code == 200
    data = response.json()
    assert data == []
    assert isinstance(data, list)
```

- [ ] **Step 3: Run tests to verify they fail**

Run the new tests:
```bash
cd /home/arun-cs/Projects/aisdlc-developer/dev_project_repo/backend
pytest app/tests/test_projects.py::test_get_all_projects_success -v
pytest app/tests/test_projects.py::test_get_all_projects_empty -v
```

Expected output: Both tests FAIL with errors like "404 Client Error: Not Found for url" or similar, indicating the endpoint doesn't exist yet.

---

## Task 2: Implement GET /projects Route Handler

**Files:**
- Modify: `app/main.py:45-55` (after the create_project function)

**Context:** The file has imports, database startup, the create_project endpoint, and you'll add the new get_all_projects endpoint after create_project.

- [ ] **Step 1: Add get_all_projects route handler**

Open `app/main.py` and add this function after the `create_project` function (after line 44):

```python

@app.get("/projects", response_model=list[ProjectResponse])
def get_all_projects(session: Session = Depends(get_session)) -> list[ProjectResponse]:
    """
    Retrieve all projects.

    Returns a list of all projects in the system. Returns an empty list if no projects exist.
    """
    projects = session.exec(select(Project)).all()
    return projects
```

The complete code to add (starting after line 44 with proper indentation):

```python

@app.get("/projects", response_model=list[ProjectResponse])
def get_all_projects(session: Session = Depends(get_session)) -> list[ProjectResponse]:
    """
    Retrieve all projects.

    Returns a list of all projects in the system. Returns an empty list if no projects exist.
    """
    projects = session.exec(select(Project)).all()
    return projects
```

**Important:** Ensure the function is at the same indentation level as `create_project` (no extra indentation). The `select` import is already present at the top of the file.

- [ ] **Step 2: Verify the file structure**

Check that your new function:
- Is decorated with `@app.get("/projects", response_model=list[ProjectResponse])`
- Has the correct function signature with `session: Session = Depends(get_session)` parameter
- Returns `list[ProjectResponse]` type
- Uses `session.exec(select(Project)).all()` to fetch all projects

---

## Task 3: Run Tests to Verify They Pass

**Files:**
- Test: `app/tests/test_projects.py`

- [ ] **Step 1: Run the GET /projects success test**

```bash
cd /home/arun-cs/Projects/aisdlc-developer/dev_project_repo/backend
pytest app/tests/test_projects.py::test_get_all_projects_success -v
```

Expected output: PASS ✓

- [ ] **Step 2: Run the empty projects list test**

```bash
pytest app/tests/test_projects.py::test_get_all_projects_empty -v
```

Expected output: PASS ✓

- [ ] **Step 3: Run all project tests to verify no regressions**

```bash
pytest app/tests/test_projects.py -v
```

Expected output: All tests PASS including the existing POST endpoint tests and the two new GET endpoint tests.

---

## Task 4: Commit Changes

**Files:**
- Modified: `app/main.py` (added get_all_projects function)
- Modified: `app/tests/test_projects.py` (added two test functions)

- [ ] **Step 1: Stage the changes**

```bash
cd /home/arun-cs/Projects/aisdlc-developer/dev_project_repo/backend
git add app/main.py app/tests/test_projects.py
```

- [ ] **Step 2: Commit with descriptive message**

```bash
git commit -m "feat: implement GET /projects endpoint to fetch all projects"
```

Expected output: Shows 2 files changed with insertions for both files.

---

## Verification Checklist

After completing all tasks, verify:

- [ ] Both new tests pass: `test_get_all_projects_success` and `test_get_all_projects_empty`
- [ ] All existing POST endpoint tests still pass (no regressions)
- [ ] GET /projects endpoint returns 200 OK
- [ ] Response is a JSON array of ProjectResponse objects
- [ ] Empty database returns empty array `[]`
- [ ] Each project in response includes: id, name, description, created_at, updated_at
- [ ] Commit is created with meaningful message

---

## Spec Coverage Review

✓ **Endpoint Setup:** GET /projects route implemented with FastAPI decorator  
✓ **Implementation:** Uses session.exec(select(Project)).all() as specified  
✓ **Empty Case:** Returns [] when database has no projects  
✓ **Response Format:** Returns list[ProjectResponse] matching spec schema  
✓ **Testing:** Two test cases cover success and empty scenarios  
✓ **Code Patterns:** Follows existing SQLAlchemy session patterns from POST endpoint

---

## Notes for Implementation

1. **Import Statement:** The `select` function is already imported at the top of `app/main.py`, so no additional imports needed.

2. **Type Hints:** FastAPI automatically uses the `response_model=list[ProjectResponse]` to serialize the SQLModel Project instances to ProjectResponse Pydantic objects.

3. **Session Dependency:** The `Depends(get_session)` is the same dependency injection used in the POST endpoint, ensuring database consistency.

4. **Error Handling:** Database errors (connection failures, etc.) are handled by the existing session dependency and FastAPI error middleware — no additional error handling needed for this simple query.

5. **No Pagination:** As per spec, this is a simple fetch-all endpoint with no pagination parameters. Pagination can be added in a future enhancement if needed.
