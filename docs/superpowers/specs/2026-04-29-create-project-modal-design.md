# CreateProjectModal Feature Design

**Issue:** US.FE.1.3 (#7)  
**Feature:** Enable users to define and create new projects directly from the UI  
**Date:** 2026-04-29

## Overview

A non-intrusive modal allows users to create new projects without disrupting their current workflow. The modal appears centered on the screen when the user clicks "Add Project" in the Sidebar, displays a form for entering the project name, and provides immediate feedback on success or validation errors.

## Component Structure

### CreateProjectModal Component
- **File:** `frontend/src/components/CreateProjectModal.jsx`
- **Props:**
  - `isOpen` (boolean) — Controls modal visibility
  - `onClose` (function) — Callback to close the modal
  - `onProjectCreated` (function) — Callback when project is successfully created; receives the new project object
- **Responsibility:** Render the modal UI, manage form state, handle submission, display validation/error messages

### Integration Points
- **Sidebar.jsx** — Passes "Add Project" button click handler to trigger modal
- **App.jsx** — Manages `isOpen` state and modal callbacks; updates global projects list and activeProjectId on success

## Form & Validation Flow

### User Journey
1. User clicks "Add Project" button in Sidebar
2. Modal opens with centered overlay and form visible
3. User enters project name in text input
4. User clicks "Create" or presses Enter
5. On success: Confirmation message displays, then modal auto-closes after 2 seconds
6. On validation error: Inline error message appears below name input
7. On network error: "Error creating project" message appears below name input
8. User can click Cancel button or click outside modal to close without saving

### Form Fields
- **Project Name Input**
  - Type: text
  - Placeholder: "Enter project name"
  - Required: Yes
  - Validation: Non-empty string
  - Error message: "Project name is required" (displayed inline below input)

### Buttons
- **Create Button**
  - Disabled during submission (shows "Creating..." text)
  - Submits the form
  - Color: Primary (blue-600, hover blue-700)
- **Cancel Button**
  - Closes the modal without saving
  - Color: Secondary (gray-400, hover gray-500)

## API Integration

**Endpoint:** POST `{VITE_API_URL}/projects`

**Request:**
```json
{
  "name": "string (non-empty)",
  "description": null
}
```

**Success Response (201 Created):**
```json
{
  "id": number,
  "name": "string",
  "description": null
}
```

**Error Handling:**
- **422 Validation Error** (empty name): Display inline "Project name is required"
- **Network Error / Other Status Codes:** Display inline "Error creating project"

## State Management

### Component-Level State (CreateProjectModal)
- `name` — Form input value
- `error` — Error message to display inline
- `loading` — Loading state for submission
- `successMessage` — Success message shown before closing

### App-Level Updates
When project creation succeeds:
```javascript
setProjects(prev => [...prev, newProject])
setActiveProjectId(newProject.id)
```

Close modal after 2-second delay showing success message.

## UI Specifications

### Modal Container
- Position: Fixed, centered in viewport
- Overlay: Dark background (rgba(0,0,0,0.5)) covering entire screen
- Modal box: White background, rounded corners (8px), shadow
- Width: 400px (responsive: 90% on mobile, max 400px)
- Dismiss on overlay click: Yes
- Dismiss on Escape key: Yes

### Form Layout
- Vertical flexbox layout
- Spacing: 16px between elements
- Input field: Full width, 40px height, border-gray-300, focus ring blue-500
- Error message: Below input, 12px font, color red-600
- Success message: Below input, 12px font, color green-600
- Buttons: Flex row at bottom, gap 8px

## Testing Strategy

### Unit Tests (CreateProjectModal.jsx)
- Form submission with valid name
- Form submission with empty name (shows error)
- API error handling (network failure)
- Modal closes on successful creation
- Modal closes on cancel button click
- Modal closes on overlay click
- Modal closes on Escape key

### Integration Tests (App.jsx)
- Clicking "Add Project" opens modal
- After successful creation, projects list updates
- After successful creation, new project becomes active
- Modal state syncs correctly with App state

## Implementation Notes

- Modal component should be portal-rendered to avoid z-index stacking issues
- Use React portals (ReactDOM.createPortal) to render modal at document body level
- Input focus management: Auto-focus name input when modal opens for better UX
- Success state: Show confirmation for 2 seconds before auto-closing modal
- Accessibility: ARIA attributes for overlay role, focus trap within modal
