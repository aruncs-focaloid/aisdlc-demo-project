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
