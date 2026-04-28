import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, create_engine, SQLModel

# NOTE: app.main not yet created - will be imported when implemented
try:
    from app.main import app
    from app.database import get_session
    from app.models import Project
except ModuleNotFoundError as e:
    # Expected until main.py is implemented
    pytest.skip(f"Skipping tests: {e}", allow_module_level=True)

# Test database setup with pytest fixtures
@pytest.fixture
def test_db():
    """Create fresh file-based database for each test."""
    import tempfile
    import os
    
    tmpdir = tempfile.mkdtemp()
    db_file = os.path.join(tmpdir, "test.db")
    test_db_url = f"sqlite:///{db_file}"
    
    engine = create_engine(
        test_db_url,
        connect_args={"check_same_thread": False}
    )
    SQLModel.metadata.create_all(engine)
    yield engine
    SQLModel.metadata.drop_all(engine)
    
    # Clean up temp directory
    import shutil
    shutil.rmtree(tmpdir, ignore_errors=True)


@pytest.fixture
def client(test_db):
    """Provide FastAPI test client with fresh database."""
    def get_test_session():
        with Session(test_db) as session:
            yield session

    app.dependency_overrides[get_session] = get_test_session
    yield TestClient(app)
    app.dependency_overrides.clear()


def test_create_project_success(client):
    """Test successful project creation with 201 response."""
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


def test_create_project_empty_name(client):
    """Test rejection of empty project name."""
    response = client.post(
        "/projects",
        json={
            "name": "",
            "description": "Description"
        }
    )

    assert response.status_code == 422
    error = response.json()
    assert "detail" in error
    # Validation error message contains at least 1 character requirement
    assert "at least 1" in str(error["detail"]) or "String should" in str(error["detail"])


def test_create_project_empty_description(client):
    """Test rejection of empty project description."""
    response = client.post(
        "/projects",
        json={
            "name": "Project Name",
            "description": ""
        }
    )

    assert response.status_code == 422
    error = response.json()
    assert "detail" in error
    # Validation error message contains at least 1 character requirement
    assert "at least 1" in str(error["detail"]) or "String should" in str(error["detail"])


def test_create_project_missing_name(client):
    """Test rejection when name field is missing."""
    response = client.post(
        "/projects",
        json={"description": "Description"}
    )

    assert response.status_code == 422
    error = response.json()
    assert "detail" in error


def test_create_project_missing_description(client):
    """Test rejection when description field is missing."""
    response = client.post(
        "/projects",
        json={"name": "Project Name"}
    )

    assert response.status_code == 422
    error = response.json()
    assert "detail" in error


def test_create_project_name_too_long(client):
    """Test rejection of name exceeding 255 character limit."""
    response = client.post(
        "/projects",
        json={
            "name": "x" * 256,  # exceeds 255 char limit
            "description": "Description"
        }
    )

    assert response.status_code == 422
    error = response.json()
    assert "detail" in error


def test_create_project_description_too_long(client):
    """Test rejection of description exceeding 1000 character limit."""
    response = client.post(
        "/projects",
        json={
            "name": "Project Name",
            "description": "x" * 1001  # exceeds 1000 char limit
        }
    )

    assert response.status_code == 422
    error = response.json()
    assert "detail" in error


def test_create_project_name_min_length(client):
    """Test valid project creation with minimum 1-character name."""
    response = client.post(
        "/projects",
        json={
            "name": "A",
            "description": "Valid project"
        }
    )

    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "A"


def test_create_project_description_max_length(client):
    """Test valid project creation with maximum 1000-character description."""
    long_description = "x" * 1000
    response = client.post(
        "/projects",
        json={
            "name": "Project",
            "description": long_description
        }
    )

    assert response.status_code == 201
    data = response.json()
    assert data["description"] == long_description


def test_get_all_projects_success(client, test_db):
    """Test retrieving all projects returns list of ProjectResponse objects."""
    # Create two test projects
    session = Session(test_db)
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


def test_get_all_projects_empty(client, test_db):
    """Test retrieving projects when database is empty returns empty list."""
    # Database is empty (no projects created in this test)
    response = client.get("/projects")

    # Assertions
    assert response.status_code == 200
    data = response.json()
    assert data == []
    assert isinstance(data, list)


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


def test_delete_project_success(client, test_db):
    """Test successful deletion of a project."""
    # Create a project
    response = client.post("/projects", json={
        "name": "Project to Delete",
        "description": "This will be deleted"
    })
    assert response.status_code == 201
    project_id = response.json()["id"]

    # Verify it exists in the projects list
    response = client.get("/projects")
    assert response.status_code == 200
    projects = response.json()
    assert len(projects) == 1
    assert projects[0]["id"] == project_id

    # Delete it
    response = client.delete(f"/projects/{project_id}")
    assert response.status_code == 204
    assert response.text == "" or response.content == b""  # No content

    # Verify it's deleted by checking it's no longer in the list
    response = client.get("/projects")
    assert response.status_code == 200
    projects = response.json()
    assert len(projects) == 0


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

    # Verify both exist
    response = client.get("/projects")
    assert response.status_code == 200
    assert len(response.json()) == 2

    # Delete first project
    response = client.delete(f"/projects/{project_id_1}")
    assert response.status_code == 204

    # Verify only second exists
    response = client.get("/projects")
    assert response.status_code == 200
    projects = response.json()
    assert len(projects) == 1
    assert projects[0]["id"] == project_id_2
    assert projects[0]["name"] == "Project 2"
