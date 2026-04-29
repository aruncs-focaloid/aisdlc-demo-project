import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CreateProjectModal from '../components/CreateProjectModal'

describe('CreateProjectModal', () => {
  it('should render nothing when isOpen is false', () => {
    const { container } = render(
      <CreateProjectModal
        isOpen={false}
        onClose={() => {}}
        onProjectCreated={() => {}}
      />
    )

    expect(container.firstChild).toBeNull()
  })

  it('should render modal when isOpen is true', () => {
    render(
      <CreateProjectModal
        isOpen={true}
        onClose={() => {}}
        onProjectCreated={() => {}}
      />
    )

    expect(screen.getByText('Create Project')).toBeInTheDocument()
  })

  it('should render header with "Create Project" text', () => {
    render(
      <CreateProjectModal
        isOpen={true}
        onClose={() => {}}
        onProjectCreated={() => {}}
      />
    )

    const header = screen.getByText('Create Project')
    expect(header).toBeInTheDocument()
  })

  it('should render text input with placeholder "Enter project name"', () => {
    render(
      <CreateProjectModal
        isOpen={true}
        onClose={() => {}}
        onProjectCreated={() => {}}
      />
    )

    const input = screen.getByPlaceholderText('Enter project name')
    expect(input).toBeInTheDocument()
    expect(input).toHaveAttribute('type', 'text')
  })

  it('should render Cancel button', () => {
    render(
      <CreateProjectModal
        isOpen={true}
        onClose={() => {}}
        onProjectCreated={() => {}}
      />
    )

    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument()
  })

  it('should render Create button', () => {
    render(
      <CreateProjectModal
        isOpen={true}
        onClose={() => {}}
        onProjectCreated={() => {}}
      />
    )

    expect(screen.getByRole('button', { name: 'Create' })).toBeInTheDocument()
  })

  it('should call onClose when Cancel button is clicked', async () => {
    const user = userEvent.setup()
    const mockOnClose = vi.fn()

    render(
      <CreateProjectModal
        isOpen={true}
        onClose={mockOnClose}
        onProjectCreated={() => {}}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(mockOnClose).toHaveBeenCalled()
  })

  it('should have centered overlay layout with white modal box', () => {
    render(
      <CreateProjectModal
        isOpen={true}
        onClose={() => {}}
        onProjectCreated={() => {}}
      />
    )

    // Check for overlay (dark background covering the screen)
    const overlay = screen.getByTestId('modal-overlay')
    expect(overlay).toBeInTheDocument()
    expect(overlay).toHaveClass('fixed', 'inset-0', 'bg-black', 'bg-opacity-50')

    // Check for modal box (white centered box)
    const modalBox = screen.getByTestId('modal-box')
    expect(modalBox).toBeInTheDocument()
    expect(modalBox).toHaveClass('bg-white', 'rounded-lg', 'shadow-lg')
  })

  it('should auto-focus the input field when modal opens', () => {
    render(
      <CreateProjectModal
        isOpen={true}
        onClose={() => {}}
        onProjectCreated={() => {}}
      />
    )

    const input = screen.getByPlaceholderText('Enter project name')
    expect(input).toHaveFocus()
  })

  it('should render form section', () => {
    render(
      <CreateProjectModal
        isOpen={true}
        onClose={() => {}}
        onProjectCreated={() => {}}
      />
    )

    const input = screen.getByPlaceholderText('Enter project name')
    expect(input).toBeInTheDocument()
  })

  it('should render footer with both buttons', () => {
    render(
      <CreateProjectModal
        isOpen={true}
        onClose={() => {}}
        onProjectCreated={() => {}}
      />
    )

    const cancelBtn = screen.getByRole('button', { name: 'Cancel' })
    const createBtn = screen.getByRole('button', { name: 'Create' })

    expect(cancelBtn).toBeInTheDocument()
    expect(createBtn).toBeInTheDocument()
  })

  it('should render modal in a React portal at document.body', () => {
    const { container } = render(
      <CreateProjectModal
        isOpen={true}
        onClose={() => {}}
        onProjectCreated={() => {}}
      />
    )

    // When using createPortal, the modal content should be in document.body
    // but the container from render() will be empty
    expect(container.firstChild).toBeNull()

    // Modal should be findable in the DOM (rendered via portal)
    expect(screen.getByText('Create Project')).toBeInTheDocument()
  })
})
