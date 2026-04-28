# Design Spec: Project List Rendering (US.FE.1.2)

**Date:** 2026-04-27  
**Issue:** #6  
**Repository:** aruncs-focaloid/arun-test-project

## Overview

Dynamically populate the sidebar with project data fetched from the backend via GET /projects endpoint. Users will see a real-time list of projects and be able to select them in future iterations.

## Requirements

### Functional
- Fetch projects from backend on component mount
- Display projects in a left sidebar
- Show loading state while fetching
- Show error message on failure (network or non-200 response)
- Map response data to ProjectNavItem components
- No authentication required (MVP)

### Non-Functional
- Use native fetch API (no external dependencies)
- Styling via Tailwind CSS
- Vitest + React Testing Library available for tests
- Environment variable for API base URL

## Architecture

### Component Structure

```
App (main component)
  └─ Sidebar <nav>
     ├─ LoadingState (conditional)
     ├─ ErrorState (conditional)
     └─ ProjectList
        └─ ProjectNavItem[] (one per project)
```

### Data Flow

**State in App.jsx:**
- `projects`: Array<{ id, name, description }> - fetched data
- `loading`: boolean - fetch in progress
- `error`: string | null - error message if fetch failed

**Fetch Flow:**
1. On mount, useEffect triggers fetch to `${VITE_API_URL}/projects`
2. Set loading=true initially
3. On success (200 status):
   - Parse JSON response
   - setProjects(data)
   - setError(null)
   - setLoading(false)
4. On error (network or non-200):
   - setError("Failed to load projects")
   - setProjects([])
   - setLoading(false)

## Component Interfaces

### ProjectNavItem
**Props:**
- `id` (number): unique project identifier
- `name` (string): project display name
- `description` (string | null): optional project description

**Rendering:** Display as a clickable list item with project name. Styling and selection handlers deferred to future stories.

**Example:**
```jsx
<ProjectNavItem id={1} name="Task Manager" description="Main project" />
```

### App
**State:**
- `projects`: Array of project objects from API
- `loading`: boolean indicating fetch in progress
- `error`: string or null for error display

**Responsibilities:**
- Fetch projects on mount via useEffect
- Manage loading and error states
- Render sidebar with ProjectNavItem components
- Pass id and name props to ProjectNavItem

## Error Handling

**Error States:**
- Network failure (no server response): Display "Failed to load projects"
- HTTP error (non-200 status): Display "Failed to load projects"
- JSON parse error: Treat as HTTP error, display same message

**UX:**
- Error text displayed inline in sidebar with Tailwind styling
- No retry button for MVP
- Can be enhanced in future iterations

## UI States

### Loading
Display: "Loading projects..."
Used while fetch is in progress

### Success
Display: List of ProjectNavItem components
Used when fetch returns 200 with valid data

### Error
Display: "Failed to load projects"
Used when network or HTTP error occurs

## Environment Configuration

**Required .env.local file:**
```
VITE_API_URL=http://localhost:8000
```

Access in code via: `import.meta.env.VITE_API_URL`

## API Contract

**Endpoint:** GET /projects  
**Base URL:** http://localhost:8000  
**Authentication:** None (MVP)  
**Success Response:** 200 OK
```json
[
  {
    "id": 1,
    "name": "Project Name",
    "description": "Optional description"
  }
]
```

**Error Response:** Any non-200 status or network error

## Testing Strategy

**Unit Tests (Vitest + React Testing Library):**
- Test loading state renders correctly
- Test error state renders with error message
- Test success state renders ProjectNavItem for each project
- Mock fetch API to simulate success and error scenarios
- Verify proper prop passing to ProjectNavItem

**Integration Tests (deferred):**
- Test against real backend API in integration environment
- Can be added in future when backend is stable

## Implementation Approach

- Use native fetch API (already available in browser)
- Use React hooks: useState for state, useEffect for side effects
- No external toast/notification library (inline error text)
- Follow existing Tailwind CSS styling conventions
- Keep all logic in App.jsx for MVP simplicity

## Future Enhancements

- Add project selection/highlighting
- Add retry button for errors
- Add project filtering/search
- Extract fetch logic to custom useProjects hook
- Add toast notifications library
- Add pagination for large project lists
- Add Context API for sharing state across components
