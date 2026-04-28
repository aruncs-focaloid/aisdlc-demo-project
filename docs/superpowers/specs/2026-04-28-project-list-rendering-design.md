# US.FE.1.2: Project List Rendering — Design Spec

**Date:** 2026-04-28  
**Issue:** #6  
**Status:** Design Approved

---

## Business Requirement

Dynamically populate the sidebar with project data fetched from the backend. Users can view the up-to-date project list and select a specific project to highlight it. This prepares the UI for future task-loading functionality.

---

## Technical Overview

### Architecture Pattern
Props-down pattern with a minimal SelectedProjectContext for selected state management.

### Components

#### 1. **App.jsx** (Root Component)
**Responsibilities:**
- Fetch projects from `GET /projects` (http://localhost:8000)
- Manage `projects` state (array of project objects)
- Manage `loading` and `error` states
- Manage `selectedProjectId` state
- Provide SelectedProjectContext wrapper
- Render layout: Sidebar + MainContent in a two-column flex layout

**State:**
```javascript
const [projects, setProjects] = useState([]);
const [selectedProjectId, setSelectedProjectId] = useState(null);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);
```

**Lifecycle:**
- On mount, call `fetchProjects()` async function
- Set loading=true before fetch, loading=false after
- On success, populate projects state
- On failure, store error message and show error UI

**Props to children:**
- Sidebar: `projects`, `selectedProjectId`, `onSelectProject`, `loading`, `error`
- MainContent: `selectedProjectId`, `projects`

#### 2. **SelectedProjectContext.jsx**
**Responsibilities:**
- Provide `selectedProjectId` and `setSelectedProjectId` for any child component that needs access without prop drilling

**Usage:** Wrap App content in SelectedProjectProvider (optional for phase 1, but set up for future)

#### 3. **Sidebar.jsx**
**Responsibilities:**
- Display "Projects" section header
- Show project list or empty state message
- Highlight selected project with background color and border
- Render "Add Project" button (functionality deferred)
- Show error message if projects failed to load

**Props:**
```javascript
{
  projects: Array<{ id: number, name: string, description: string | null }>,
  selectedProjectId: number | null,
  onSelectProject: (id: number) => void,
  loading: boolean,
  error: string | null
}
```

**Conditional Rendering:**
- If `loading`: Show loading spinner or skeleton
- If `error`: Show error message
- If `projects.length === 0`: Show empty state ("No projects yet. Click 'Add Project' to create one.")
- Otherwise: Render project list

#### 4. **ProjectNavItem.jsx**
**Responsibilities:**
- Render a single project as a clickable button/card
- Display project name and description
- Apply visual highlighting (background color + border) when selected
- Call `onSelectProject(id)` on click

**Props:**
```javascript
{
  id: number,
  name: string,
  description: string | null,
  isSelected: boolean,
  onSelect: () => void
}
```

**Styling:**
- Unselected: Neutral background, subtle border
- Selected: Highlighted background color, prominent border (use Tailwind classes like `bg-blue-100`, `border-blue-500`)

#### 5. **MainContent.jsx**
**Responsibilities:**
- Display placeholder text for future task-loading feature
- If a project is selected, show selected project name
- If no project is selected, show generic welcome message

**Props:**
```javascript
{
  selectedProjectId: number | null,
  projects: Array<{ id: number, name: string, description: string | null }>
}
```

**Placeholder text examples:**
- No selection: "Select a project from the sidebar to view its tasks."
- With selection: "Tasks for [Project Name] will load here."

---

## API Integration

**Endpoint:** `GET /projects`  
**Base URL:** `process.env.VITE_API_URL` (configured as http://localhost:8000)  
**Method:** Fetch (no auth required for MVP)

**Request:**
```
GET http://localhost:8000/projects
```

**Success Response (200 OK):**
```json
[
  {
    "id": 1,
    "name": "Project Alpha",
    "description": "Description of Project Alpha"
  },
  {
    "id": 2,
    "name": "Project Beta",
    "description": null
  }
]
```

**Error Handling:**
- Catch network errors (connection failed, timeout)
- Catch non-200 responses
- Display error message in Sidebar: "Failed to load projects"
- Log error to console for debugging

---

## Data Flow

1. **Mount:** App.jsx mounts → `fetchProjects()` called
2. **Loading:** `loading = true`, UI shows loading state
3. **Success:** 
   - `projects` state populated
   - `loading = false`
   - Sidebar renders project list
4. **Selection:** User clicks ProjectNavItem → `setSelectedProjectId(id)` → state updates → ProjectNavItem re-renders with highlight
5. **Error:** Network or API error → `error` state set → Sidebar shows error message

---

## Error Handling Strategy

| Scenario | Behavior |
|----------|----------|
| Network error | Show "Failed to load projects" message in Sidebar |
| Non-200 response | Catch and show error message |
| Empty list | Show empty state: "No projects yet..." |
| Project deleted externally | Selection persists until user manually selects another project |

---

## Styling & UI Details

**Sidebar Layout:**
- Fixed width (e.g., 280px)
- Flexbox column layout
- Header: "Projects" (bold, larger text)
- Project list: Scrollable if needed
- Empty state: Centered, muted text
- Add button: Full width or centered, styled as primary button

**ProjectNavItem:**
- Padding: comfortable (e.g., `p-4`)
- Unselected: `bg-gray-50 border-l-2 border-transparent hover:bg-gray-100`
- Selected: `bg-blue-100 border-l-4 border-blue-500`
- Hover effect on unselected items for UX feedback
- Text: Project name (bold), description (smaller, muted if present)

**MainContent:**
- Placeholder box: centered, light background, descriptive text
- Text updates based on selection

---

## Future Extensibility

This design supports:
- **Task loading:** MainContent can be replaced with a task list component
- **Project creation:** "Add Project" button logic
- **Project deletion/editing:** Additional handlers in App, passed to Sidebar
- **Search/filter:** Add search input to Sidebar
- **Context expansion:** SelectedProjectContext can hold additional global state (e.g., selected task)

---

## Testing Considerations

- Mock API responses for success and error scenarios
- Test loading state UI
- Test empty state
- Test project selection highlighting
- Test error message display
- Test MainContent placeholder updates on selection

---

## File Structure (After Implementation)

```
frontend/src/
├── App.jsx                    (main layout, fetch logic)
├── contexts/
│   └── SelectedProjectContext.jsx
├── components/
│   ├── Sidebar.jsx
│   ├── ProjectNavItem.jsx
│   └── MainContent.jsx
├── main.jsx
└── index.css
```
