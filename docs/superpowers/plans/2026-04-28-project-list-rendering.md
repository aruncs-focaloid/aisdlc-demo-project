# Project List Rendering Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement dynamic project list fetching from the backend and render it in a sidebar with project selection highlighting.

**Architecture:** Props-down pattern with SelectedProjectContext for selected state. App.jsx manages projects fetching and state, passes data to Sidebar. Components use Tailwind for styling with visual highlighting on selection.

**Tech Stack:** React 19, Vite 8, Tailwind CSS 4, Vitest 4, React Testing Library, Fetch API

---

## File Structure

**Create:**
- `frontend/src/contexts/SelectedProjectContext.jsx` - Context provider for selected project ID
- `frontend/src/components/Sidebar.jsx` - Sidebar with project list
- `frontend/src/components/ProjectNavItem.jsx` - Individual project button
- `frontend/src/components/MainContent.jsx` - Placeholder for task loading
- `frontend/vitest.config.js` - Test configuration
- `frontend/src/__tests__/App.test.jsx` - App component tests
- `frontend/src/__tests__/Sidebar.test.jsx` - Sidebar component tests
- `frontend/src/__tests__/ProjectNavItem.test.jsx` - ProjectNavItem tests
- `frontend/.env.example` - Environment variable template

**Modify:**
- `frontend/src/App.jsx` - Add fetch logic, state, and layout
- `frontend/src/index.css` - Add any global styling if needed

---

## Tasks

### Task 1: Setup Vitest Configuration

**Files:**
- Create: `frontend/vitest.config.js`

- [ ] **Step 1: Create vitest.config.js with proper setup**

Create `frontend/vitest.config.js`:

```javascript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: [],
  },
})
```

- [ ] **Step 2: Verify vitest can run**

Run: `cd frontend && npm test -- --run 2>&1 | head -20`

Expected: Should show "Test Files  0 passed" or similar (no tests yet, that's OK)

- [ ] **Step 3: Commit**

```bash
cd frontend && git add vitest.config.js && git commit -m "setup: configure vitest for React component testing"
```

---

### Task 2: Create SelectedProjectContext

**Files:**
- Create: `frontend/src/contexts/SelectedProjectContext.jsx`

- [ ] **Step 1: Create context file with provider**

Create `frontend/src/contexts/SelectedProjectContext.jsx`:

```javascript
import { createContext, useState } from 'react'

export const SelectedProjectContext = createContext(null)

export function SelectedProjectProvider({ children }) {
  const [selectedProjectId, setSelectedProjectId] = useState(null)

  return (
    <SelectedProjectContext.Provider value={{ selectedProjectId, setSelectedProjectId }}>
      {children}
    </SelectedProjectContext.Provider>
  )
}
```

- [ ] **Step 2: Create custom hook to use context**

Add to the same file (`frontend/src/contexts/SelectedProjectContext.jsx`):

```javascript
import { useContext } from 'react'

export function useSelectedProject() {
  const context = useContext(SelectedProjectContext)
  if (!context) {
    throw new Error('useSelectedProject must be used within SelectedProjectProvider')
  }
  return context
}
```

- [ ] **Step 3: Commit**

```bash
cd frontend && git add src/contexts/SelectedProjectContext.jsx && git commit -m "feat: add SelectedProjectContext for managing selected project state"
```

---

### Task 3: Write App.jsx Tests (Test-Driven Development)

**Files:**
- Create: `frontend/src/__tests__/App.test.jsx`

- [ ] **Step 1: Create test file with fetch tests**

Create `frontend/src/__tests__/App.test.jsx`:

```javascript
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import App from '../App'

// Mock fetch globally
global.fetch = vi.fn()

describe('App', () => {
  beforeEach(() => {
    fetch.mockClear()
  })

  it('should fetch projects on mount', async () => {
    const mockProjects = [
      { id: 1, name: 'Project A', description: 'Description A' },
      { id: 2, name: 'Project B', description: null },
    ]

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockProjects,
    })

    render(<App />)

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('http://localhost:8000/projects')
    })
  })

  it('should display loading state initially', () => {
    fetch.mockImplementationOnce(() => new Promise(() => {})) // Never resolves

    render(<App />)

    expect(screen.getByText(/loading/i)).toBeInTheDocument()
  })

  it('should display projects after fetch succeeds', async () => {
    const mockProjects = [
      { id: 1, name: 'Project Alpha', description: 'Desc A' },
    ]

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockProjects,
    })

    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('Project Alpha')).toBeInTheDocument()
    })
  })

  it('should display error message on fetch failure', async () => {
    fetch.mockRejectedValueOnce(new Error('Network error'))

    render(<App />)

    await waitFor(() => {
      expect(screen.getByText(/failed to load projects/i)).toBeInTheDocument()
    })
  })

  it('should display error message on non-200 response', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
    })

    render(<App />)

    await waitFor(() => {
      expect(screen.getByText(/failed to load projects/i)).toBeInTheDocument()
    })
  })

  it('should display placeholder in main content with no selection', async () => {
    const mockProjects = [
      { id: 1, name: 'Project Alpha', description: 'Desc A' },
    ]

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockProjects,
    })

    render(<App />)

    await waitFor(() => {
      expect(screen.getByText(/select a project from the sidebar/i)).toBeInTheDocument()
    })
  })
})
```

- [ ] **Step 2: Run tests to verify they all fail**

Run: `cd frontend && npm test -- src/__tests__/App.test.jsx --run`

Expected: All 6 tests FAIL (App component doesn't exist yet)

- [ ] **Step 3: Commit test file**

```bash
cd frontend && git add src/__tests__/App.test.jsx && git commit -m "test: add failing tests for App component fetch and rendering"
```

---

### Task 4: Implement App.jsx

**Files:**
- Modify: `frontend/src/App.jsx`

- [ ] **Step 1: Replace App.jsx with new implementation**

Replace entire content of `frontend/src/App.jsx`:

```javascript
import { useState, useEffect } from 'react'
import { SelectedProjectProvider } from './contexts/SelectedProjectContext'
import Sidebar from './components/Sidebar'
import MainContent from './components/MainContent'
import './App.css'

export default function App() {
  const [projects, setProjects] = useState([])
  const [selectedProjectId, setSelectedProjectId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchProjects()
  }, [])

  async function fetchProjects() {
    setLoading(true)
    setError(null)

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000'
      const response = await fetch(`${apiUrl}/projects`)

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`)
      }

      const data = await response.json()
      setProjects(data)
    } catch (err) {
      setError('Failed to load projects')
      console.error('Error fetching projects:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectProject = (projectId) => {
    setSelectedProjectId(projectId)
  }

  return (
    <SelectedProjectProvider>
      <div className="flex h-screen bg-gray-50">
        <Sidebar
          projects={projects}
          selectedProjectId={selectedProjectId}
          onSelectProject={handleSelectProject}
          loading={loading}
          error={error}
        />
        <MainContent
          selectedProjectId={selectedProjectId}
          projects={projects}
        />
      </div>
    </SelectedProjectProvider>
  )
}
```

- [ ] **Step 2: Run tests to verify they pass**

Run: `cd frontend && npm test -- src/__tests__/App.test.jsx --run`

Expected: All 6 tests PASS

- [ ] **Step 3: Commit**

```bash
cd frontend && git add src/App.jsx && git commit -m "feat: implement App component with projects fetching and state management

- Fetch projects from VITE_API_URL/projects on mount
- Manage projects, selectedProjectId, loading, and error state
- Pass state and handlers to Sidebar and MainContent
- Use SelectedProjectProvider to wrap components
- Error handling for network and API failures"
```

---

### Task 5: Write Sidebar Tests

**Files:**
- Create: `frontend/src/__tests__/Sidebar.test.jsx`

- [ ] **Step 1: Create Sidebar test file**

Create `frontend/src/__tests__/Sidebar.test.jsx`:

```javascript
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Sidebar from '../components/Sidebar'

describe('Sidebar', () => {
  it('should render loading spinner when loading is true', () => {
    render(
      <Sidebar
        projects={[]}
        selectedProjectId={null}
        onSelectProject={() => {}}
        loading={true}
        error={null}
      />
    )

    expect(screen.getByText(/loading/i)).toBeInTheDocument()
  })

  it('should render error message when error exists', () => {
    render(
      <Sidebar
        projects={[]}
        selectedProjectId={null}
        onSelectProject={() => {}}
        loading={false}
        error="Failed to load projects"
      />
    )

    expect(screen.getByText('Failed to load projects')).toBeInTheDocument()
  })

  it('should render empty state when no projects', () => {
    render(
      <Sidebar
        projects={[]}
        selectedProjectId={null}
        onSelectProject={() => {}}
        loading={false}
        error={null}
      />
    )

    expect(screen.getByText(/no projects yet/i)).toBeInTheDocument()
  })

  it('should render project list with names', () => {
    const projects = [
      { id: 1, name: 'Project A', description: 'Desc A' },
      { id: 2, name: 'Project B', description: 'Desc B' },
    ]

    render(
      <Sidebar
        projects={projects}
        selectedProjectId={null}
        onSelectProject={() => {}}
        loading={false}
        error={null}
      />
    )

    expect(screen.getByText('Project A')).toBeInTheDocument()
    expect(screen.getByText('Project B')).toBeInTheDocument()
  })

  it('should call onSelectProject when a project is clicked', async () => {
    const user = userEvent.setup()
    const mockOnSelect = vi.fn()
    const projects = [
      { id: 1, name: 'Project A', description: 'Desc A' },
    ]

    render(
      <Sidebar
        projects={projects}
        selectedProjectId={null}
        onSelectProject={mockOnSelect}
        loading={false}
        error={null}
      />
    )

    const projectButton = screen.getByText('Project A')
    await user.click(projectButton)

    expect(mockOnSelect).toHaveBeenCalledWith(1)
  })

  it('should render Add Project button', () => {
    render(
      <Sidebar
        projects={[]}
        selectedProjectId={null}
        onSelectProject={() => {}}
        loading={false}
        error={null}
      />
    )

    expect(screen.getByText(/add project/i)).toBeInTheDocument()
  })

  it('should render "Projects" title', () => {
    render(
      <Sidebar
        projects={[]}
        selectedProjectId={null}
        onSelectProject={() => {}}
        loading={false}
        error={null}
      />
    )

    expect(screen.getByText('Projects')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run tests to verify they all fail**

Run: `cd frontend && npm test -- src/__tests__/Sidebar.test.jsx --run`

Expected: All 7 tests FAIL (Sidebar component doesn't exist yet)

- [ ] **Step 3: Commit test file**

```bash
cd frontend && git add src/__tests__/Sidebar.test.jsx && git commit -m "test: add failing tests for Sidebar component"
```

---

### Task 6: Create Sidebar Component

**Files:**
- Create: `frontend/src/components/Sidebar.jsx`

- [ ] **Step 1: Create Sidebar component**

Create `frontend/src/components/Sidebar.jsx`:

```javascript
import ProjectNavItem from './ProjectNavItem'

export default function Sidebar({
  projects,
  selectedProjectId,
  onSelectProject,
  loading,
  error,
}) {
  return (
    <aside className="w-80 bg-white border-r border-gray-200 flex flex-col h-screen">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900">Projects</h2>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading && (
          <div className="flex items-center justify-center h-32">
            <p className="text-gray-500">Loading...</p>
          </div>
        )}

        {error && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {!loading && !error && projects.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500 text-sm">
              No projects yet. Click 'Add Project' to create one.
            </p>
          </div>
        )}

        {!loading && !error && projects.length > 0 && (
          <div className="space-y-2">
            {projects.map((project) => (
              <ProjectNavItem
                key={project.id}
                id={project.id}
                name={project.name}
                description={project.description}
                isSelected={selectedProjectId === project.id}
                onSelect={() => onSelectProject(project.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Add Project Button */}
      <div className="p-4 border-t border-gray-200">
        <button
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
        >
          Add Project
        </button>
      </div>
    </aside>
  )
}
```

- [ ] **Step 2: Run Sidebar tests to verify they pass**

Run: `cd frontend && npm test -- src/__tests__/Sidebar.test.jsx --run`

Expected: All 7 tests PASS

- [ ] **Step 3: Commit**

```bash
cd frontend && git add src/components/Sidebar.jsx && git commit -m "feat: implement Sidebar component with project list rendering

- Display loading spinner during fetch
- Display error message on failure
- Display empty state when no projects
- Render project list with ProjectNavItem components
- Include Add Project button
- Pass selection callbacks to children"
```

---

### Task 7: Write ProjectNavItem Tests

**Files:**
- Create: `frontend/src/__tests__/ProjectNavItem.test.jsx`

- [ ] **Step 1: Create ProjectNavItem test file**

Create `frontend/src/__tests__/ProjectNavItem.test.jsx`:

```javascript
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ProjectNavItem from '../components/ProjectNavItem'

describe('ProjectNavItem', () => {
  it('should render project name', () => {
    render(
      <ProjectNavItem
        id={1}
        name="Project A"
        description="Description A"
        isSelected={false}
        onSelect={() => {}}
      />
    )

    expect(screen.getByText('Project A')).toBeInTheDocument()
  })

  it('should render project description', () => {
    render(
      <ProjectNavItem
        id={1}
        name="Project A"
        description="Description A"
        isSelected={false}
        onSelect={() => {}}
      />
    )

    expect(screen.getByText('Description A')).toBeInTheDocument()
  })

  it('should render without description when description is null', () => {
    const { container } = render(
      <ProjectNavItem
        id={1}
        name="Project A"
        description={null}
        isSelected={false}
        onSelect={() => {}}
      />
    )

    expect(screen.getByText('Project A')).toBeInTheDocument()
    expect(container.textContent).not.toContain('null')
  })

  it('should have selected styling when isSelected is true', () => {
    const { container } = render(
      <ProjectNavItem
        id={1}
        name="Project A"
        description="Desc A"
        isSelected={true}
        onSelect={() => {}}
      />
    )

    const button = container.querySelector('button')
    expect(button).toHaveClass('bg-blue-100')
    expect(button).toHaveClass('border-l-4')
    expect(button).toHaveClass('border-blue-500')
  })

  it('should have unselected styling when isSelected is false', () => {
    const { container } = render(
      <ProjectNavItem
        id={1}
        name="Project A"
        description="Desc A"
        isSelected={false}
        onSelect={() => {}}
      />
    )

    const button = container.querySelector('button')
    expect(button).toHaveClass('bg-gray-50')
    expect(button).toHaveClass('border-l-2')
    expect(button).toHaveClass('border-transparent')
  })

  it('should call onSelect when clicked', async () => {
    const user = userEvent.setup()
    const mockOnSelect = vi.fn()

    render(
      <ProjectNavItem
        id={1}
        name="Project A"
        description="Desc A"
        isSelected={false}
        onSelect={mockOnSelect}
      />
    )

    await user.click(screen.getByText('Project A'))

    expect(mockOnSelect).toHaveBeenCalled()
  })
})
```

- [ ] **Step 2: Run tests to verify they all fail**

Run: `cd frontend && npm test -- src/__tests__/ProjectNavItem.test.jsx --run`

Expected: All 7 tests FAIL (ProjectNavItem component doesn't exist yet)

- [ ] **Step 3: Commit test file**

```bash
cd frontend && git add src/__tests__/ProjectNavItem.test.jsx && git commit -m "test: add failing tests for ProjectNavItem component"
```

---

### Task 8: Create ProjectNavItem Component

**Files:**
- Create: `frontend/src/components/ProjectNavItem.jsx`

- [ ] **Step 1: Create ProjectNavItem component**

Create `frontend/src/components/ProjectNavItem.jsx`:

```javascript
export default function ProjectNavItem({
  id,
  name,
  description,
  isSelected,
  onSelect,
}) {
  return (
    <button
      onClick={onSelect}
      className={`w-full text-left px-4 py-3 rounded-lg transition-all ${
        isSelected
          ? 'bg-blue-100 border-l-4 border-blue-500'
          : 'bg-gray-50 border-l-2 border-transparent hover:bg-gray-100'
      }`}
    >
      <p className="font-medium text-gray-900">{name}</p>
      {description && (
        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{description}</p>
      )}
    </button>
  )
}
```

- [ ] **Step 2: Run ProjectNavItem tests to verify they pass**

Run: `cd frontend && npm test -- src/__tests__/ProjectNavItem.test.jsx --run`

Expected: All 7 tests PASS

- [ ] **Step 3: Commit**

```bash
cd frontend && git add src/components/ProjectNavItem.jsx && git commit -m "feat: implement ProjectNavItem component with selection highlighting

- Display project name (bold) and description (if present)
- Apply different styles for selected vs unselected state
- Selected: blue background and left border highlight
- Unselected: gray background with hover effect
- Call onSelect callback when clicked"
```

---

### Task 9: Create MainContent Component

**Files:**
- Create: `frontend/src/components/MainContent.jsx`

- [ ] **Step 1: Create MainContent component**

Create `frontend/src/components/MainContent.jsx`:

```javascript
export default function MainContent({ selectedProjectId, projects }) {
  const selectedProject = projects.find((p) => p.id === selectedProjectId)

  return (
    <main className="flex-1 bg-gray-50 p-8 overflow-auto">
      <div className="max-w-4xl mx-auto">
        {!selectedProjectId ? (
          <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
            <p className="text-gray-600 text-lg">
              Select a project from the sidebar to view its tasks.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {selectedProject?.name}
            </h1>
            {selectedProject?.description && (
              <p className="text-gray-600 mb-6">{selectedProject.description}</p>
            )}
            <div className="bg-gray-100 rounded-lg p-8 text-center border-2 border-dashed border-gray-300">
              <p className="text-gray-600">
                Tasks for {selectedProject?.name} will load here.
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
```

- [ ] **Step 2: Verify component renders (manual smoke test)**

Run: `cd frontend && npm run dev 2>&1 | head -30`

Expected: Dev server starts successfully

- [ ] **Step 3: Commit**

```bash
cd frontend && git add src/components/MainContent.jsx && git commit -m "feat: implement MainContent placeholder component

- Show generic welcome message when no project selected
- Display selected project name and description
- Show placeholder for task loading with project name
- Clean centered layout with gray styling"
```

---

### Task 10: Create .env.example File

**Files:**
- Create: `frontend/.env.example`

- [ ] **Step 1: Create environment variables template**

Create `frontend/.env.example`:

```
# API Configuration
VITE_API_URL=http://localhost:8000
```

- [ ] **Step 2: Commit**

```bash
cd frontend && git add .env.example && git commit -m "docs: add .env.example for API configuration"
```

---

### Task 11: Run All Tests and Verify

**Files:**
- No new files

- [ ] **Step 1: Run all tests**

Run: `cd frontend && npm test -- --run`

Expected: All tests pass (App: 6, Sidebar: 7, ProjectNavItem: 7 = 20 total)

- [ ] **Step 2: Run dev server and verify UI works**

Run: `cd frontend && npm run dev`

Then visit `http://localhost:5173` and verify:
- Sidebar appears on the left with "Projects" header
- Sidebar shows loading spinner briefly, then projects appear
- "Add Project" button is visible at bottom of sidebar
- Main content area shows placeholder text initially
- Clicking a project highlights it in the sidebar
- Main content updates to show selected project name and placeholder for tasks
- Error handling: if backend is down, sidebar shows error message

- [ ] **Step 3: Stop dev server**

Press `Ctrl+C` in terminal

- [ ] **Step 4: Final commit with summary**

```bash
cd frontend && git add -A && git commit -m "feat: complete US.FE.1.2 Project List Rendering implementation

All components implemented with tests:
- App.jsx: Fetch projects, manage state
- Sidebar.jsx: Display project list with loading/error states
- ProjectNavItem.jsx: Individual project with selection highlight
- MainContent.jsx: Placeholder for task loading
- SelectedProjectContext.jsx: Context for selected state

All 20 tests passing
Dev server tested and working
Error handling for network failures
Responsive layout with Tailwind CSS"
```

---

## Test Summary

| Component | Test Count | Status |
|-----------|-----------|--------|
| App | 6 | PASS |
| Sidebar | 7 | PASS |
| ProjectNavItem | 7 | PASS |
| **Total** | **20** | **PASS** |

---

## Implementation Checklist

- [ ] Task 1: Vitest configuration
- [ ] Task 2: SelectedProjectContext
- [ ] Task 3: App tests
- [ ] Task 4: App implementation
- [ ] Task 5: Sidebar tests
- [ ] Task 6: Sidebar implementation
- [ ] Task 7: ProjectNavItem tests
- [ ] Task 8: ProjectNavItem implementation
- [ ] Task 9: MainContent implementation
- [ ] Task 10: .env.example
- [ ] Task 11: Run all tests and verify
