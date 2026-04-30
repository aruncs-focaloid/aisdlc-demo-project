# Design: Edit and Delete Project Actions (US.FE.1.4)

**Date:** 2026-04-30  
**Feature:** US.FE.1.4: Edit and Delete Project Actions  
**Issue:** #8  
**Repository:** aruncs-focaloid/arun-test-project

---

## Overview

Users should be able to manage existing projects by editing their name/description and deleting them when no longer needed. This feature adds a three-dot menu icon to each project in the sidebar, providing quick access to rename and delete actions.

## User Requirements

- Edit a project's name and description
- Delete a project and all associated tasks
- Confirmation dialog prevents accidental deletion
- Intuitive UI that doesn't clutter the sidebar
- Smooth state management that reflects changes immediately

---

## Architecture

### Component Structure

```
App.jsx (state management for projects, selectedProjectId)
├── Sidebar.jsx
│   └── ProjectNavItem.jsx (NEW: three-dot menu + dropdown)
├── EditProjectModal.jsx (NEW: modal for editing name/description)
├── DeleteConfirmationDialog.jsx (NEW: lightweight confirmation)
└── MainContent.jsx (existing)
```

### Component Responsibilities

#### ProjectNavItem.jsx (Enhanced)
- Displays project name and description
- Shows three-dot menu icon on hover
- Dropdown menu with "Rename" and "Delete" options
- Passes `onRename` and `onDelete` callbacks up to parent

**Props:**
- `id`: Project ID (required)
- `name`: Project name (required)
- `description`: Project description (optional)
- `isSelected`: Whether project is currently selected
- `onSelect`: Callback when project is selected
- `onRename`: Callback when "Rename" is clicked (receives id)
- `onDelete`: Callback when "Delete" is clicked (receives id)

#### EditProjectModal.jsx (New)
Similar structure to CreateProjectModal, but for editing:
- Header: "Edit Project" (not "Create Project")
- Two fields: name (required), description (optional)
- Shows the current project's existing values
- Submit button says "Save" (not "Create")
- On success: Shows "Project updated!" message, closes after 2 seconds
- On error: Shows error message, allows retry
- Reuses CreateProjectModal's patterns for consistency (portal, form validation, success flow)

**Props:**
- `isOpen`: Boolean to control modal visibility
- `projectId`: ID of project being edited (required when editing)
- `initialName`: Current project name
- `initialDescription`: Current project description
- `onClose`: Callback to close modal
- `onProjectUpdated`: Callback when update succeeds (receives updated project)

#### DeleteConfirmationDialog.jsx (New)
Lightweight confirmation overlay (NOT a full modal):
- Title: "Delete Project?"
- Message: "Are you sure? This will delete the project and all its tasks. This action cannot be undone."
- Two buttons: Cancel, Delete
- Delete button is red to indicate destructive action
- Shows loading state while deleting
- Shows error message if delete fails

**Props:**
- `isOpen`: Boolean to control visibility
- `projectName`: Name of project being deleted (for context in message)
- `projectId`: ID of project to delete
- `onClose`: Callback to close dialog
- `onConfirm`: Callback when user confirms deletion (receives projectId)

#### App.jsx (Enhanced)
New handlers and state updates:

**New Handlers:**
- `handleEditProject(projectId)`: Opens EditProjectModal with project details
- `handleUpdateProject(updatedProject)`: Updates projects list after successful PATCH
- `handleDeleteProject(projectId)`: Opens DeleteConfirmationDialog
- `handleConfirmDelete(projectId)`: Calls DELETE API and handles response

**State Updates:**
- `handleUpdateProject`: Find project by ID in state, replace with updated data
- `handleConfirmDelete`:
  - Remove deleted project from projects list
  - If deleted project was selectedProjectId, set selectedProjectId to null
  - Show success message and close dialog

---

## Data Flow

### Edit Project Flow

```
1. User clicks three-dot menu on project
2. Selects "Rename" option
3. onRename callback → handleEditProject(projectId)
4. App looks up project details and opens EditProjectModal with initial values
5. User edits name/description and clicks "Save"
6. EditProjectModal makes PATCH /projects/{id} request
7. On success: calls onProjectUpdated callback
8. handleUpdateProject updates projects list in App state
9. Modal shows "Project updated!" and closes after 2 seconds
10. UI reflects changes immediately
```

### Delete Project Flow

```
1. User clicks three-dot menu on project
2. Selects "Delete" option
3. onDelete callback → handleDeleteProject(projectId)
4. App opens DeleteConfirmationDialog with project name
5. User clicks "Delete" to confirm
6. onConfirm callback → handleConfirmDelete(projectId)
7. App makes DELETE /projects/{id} request
8. On success:
   - Remove project from projects list
   - If it was the active project, reset selectedProjectId to null
   - Close dialog
9. UI updates to remove project from sidebar
10. If it was active, MainContent shows welcome/empty state
```

---

## API Integration

### PATCH /projects/{id}
**Request Body:**
```json
{
  "name": "New Project Name",
  "description": "Optional new description"
}
```

**Response:**
```json
{
  "id": 1,
  "name": "New Project Name",
  "description": "Optional new description",
  "created_at": "2026-04-30T10:00:00",
  "updated_at": "2026-04-30T11:00:00"
}
```

**Error Handling:**
- 404: Project not found → Show "Project not found"
- 422: Validation error → Show "At least one field must be provided"
- Network error → Show "Failed to update project"

### DELETE /projects/{id}
**Response:** 204 No Content on success

**Error Handling:**
- 404: Project not found → Show "Project not found"
- Network error → Show "Failed to delete project"

---

## Error Handling

### Edit Modal Errors
- Display error message inside modal (red text, role="alert")
- Allow user to retry by editing and clicking Save again
- Clear error when user starts typing in any field

### Delete Confirmation Errors
- Display error message inside dialog
- Allow user to retry by clicking Delete again
- Cancel button still available

### Network/API Errors
- Show user-friendly messages (not raw error codes)
- Include retry option
- Log detailed errors to console for debugging

---

## State Transitions

### Edit Project
1. Modal Closed → User clicks menu → Modal Open (with project data loaded)
2. Modal Open → User clicks Save → Loading state
3. Loading → API success → Show success message → Auto-close after 2s
4. Loading → API error → Show error, stay open for retry

### Delete Project
1. Dialog Closed → User clicks menu → Dialog Open
2. Dialog Open → User clicks Delete → Loading state
3. Loading → API success → Close dialog, update app state
4. Loading → API error → Show error, stay open for retry

---

## Edge Cases & Validation

### Edit Project
- Empty name not allowed (validation on submit, not on blur)
- Trimmed value required (not just whitespace)
- Description can be empty or null
- Max length validation handled by backend (255 chars for name, 1000 for description)

### Delete Project
- Cannot delete if no longer exists (404 from API)
- If user deletes the currently selected project, reset view to welcome/empty state
- Cascading delete of tasks handled by backend

---

## Styling & UX

### Three-Dot Menu Icon
- Hidden by default, visible on ProjectNavItem hover
- Positioned at the right edge of the project item
- Subtle gray color, darkens on hover
- No padding/border, clean appearance

### Dropdown Menu
- Appears below three-dot icon
- Two items: "Rename" and "Delete"
- "Delete" item colored red to indicate destructive action
- Closes when user clicks outside (standard dropdown behavior)

### Modal/Dialog Appearance
- EditProjectModal: Consistent with CreateProjectModal styling
- DeleteConfirmationDialog: Simpler than full modal, but clear and prominent
- Both: Use consistent button styling (blue for primary, gray for secondary)

---

## Testing Strategy

### Unit Tests
- ProjectNavItem: Menu icon renders on hover, dropdown clicks trigger callbacks
- EditProjectModal: Form validation, submit calls correct callback with trimmed values
- DeleteConfirmationDialog: Confirm button triggers callback, cancel closes dialog

### Integration Tests
- App state updates correctly after edit (project list reflects changes)
- App state updates correctly after delete (project removed, active project reset if needed)
- Modal/dialog error states show messages and allow retry

### E2E Tests (if available)
- Complete flow: Edit project name, see changes in sidebar
- Complete flow: Delete project, see it removed from sidebar
- Deletion of active project resets view

---

## Implementation Order

1. **ProjectNavItem.jsx**: Add three-dot menu and dropdown component
2. **EditProjectModal.jsx**: Create new modal (base on CreateProjectModal)
3. **DeleteConfirmationDialog.jsx**: Create new confirmation dialog
4. **App.jsx**: Add handlers and integrate new components
5. **Testing**: Add unit and integration tests for new functionality
6. **Manual testing**: Test flows in browser

---

## Success Criteria

- ✓ Three-dot menu appears on hover next to project names
- ✓ Rename modal opens with current values pre-populated
- ✓ Edit saves to backend and updates sidebar
- ✓ Delete confirmation dialog prevents accidental deletion
- ✓ Delete removes project from sidebar and resets active project if needed
- ✓ Error messages display and allow retry
- ✓ All new components follow existing code patterns and styling
- ✓ Tests pass for new components and App integration

---

## Future Enhancements (Out of Scope)

- Inline editing without modal
- Bulk edit/delete for multiple projects
- Undo/redo functionality
- Project archival instead of permanent deletion
- Edit history/audit trail

