# GET /projects Endpoint Design
**Date:** 2026-04-27  
**Issue:** US.BE.1.3 (#4)  
**Status:** Design Approved

## Overview

Implement a GET /projects endpoint to retrieve all existing projects for sidebar navigation and project listing views. The endpoint returns a complete list of all projects in a single response.

## Endpoint Specification

| Property | Value |
|----------|-------|
| **Method** | GET |
| **Path** | `/projects` |
| **Authentication** | None (currently unauthenticated) |
| **Request Body** | None |
| **Success Status** | 200 OK |
| **Response Format** | JSON array of ProjectResponse objects |

## Response Schema

```json
[
  {
    "id": 1,
    "name": "Project Name",
    "description": "Project description",
    "created_at": "2026-04-27T10:00:00Z",
    "updated_at": "2026-04-27T10:00:00Z"
  },
  {
    "id": 2,
    "name": "Another Project",
    "description": "Another description",
    "created_at": "2026-04-27T10:15:00Z",
    "updated_at": "2026-04-27T10:15:00Z"
  }
]
```

**Empty Response:**
```json
[]
```

## Implementation Details

### Code Location
- **Route Handler:** `app/main.py` - new function `get_all_projects()`
- **Model:** Reuse existing `Project` model from `app/models.py`
- **Response Schema:** Reuse existing `ProjectResponse` schema from `app/schemas.py`
- **Database Access:** SQLAlchemy session with `session.exec(select(Project)).all()`

### Handler Function Signature
```python
@app.get("/projects", response_model=list[ProjectResponse])
def get_all_projects(session: Session = Depends(get_session)) -> list[ProjectResponse]:
    """
    Retrieve all projects.
    
    Returns a list of all projects in the system. Returns an empty list if no projects exist.
    """
    # Implementation details
```

### Database Query
- Use SQLAlchemy's `select(Project).all()` executed through the session
- Return the result directly; FastAPI will automatically serialize using `ProjectResponse` schema
- No filtering, sorting, or pagination at this stage

## Testing Strategy

### Test Cases
1. **Successful retrieval with projects:** GET /projects returns array of ProjectResponse objects
2. **Empty database:** GET /projects returns empty array `[]`
3. **Response format validation:** Each project in response contains all required fields (id, name, description, created_at, updated_at)
4. **Data consistency:** Project data from response matches data created via POST endpoint

### Test File
- Location: `app/tests/test_projects.py` (extend existing test suite)
- Use same database fixture pattern as POST endpoint tests
- Leverage existing `client` and `test_db` fixtures

## Design Decisions

### Reuse Existing Schemas
**Decision:** Use existing `ProjectResponse` schema instead of creating a new one  
**Rationale:** Maintains API consistency between POST and GET responses; single source of truth for project representation

### No Pagination
**Decision:** Return all projects in a single response without pagination  
**Rationale:** MVP scope focused on sidebar navigation; pagination can be added later if datasets grow large enough to warrant it

### No Query Parameters
**Decision:** No filtering, sorting, or search parameters in initial implementation  
**Rationale:** Simplifies MVP; additional query capabilities can be added incrementally based on product requirements

### Direct List Response
**Decision:** Return array directly without wrapper object (not `{ "projects": [...] }`)  
**Rationale:** RESTful convention for collection endpoints; simpler client integration

## Error Handling

- No special error cases expected for GET all
- Database connection errors handled by existing session dependency
- Empty results return `[]` (not an error state)

## Future Enhancements

These are out of scope for the current implementation but documented for context:
- Pagination (limit/offset or page-based)
- Filtering by project status or name
- Sorting by name, creation date, or update date
- Search functionality
- Authentication/authorization checks

## Dependencies

- Existing: SQLAlchemy session dependency (`get_session`)
- Existing: Project SQLModel and ProjectResponse Pydantic schema
- No new dependencies required
