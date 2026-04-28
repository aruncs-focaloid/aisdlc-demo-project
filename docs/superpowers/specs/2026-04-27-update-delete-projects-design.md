# Update and Delete Project Endpoints — Design Specification

**Date:** 2026-04-27  
**Issue:** US.BE.1.4 (#5)  
**Scope:** PATCH and DELETE endpoints for project management

---

## Overview

This spec defines two new REST endpoints to allow users to update and delete projects:
- **PATCH /projects/{project_id}** — Update a project's name and/or description
- **DELETE /projects/{project_id}** — Delete a project and all associated tasks

Both endpoints follow RESTful conventions with appropriate status codes, validation, and error handling.

---

## PATCH /projects/{project_id} — Update Project

### Request

**Path Parameters:**
- `project_id` (integer, required) — The ID of the project to update

**Request Body:**
```json
{
  "name": "Updated Project Name",
  "description": "Updated description"
}
```

**Schema:** `ProjectUpdate` (to be added to `schemas.py`)
- `name` (string, optional) — Project name; if provided, must be 1-255 characters
- `description` (string, optional) — Project description; if provided, must be 1-1000 characters
- **Constraint:** At least one field must be provided (neither can both be null/omitted)

### Response

**Success (200 OK):**
```json
{
  "id": 1,
  "name": "Updated Project Name",
  "description": "Updated description",
  "created_at": "2026-04-20T10:00:00",
  "updated_at": "2026-04-27T14:30:00"
}
```
- Returns the updated project as `ProjectResponse`
- `updated_at` is set to the current timestamp

**Error Responses:**

| Status | Scenario | Body |
|--------|----------|------|
| 404 | Project not found | `{"detail": "Project not found"}` |
| 422 | Neither field provided (validation) | `{"detail": "At least one field (name or description) must be provided"}` |
| 422 | Field violates constraints | `{"detail": "Field 'name' must be between 1 and 255 characters"}` |

### Implementation Details

**Database Operation:**
1. Fetch project: `session.get(Project, project_id)`
2. If not found, return 404
3. Validate at least one field is provided
4. For each provided field, validate constraints (reuse validation logic from `ProjectCreate`)
5. Update provided fields only
6. Set `updated_at = datetime.utcnow()`
7. Commit and refresh to fetch generated timestamp
8. Return `ProjectResponse`

**Validation:**
- Reuse Pydantic field constraints from `ProjectCreate` (min_length, max_length)
- Validation at both schema and endpoint level (cleaner error messages)

---

## DELETE /projects/{project_id} — Delete Project

### Request

**Path Parameters:**
- `project_id` (integer, required) — The ID of the project to delete

**Request Body:** None

### Response

**Success (204 No Content):**
- No response body
- Project is permanently deleted

**Error Responses:**

| Status | Scenario | Body |
|--------|----------|------|
| 404 | Project not found | `{"detail": "Project not found"}` |

### Implementation Details

**Database Operation:**
1. Fetch project: `session.get(Project, project_id)`
2. If not found, return 404
3. **Cascade:** Delete all associated tasks (when Task model exists)
   - For now, this is a no-op (no Task model yet)
   - When Task model is added, either:
     - Rely on SQLite `ON DELETE CASCADE` foreign key, OR
     - Manually delete tasks: `session.query(Task).filter(Task.project_id == project_id).delete()`
4. Delete the project: `session.delete(project)`
5. Commit
6. Return 204 No Content

**Idempotency Note:**
- Deleting a non-existent project returns 404 (not idempotent by strict definition)
- This is standard REST practice for DELETE operations

---

## Data Models

### Schema Addition: ProjectUpdate

Add to `backend/app/schemas.py`:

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

**No changes to Project or ProjectResponse models.**

---

## Error Handling Strategy

All endpoints follow this pattern:
1. **Validation first:** Check constraints before database operations
2. **Database fetch:** Use `session.get()` for 404 detection
3. **Descriptive messages:** Include field names and constraints in error messages
4. **HTTP semantics:**
   - 200 OK — Successful update with response body
   - 204 No Content — Successful deletion, no body
   - 404 Not Found — Resource not found
   - 422 Unprocessable Entity — Validation failed

---

## Testing Strategy

**PATCH /projects/{project_id}:**
- ✓ Update name only
- ✓ Update description only
- ✓ Update both fields
- ✓ Reject with no fields
- ✓ Reject invalid name (too short, too long)
- ✓ Reject invalid description (too short, too long)
- ✓ Return 404 for non-existent project
- ✓ Verify `updated_at` is refreshed
- ✓ Verify `created_at` is unchanged

**DELETE /projects/{project_id}:**
- ✓ Delete existing project (204 No Content)
- ✓ Return 404 for non-existent project
- ✓ Verify project no longer exists (subsequent GET returns 404)

---

## Future Considerations

**Task Model Integration:**
When the Task model is implemented, ensure:
- Foreign key relationship: `Task.project_id` → `Project.id`
- Cascade delete: `ON DELETE CASCADE` or manual cleanup in endpoint
- Test: Deleting a project with tasks succeeds and cleans up

**Concurrency:**
- Current implementation uses optimistic locking (no version field)
- If concurrent updates become a concern, add `version` field and optimistic lock validation

---

## Scope & Constraints

✓ In scope:
- PATCH update with validation
- DELETE with cascade support (ready for Task model)
- RESTful error handling
- Comprehensive test coverage

✗ Out of scope:
- Soft deletes (archive instead of delete)
- Audit logging of deletions
- Batch operations
- Permission-based access control (assuming single-user for now)
