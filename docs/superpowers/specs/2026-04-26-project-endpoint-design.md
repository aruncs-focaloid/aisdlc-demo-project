# Design: POST /projects Endpoint (US.BE.1.2)

**Issue**: aruncs-focaloid/arun-test-project#3  
**Date**: 2026-04-26  
**Status**: Design approved, ready for implementation

## Overview

Create a POST /projects endpoint that allows users to persist new project definitions with strict validation. The endpoint will store projects in SQLite with metadata tracking (created_at, updated_at).

## Architecture

The implementation uses a layered architecture separating concerns:

- **Database Layer** (`database.py`): SQLite connection and session management
- **Data Layer** (`models.py`): SQLModel Project defines the database schema and constraints
- **API Layer** (`schemas.py`): Pydantic models for request/response validation
- **Route Layer** (`main.py`): FastAPI app and endpoint implementations

### Request Flow
```
HTTP POST /projects
  ↓
Pydantic Validation (schemas.py)
  ↓
Business Logic (create project)
  ↓
SQLModel Insert (models.py → SQLite)
  ↓
HTTP 201 Response with Project data
```

## Data Model

### Project Table (SQLModel)

```
id: int (primary key, auto-increment)
name: str (NOT NULL, enforced at database level)
description: str (NOT NULL, enforced at database level)
created_at: datetime (auto-set to current time on insert)
updated_at: datetime (auto-set to current time on insert or update)
```

**Database**: SQLite file at `backend/projects.db`  
**ORM**: SQLModel for type-safe queries and schema definition

## API Contract

### Request: POST /projects

**Content-Type**: `application/json`

```json
{
  "name": "string (min_length=1, max_length=255)",
  "description": "string (min_length=1, max_length=1000)"
}
```

**Validation Rules**:
- `name`: Required, non-empty, max 255 characters
- `description`: Required, non-empty, max 1000 characters

### Response: 201 Created

**Content-Type**: `application/json`

```json
{
  "id": 1,
  "name": "string",
  "description": "string",
  "created_at": "2026-04-26T10:30:00Z",
  "updated_at": "2026-04-26T10:30:00Z"
}
```

### Error Responses

| Status | Scenario | Response |
|--------|----------|----------|
| 422 Unprocessable Entity | Invalid request (empty fields, wrong types, length violations) | JSON validation error details |
| 500 Internal Server Error | Database failure (rare, logged for debugging) | Generic error message |

## Validation Strategy

**Dual-layer validation** ensures data quality:

1. **Pydantic (HTTP boundary)** — validates incoming requests immediately
   - Rejects empty strings with clear error messages
   - Enforces max lengths
   - Returns 422 for invalid input

2. **Database constraints** — prevents corruption at storage layer
   - NOT NULL constraints on name and description
   - Acts as defense-in-depth

This approach catches issues early (at the API) while maintaining data integrity at the database.

## File Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py           # FastAPI app + /projects POST route
│   ├── models.py         # SQLModel Project schema
│   ├── schemas.py        # Pydantic ProjectCreate, ProjectResponse
│   └── database.py       # SQLite setup + session management
├── projects.db           # SQLite database (created on startup)
├── pyproject.toml        # Project metadata
├── requirements.txt      # Dependencies (FastAPI, SQLModel, etc.)
└── .venv/               # Virtual environment
```

## Scope & Constraints

**What's included**:
- Single POST endpoint for creating projects
- Simple flat project structure (name + description only)
- SQLite persistence
- Request/response validation

**What's out of scope**:
- GET, PUT, DELETE endpoints (future work)
- Nested project structures (stages, tasks, workflows)
- Duplicate name checking (kept simple)
- User authentication/authorization (assumed handled at gateway)

## Testing Strategy

- **Unit tests**: Validate Pydantic schemas with valid and invalid inputs
- **Integration tests**: Create projects via HTTP, verify database storage and response format
- **Manual testing**: Use curl or HTTP client to verify 201 response and timestamps

## Implementation Notes

1. **Database initialization**: Create tables on app startup if they don't exist
2. **Auto-generated fields**: SQLModel handles id (auto-increment), created_at/updated_at (timezone-aware datetime)
3. **Session management**: Use SQLModel session to manage database connections
4. **Error logging**: Log database errors for debugging; return generic 500 to client

## Next Steps

1. Create the file structure (`app/` folder and module files)
2. Implement database setup and session management
3. Define SQLModel Project and Pydantic schemas
4. Implement the POST /projects route
5. Test with curl/HTTP client
6. Commit and prepare for GET endpoint (future issue)
