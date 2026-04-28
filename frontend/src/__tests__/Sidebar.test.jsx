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
