# Project List Rendering Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fetch projects from the backend API and render them in a left sidebar with loading and error states.

**Architecture:** Simple MVP approach with all logic in App.jsx using React hooks (useState, useEffect) and native fetch API. ProjectNavItem is a presentational component that receives id and name as props. Three UI states handled: loading (show text), success (show projects), error (show error message).

**Tech Stack:** React 19, Vite, Tailwind CSS, Vitest + React Testing Library (for tests)

---

## File Structure

```
frontend/
  ├── .env.local (CREATE) - Environment configuration
  ├── src/
  │   ├── App.jsx (MODIFY) - Add fetch, state, and sidebar rendering
  │   ├── App.test.jsx (CREATE) - Tests for fetch and UI states
  │   ├── components/
  │   │   ├── ProjectNavItem.jsx (CREATE) - Simple project list item
  │   │   └── ProjectNavItem.test.jsx (CREATE) - Component tests
```

---

## Task 1: Environment Configuration

**Files:**
- Create: `frontend/.env.local`

- [ ] **Step 1: Create .env.local file**

Create `frontend/.env.local` with:
```
VITE_API_URL=http://localhost:8000
```

- [ ] **Step 2: Verify Vite recognizes the environment variable**

Run:
```bash
cd frontend
npm run dev
```

In browser console, run:
```javascript
console.log(import.meta.env.VITE_API_URL)
```

Expected output: `http://localhost:8000`

- [ ] **Step 3: Stop dev server**

Press Ctrl+C to stop.

---

## Task 2: Create ProjectNavItem Component

**Files:**
- Create: `frontend/src/components/ProjectNavItem.jsx`
- Create: `frontend/src/components/ProjectNavItem.test.jsx`

- [ ] **Step 1: Write the failing test**

Create `frontend/src/components/ProjectNavItem.test.jsx`:

```javascript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ProjectNavItem from './ProjectNavItem';

describe('ProjectNavItem', () => {
  it('renders project name', () => {
    render(<ProjectNavItem id={1} name="My Project" description="A test project" />);
    expect(screen.getByText('My Project')).toBeInTheDocument();
  });

  it('renders only name without description', () => {
    render(<ProjectNavItem id={1} name="My Project" description={null} />);
    expect(screen.getByText('My Project')).toBeInTheDocument();
  });

  it('accepts id prop', () => {
    const { container } = render(
      <ProjectNavItem id={42} name="Project" description={null} />
    );
    // Test that component renders without error with id prop
    expect(container.querySelector('li')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd frontend
npm test -- src/components/ProjectNavItem.test.jsx
```

Expected: FAIL - "ProjectNavItem" is not exported from the module

- [ ] **Step 3: Write minimal component implementation**

Create `frontend/src/components/ProjectNavItem.jsx`:

```javascript
export default function ProjectNavItem({ id, name, description }) {
  return (
    <li className="px-4 py-2 hover:bg-gray-100">
      {name}
    </li>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- src/components/ProjectNavItem.test.jsx
```

Expected: PASS - All tests pass

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/ProjectNavItem.jsx frontend/src/components/ProjectNavItem.test.jsx
git commit -m "feat: add ProjectNavItem component for displaying projects in sidebar"
```

---

## Task 3: Add State Management to App Component

**Files:**
- Modify: `frontend/src/App.jsx`
- Create: `frontend/src/App.test.jsx`

- [ ] **Step 1: Write failing tests for state management**

Create `frontend/src/App.test.jsx`:

```javascript
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import App from './App';

// Mock fetch
global.fetch = vi.fn();

describe('App Component - State Management', () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  it('initializes with loading state', () => {
    fetch.mockImplementation(() =>
      new Promise(() => {}) // Never resolves
    );
    render(<App />);
    expect(screen.getByText('Loading projects...')).toBeInTheDocument();
  });

  it('initializes projects as empty array', () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => [],
    });
    render(<App />);
    // After load, no error should be visible
    expect(screen.queryByText('Failed to load projects')).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- src/App.test.jsx
```

Expected: FAIL - "Loading projects..." text not found

- [ ] **Step 3: Update App.jsx with state hooks**

Replace `frontend/src/App.jsx` with:

```javascript
import { useState, useEffect } from 'react';
import ProjectNavItem from './components/ProjectNavItem';

export default function App() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // TODO: Implement fetch logic in next task
  }, []);

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <nav className="w-64 bg-white border-r border-gray-200 p-4">
        <h2 className="text-lg font-semibold mb-4">Projects</h2>
        
        {loading && <p className="text-gray-600">Loading projects...</p>}
        
        {error && !loading && (
          <p className="text-red-600">{error}</p>
        )}
        
        {!loading && !error && projects.length > 0 && (
          <ul className="space-y-2">
            {projects.map((project) => (
              <ProjectNavItem
                key={project.id}
                id={project.id}
                name={project.name}
                description={project.description}
              />
            ))}
          </ul>
        )}
        
        {!loading && !error && projects.length === 0 && (
          <p className="text-gray-500">No projects found</p>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <h1 className="text-4xl font-bold text-blue-600">
          Vite + React + Tailwind
        </h1>
      </main>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- src/App.test.jsx
```

Expected: PASS - Loading state test passes

- [ ] **Step 5: Commit**

```bash
git add frontend/src/App.jsx frontend/src/App.test.jsx
git commit -m "feat: add state management and sidebar layout to App component

- Add useState for projects, loading, error
- Create sidebar with conditional rendering
- Integrate ProjectNavItem component
- Render loading, error, and success states"
```

---

## Task 4: Implement Fetch Logic with useEffect

**Files:**
- Modify: `frontend/src/App.jsx`
- Modify: `frontend/src/App.test.jsx`

- [ ] **Step 1: Add test for successful fetch**

Add to `frontend/src/App.test.jsx`:

```javascript
it('fetches projects on mount and displays them', async () => {
  const mockProjects = [
    { id: 1, name: 'Project A', description: 'First project' },
    { id: 2, name: 'Project B', description: null },
  ];

  fetch.mockResolvedValue({
    ok: true,
    json: async () => mockProjects,
  });

  render(<App />);

  await waitFor(() => {
    expect(screen.getByText('Project A')).toBeInTheDocument();
    expect(screen.getByText('Project B')).toBeInTheDocument();
  });

  expect(fetch).toHaveBeenCalledWith(
    'http://localhost:8000/projects'
  );
});
```

- [ ] **Step 2: Add test for fetch error**

Add to `frontend/src/App.test.jsx`:

```javascript
it('handles fetch error gracefully', async () => {
  fetch.mockResolvedValue({
    ok: false,
    status: 500,
  });

  render(<App />);

  await waitFor(() => {
    expect(screen.getByText('Failed to load projects')).toBeInTheDocument();
  });
});

it('handles network error', async () => {
  fetch.mockRejectedValue(new Error('Network error'));

  render(<App />);

  await waitFor(() => {
    expect(screen.getByText('Failed to load projects')).toBeInTheDocument();
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

```bash
npm test -- src/App.test.jsx
```

Expected: FAIL - fetch logic not implemented

- [ ] **Step 4: Implement fetch logic in App.jsx**

Replace the `useEffect` in `frontend/src/App.jsx` with:

```javascript
useEffect(() => {
  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError(null);

      const url = `${import.meta.env.VITE_API_URL}/projects`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setProjects(data);
    } catch (err) {
      setError('Failed to load projects');
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  fetchProjects();
}, []);
```

- [ ] **Step 5: Run tests to verify they pass**

```bash
npm test -- src/App.test.jsx
```

Expected: PASS - All fetch tests pass

- [ ] **Step 6: Commit**

```bash
git add frontend/src/App.jsx frontend/src/App.test.jsx
git commit -m "feat: implement fetch logic for projects in useEffect

- Fetch from GET /projects endpoint
- Handle success (200 status) and errors
- Use environment variable for API URL
- Set loading state during fetch
- Clear projects and show error message on failure"
```

---

## Task 5: Verify UI States and Styling

**Files:**
- Modify: `frontend/src/App.jsx` (if styling adjustments needed)

- [ ] **Step 1: Run dev server and test manually**

```bash
cd frontend
npm run dev
```

Open browser to `http://localhost:5173`

- [ ] **Step 2: Test loading state**

Expected: See "Loading projects..." text in sidebar for a brief moment while fetch is in progress.

- [ ] **Step 3: Test success state (if backend is running)**

Prerequisites:
- Backend running at `http://localhost:8000`
- GET /projects endpoint returns valid data

Expected: ProjectNavItem components render with project names in sidebar.

- [ ] **Step 4: Test error state**

Stop the backend server and refresh the page.

Expected: See "Failed to load projects" error message in sidebar.

- [ ] **Step 5: Verify styling**

Check:
- Sidebar is on the left with white background
- Projects list is readable with hover effects
- Error text is red (`text-red-600`)
- Loading text is gray (`text-gray-600`)
- Main content area still displays on the right

- [ ] **Step 6: Commit**

```bash
git add frontend/src/App.jsx
git commit -m "style: verify sidebar styling with Tailwind CSS classes"
```

---

## Task 6: Run Full Test Suite

**Files:**
- No new files

- [ ] **Step 1: Run all tests**

```bash
cd frontend
npm test
```

Expected: All tests pass (ProjectNavItem.test.jsx and App.test.jsx)

- [ ] **Step 2: Run lint check**

```bash
npm run lint
```

Expected: No lint errors (fix any style issues if needed)

- [ ] **Step 3: Build for production**

```bash
npm run build
```

Expected: Build completes successfully with no errors

- [ ] **Step 4: Commit final state**

```bash
git add -A
git commit -m "test: verify all tests pass and build succeeds"
```

---

## Task 7: Documentation and Verification

**Files:**
- No new files (documentation is inline in code)

- [ ] **Step 1: Verify implementation against spec**

Checklist:
- ✓ Fetch happens on component mount via useEffect
- ✓ GET /projects endpoint called with VITE_API_URL base
- ✓ Loading state displayed as text "Loading projects..."
- ✓ Success state renders ProjectNavItem components with id and name
- ✓ Error state shows "Failed to load projects" text
- ✓ No external toast library (inline error text)
- ✓ Sidebar layout on left side of page
- ✓ Tailwind CSS used for styling
- ✓ Native fetch API used (no external dependencies)

- [ ] **Step 2: Final git log check**

```bash
git log --oneline -7
```

Expected: 7 commits from implementation (env setup through final verification)

- [ ] **Step 3: Open browser and do final manual test**

```bash
npm run dev
```

Navigate to `http://localhost:5173` and verify:
1. Sidebar displays on left
2. If backend is running, projects appear with correct names
3. If backend is down, error message appears
4. Loading text appears briefly during fetch

---

## Success Criteria

✅ All unit tests pass (ProjectNavItem + App)
✅ All integration tests pass (fetch mocking)
✅ Lint passes with no warnings
✅ Build succeeds
✅ Manual testing confirms all three UI states work (loading, success, error)
✅ Code follows existing Tailwind CSS conventions
✅ Commits are logical and well-documented
✅ Zero external UI library dependencies added
