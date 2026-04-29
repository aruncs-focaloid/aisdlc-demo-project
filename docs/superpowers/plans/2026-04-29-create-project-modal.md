# CreateProjectModal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a reusable modal component that allows users to create new projects with inline form validation, error handling, and success confirmation.

**Architecture:** The CreateProjectModal component manages its own form state (name input, error messages, loading state). The App component manages modal open/close state and handles the API integration via a callback. Upon success, the modal shows a 2-second confirmation message before closing and the projects list is updated automatically.

**Tech Stack:** React (hooks), Fetch API, Tailwind CSS

---

## Task 1: Create CreateProjectModal Component Skeleton

**Files:**
- Create: `frontend/src/components/CreateProjectModal.jsx`

- [ ] **Step 1: Write the failing test**

Create `frontend/src/components/__tests__/CreateProjectModal.test.jsx`:

```javascript
import { render, screen } from '@testing-library/react'
import CreateProjectModal from '../CreateProjectModal'

describe('CreateProjectModal', () => {
  it('renders nothing when isOpen is false', () => {
    const { container } = render(
      <CreateProjectModal isOpen={false} onClose={() => {}} onProjectCreated={() => {}} />
    )
    expect(container.firstChild).toBeNull()
  })

  it('renders modal with form when isOpen is true', () => {
    render(
      <CreateProjectModal isOpen={true} onClose={() => {}} onProjectCreated={() => {}} />
    )
    expect(screen.getByText('Create Project')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter project name')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument()
  })

  it('renders project name input field', () => {
    render(
      <CreateProjectModal isOpen={true} onClose={() => {}} onProjectCreated={() => {}} />
    )
    const input = screen.getByPlaceholderText('Enter project name')
    expect(input).toHaveAttribute('type', 'text')
    expect(input).toHaveValue('')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd frontend && npm test -- CreateProjectModal.test --no-coverage
```

Expected: FAIL - "CreateProjectModal is not exported from '../CreateProjectModal'"

- [ ] **Step 3: Create minimal component skeleton**

Create `frontend/src/components/CreateProjectModal.jsx`:

```javascript
import { useState } from 'react'
import ReactDOM from 'react-dom'

export default function CreateProjectModal({ isOpen, onClose, onProjectCreated }) {
  if (!isOpen) {
    return null
  }

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Create Project</h2>
        </div>

        {/* Form */}
        <form className="px-6 py-4 space-y-4">
          <div>
            <label htmlFor="projectName" className="block text-sm font-medium text-gray-700 mb-1">
              Project Name
            </label>
            <input
              id="projectName"
              type="text"
              placeholder="Enter project name"
              autoFocus
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium text-sm transition-colors"
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg font-medium text-sm transition-colors"
          >
            Create
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
cd frontend && npm test -- CreateProjectModal.test --no-coverage
```

Expected: PASS (3 tests passing)

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/CreateProjectModal.jsx frontend/src/components/__tests__/CreateProjectModal.test.jsx
git commit -m "feat: create CreateProjectModal component skeleton"
```

---

## Task 2: Implement Form State Management

**Files:**
- Modify: `frontend/src/components/CreateProjectModal.jsx`
- Modify: `frontend/src/components/__tests__/CreateProjectModal.test.jsx`

- [ ] **Step 1: Write failing tests for form state**

Add to `frontend/src/components/__tests__/CreateProjectModal.test.jsx`:

```javascript
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

// Add these tests to the existing describe block:

it('updates input value when user types', async () => {
  render(
    <CreateProjectModal isOpen={true} onClose={() => {}} onProjectCreated={() => {}} />
  )
  const input = screen.getByPlaceholderText('Enter project name')
  
  await userEvent.type(input, 'My New Project')
  expect(input).toHaveValue('My New Project')
})

it('closes modal when Cancel button is clicked', () => {
  const onClose = jest.fn()
  render(
    <CreateProjectModal isOpen={true} onClose={onClose} onProjectCreated={() => {}} />
  )
  
  const cancelButton = screen.getByRole('button', { name: 'Cancel' })
  fireEvent.click(cancelButton)
  
  expect(onClose).toHaveBeenCalledTimes(1)
})

it('closes modal when overlay is clicked', () => {
  const onClose = jest.fn()
  const { container } = render(
    <CreateProjectModal isOpen={true} onClose={onClose} onProjectCreated={() => {}} />
  )
  
  const overlay = container.querySelector('.fixed.inset-0')
  fireEvent.click(overlay)
  
  expect(onClose).toHaveBeenCalledTimes(1)
})

it('closes modal when Escape key is pressed', () => {
  const onClose = jest.fn()
  render(
    <CreateProjectModal isOpen={true} onClose={onClose} onProjectCreated={() => {}} />
  )
  
  fireEvent.keyDown(screen.getByPlaceholderText('Enter project name'), { key: 'Escape' })
  
  expect(onClose).toHaveBeenCalledTimes(1)
})

it('does not submit form when name is empty', async () => {
  const onProjectCreated = jest.fn()
  render(
    <CreateProjectModal isOpen={true} onClose={() => {}} onProjectCreated={onProjectCreated} />
  )
  
  const createButton = screen.getByRole('button', { name: 'Create' })
  fireEvent.click(createButton)
  
  expect(onProjectCreated).not.toHaveBeenCalled()
})

it('shows error message when name is empty and submit is attempted', async () => {
  render(
    <CreateProjectModal isOpen={true} onClose={() => {}} onProjectCreated={() => {}} />
  )
  
  const createButton = screen.getByRole('button', { name: 'Create' })
  fireEvent.click(createButton)
  
  expect(screen.getByText('Project name is required')).toBeInTheDocument()
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd frontend && npm test -- CreateProjectModal.test --no-coverage
```

Expected: FAIL - Multiple tests fail due to missing state management and event handlers

- [ ] **Step 3: Implement form state and event handlers**

Replace `frontend/src/components/CreateProjectModal.jsx` with:

```javascript
import { useState } from 'react'
import ReactDOM from 'react-dom'

export default function CreateProjectModal({ isOpen, onClose, onProjectCreated }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  if (!isOpen) {
    return null
  }

  const handleNameChange = (e) => {
    setName(e.target.value)
    if (error) setError('')
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose()
    }
  }

  const handleCancel = () => {
    setName('')
    setError('')
    setSuccessMessage('')
    onClose()
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!name.trim()) {
      setError('Project name is required')
      return
    }

    // API call will be added in next task
    console.log('Submit with name:', name)
  }

  return ReactDOM.createPortal(
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={handleOverlayClick}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 id="modal-title" className="text-xl font-semibold text-gray-900">
            Create Project
          </h2>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          <div>
            <label htmlFor="projectName" className="block text-sm font-medium text-gray-700 mb-1">
              Project Name
            </label>
            <input
              id="projectName"
              type="text"
              placeholder="Enter project name"
              autoFocus
              value={name}
              onChange={handleNameChange}
              disabled={loading}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
            />
            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
            {successMessage && (
              <p className="mt-1 text-sm text-green-600">{successMessage}</p>
            )}
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex gap-2 justify-end">
          <button
            onClick={handleCancel}
            disabled={loading}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium text-sm transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg font-medium text-sm transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
cd frontend && npm test -- CreateProjectModal.test --no-coverage
```

Expected: PASS (all 10 tests passing)

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/CreateProjectModal.jsx frontend/src/components/__tests__/CreateProjectModal.test.jsx
git commit -m "feat: implement form state and event handlers for CreateProjectModal"
```

---

## Task 3: Implement API Integration and Success Flow

**Files:**
- Modify: `frontend/src/components/CreateProjectModal.jsx`
- Modify: `frontend/src/components/__tests__/CreateProjectModal.test.jsx`

- [ ] **Step 1: Write failing tests for API submission**

Add to `frontend/src/components/__tests__/CreateProjectModal.test.jsx`:

```javascript
// Mock fetch globally
global.fetch = jest.fn()

// Add these tests:

it('sends POST request to /projects endpoint with project name', async () => {
  global.fetch.mockResolvedValueOnce({
    ok: true,
    status: 201,
    json: async () => ({ id: 1, name: 'Test Project', description: null })
  })

  render(
    <CreateProjectModal isOpen={true} onClose={() => {}} onProjectCreated={() => {}} />
  )

  const input = screen.getByPlaceholderText('Enter project name')
  const createButton = screen.getByRole('button', { name: 'Create' })

  await userEvent.type(input, 'Test Project')
  fireEvent.click(createButton)

  await screen.findByText('Project created!')

  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining('/projects'),
    expect.objectContaining({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test Project', description: null })
    })
  )
})

it('shows success message after successful project creation', async () => {
  global.fetch.mockResolvedValueOnce({
    ok: true,
    status: 201,
    json: async () => ({ id: 1, name: 'Test Project', description: null })
  })

  render(
    <CreateProjectModal isOpen={true} onClose={() => {}} onProjectCreated={() => {}} />
  )

  const input = screen.getByPlaceholderText('Enter project name')
  const createButton = screen.getByRole('button', { name: 'Create' })

  await userEvent.type(input, 'Test Project')
  fireEvent.click(createButton)

  expect(await screen.findByText('Project created!')).toBeInTheDocument()
})

it('calls onProjectCreated callback with new project data', async () => {
  const onProjectCreated = jest.fn()
  const newProject = { id: 1, name: 'Test Project', description: null }

  global.fetch.mockResolvedValueOnce({
    ok: true,
    status: 201,
    json: async () => newProject
  })

  render(
    <CreateProjectModal isOpen={true} onClose={() => {}} onProjectCreated={onProjectCreated} />
  )

  const input = screen.getByPlaceholderText('Enter project name')
  const createButton = screen.getByRole('button', { name: 'Create' })

  await userEvent.type(input, 'Test Project')
  fireEvent.click(createButton)

  await screen.findByText('Project created!')

  expect(onProjectCreated).toHaveBeenCalledWith(newProject)
})

it('shows error message on network failure', async () => {
  global.fetch.mockResolvedValueOnce({
    ok: false,
    status: 500,
    json: async () => ({})
  })

  render(
    <CreateProjectModal isOpen={true} onClose={() => {}} onProjectCreated={() => {}} />
  )

  const input = screen.getByPlaceholderText('Enter project name')
  const createButton = screen.getByRole('button', { name: 'Create' })

  await userEvent.type(input, 'Test Project')
  fireEvent.click(createButton)

  expect(await screen.findByText('Error creating project')).toBeInTheDocument()
})

it('shows error message on fetch exception', async () => {
  global.fetch.mockRejectedValueOnce(new Error('Network error'))

  render(
    <CreateProjectModal isOpen={true} onClose={() => {}} onProjectCreated={() => {}} />
  )

  const input = screen.getByPlaceholderText('Enter project name')
  const createButton = screen.getByRole('button', { name: 'Create' })

  await userEvent.type(input, 'Test Project')
  fireEvent.click(createButton)

  expect(await screen.findByText('Error creating project')).toBeInTheDocument()
})

afterEach(() => {
  global.fetch.mockClear()
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd frontend && npm test -- CreateProjectModal.test --no-coverage
```

Expected: FAIL - Tests fail because API integration is not implemented

- [ ] **Step 3: Implement API integration**

Replace the `handleSubmit` function in `frontend/src/components/CreateProjectModal.jsx`:

```javascript
const handleSubmit = async (e) => {
  e.preventDefault()

  if (!name.trim()) {
    setError('Project name is required')
    return
  }

  setLoading(true)
  setError('')

  try {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000'
    const response = await fetch(`${apiUrl}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), description: null })
    })

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`)
    }

    const newProject = await response.json()
    setSuccessMessage('Project created!')
    
    // Call the parent callback
    onProjectCreated(newProject)

    // Close modal after 2 seconds
    setTimeout(() => {
      setName('')
      setSuccessMessage('')
      onClose()
    }, 2000)
  } catch (err) {
    console.error('Error creating project:', err)
    setError('Error creating project')
    setLoading(false)
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
cd frontend && npm test -- CreateProjectModal.test --no-coverage
```

Expected: PASS (all tests passing including API integration tests)

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/CreateProjectModal.jsx frontend/src/components/__tests__/CreateProjectModal.test.jsx
git commit -m "feat: implement API integration and success flow for CreateProjectModal"
```

---

## Task 4: Integrate Modal into App Component

**Files:**
- Modify: `frontend/src/App.jsx`

- [ ] **Step 1: Add modal state to App component**

Update `frontend/src/App.jsx` to add modal state and callback. Replace the entire function:

```javascript
export default function App() {
  const [projects, setProjects] = useState([])
  const [selectedProjectId, setSelectedProjectId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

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

  const handleCreateProjectClick = () => {
    setIsCreateModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsCreateModalOpen(false)
  }

  const handleProjectCreated = (newProject) => {
    // Update projects list with new project
    setProjects(prev => [...prev, newProject])
    // Set new project as active
    setSelectedProjectId(newProject.id)
  }

  return (
    <SelectedProjectProvider>
      <div className="flex h-screen bg-gray-50">
        <Sidebar
          projects={projects}
          selectedProjectId={selectedProjectId}
          onSelectProject={handleSelectProject}
          onAddProject={handleCreateProjectClick}
          loading={loading}
          error={error}
        />
        <MainContent
          selectedProjectId={selectedProjectId}
          projects={projects}
        />
        <CreateProjectModal
          isOpen={isCreateModalOpen}
          onClose={handleCloseModal}
          onProjectCreated={handleProjectCreated}
        />
      </div>
    </SelectedProjectProvider>
  )
}
```

- [ ] **Step 2: Import CreateProjectModal**

Add to the top of `frontend/src/App.jsx`:

```javascript
import CreateProjectModal from './components/CreateProjectModal'
```

- [ ] **Step 3: Run the app to verify modal is integrated**

```bash
cd frontend && npm run dev
```

Expected: App runs without errors, modal component is mounted

- [ ] **Step 4: Commit**

```bash
git add frontend/src/App.jsx
git commit -m "feat: integrate CreateProjectModal into App component"
```

---

## Task 5: Wire Up Sidebar Button

**Files:**
- Modify: `frontend/src/components/Sidebar.jsx`

- [ ] **Step 1: Update Sidebar to accept onAddProject prop**

Replace the Sidebar function signature in `frontend/src/components/Sidebar.jsx`:

```javascript
export default function Sidebar({
  projects,
  selectedProjectId,
  onSelectProject,
  onAddProject,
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
              No projects yet. Create a new one to get started.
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
          onClick={onAddProject}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
        >
          Add Project
        </button>
      </div>
    </aside>
  )
}
```

- [ ] **Step 2: Run the app to verify button works**

```bash
cd frontend && npm run dev
```

Expected: Clicking "Add Project" button opens the modal

- [ ] **Step 3: Commit**

```bash
git add frontend/src/components/Sidebar.jsx
git commit -m "feat: wire up Add Project button to open modal"
```

---

## Task 6: Manual Testing

**Files:**
- None (testing only)

- [ ] **Step 1: Start both backend and frontend**

```bash
# Terminal 1 - Backend
cd backend && python -m uvicorn app.main:app --reload --port 8000

# Terminal 2 - Frontend
cd frontend && npm run dev
```

- [ ] **Step 2: Test the golden path**

1. Visit http://localhost:5173
2. Click "Add Project" button
3. Type a project name (e.g., "Test Project")
4. Click "Create"
5. Verify: Success message appears
6. Verify: Modal closes after 2 seconds
7. Verify: New project appears in the sidebar
8. Verify: New project is automatically selected

- [ ] **Step 3: Test validation error**

1. Click "Add Project" again
2. Leave name empty
3. Click "Create"
4. Verify: "Project name is required" error appears below input

- [ ] **Step 4: Test cancel**

1. Click "Add Project" again
2. Type a name
3. Click "Cancel"
4. Verify: Modal closes without creating project

- [ ] **Step 5: Test overlay click to close**

1. Click "Add Project" again
2. Click outside the modal (on the overlay)
3. Verify: Modal closes

- [ ] **Step 6: Test Escape key**

1. Click "Add Project" again
2. Press Escape key
3. Verify: Modal closes

- [ ] **Step 7: Commit final state**

```bash
git add -A && git commit -m "test: verify CreateProjectModal works end-to-end"
```

---

## Summary

This plan implements the complete CreateProjectModal feature with:
- ✅ Modal component with form validation
- ✅ Inline error messages for empty name
- ✅ API integration with proper error handling
- ✅ Success confirmation message (2-second display)
- ✅ Auto-close modal after success
- ✅ State synchronization (projects list + active project)
- ✅ Full event handling (overlay click, Escape key, Cancel button)
- ✅ Comprehensive tests for all functionality

Total estimated time: 1-2 hours for complete implementation with all tests.
