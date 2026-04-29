import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import App from '../App'

// Mock fetch globally
globalThis.fetch = vi.fn()

describe('App', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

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

  it('should use VITE_API_URL environment variable when set', async () => {
    const customApiUrl = 'http://custom-api.example.com:3000'
    const originalEnv = import.meta.env.VITE_API_URL

    try {
      import.meta.env.VITE_API_URL = customApiUrl

      const mockProjects = [
        { id: 1, name: 'Project A', description: 'Description A' },
      ]

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockProjects,
      })

      render(<App />)

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledWith(`${customApiUrl}/projects`)
      })
    } finally {
      import.meta.env.VITE_API_URL = originalEnv
    }
  })
})
