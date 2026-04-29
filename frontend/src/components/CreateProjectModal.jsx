import { useRef, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

export default function CreateProjectModal({ isOpen, onClose, onProjectCreated }) {
  const inputRef = useRef(null)
  const timeoutRef = useRef(null)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  // Reset form state when modal opens and auto-focus
  useEffect(() => {
    // eslint-disable react-hooks/set-state-in-effect
    if (isOpen) {
      setName('')
      setError('')
      setSuccessMessage('')
      setLoading(false)
      if (inputRef.current) {
        inputRef.current.focus()
      }
    }
    // eslint-enable react-hooks/set-state-in-effect
  }, [isOpen])

  // Cleanup timeout on unmount to prevent memory leak
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])


  // Handle input change
  const handleNameChange = (e) => {
    setName(e.target.value)
    // Clear error message when user starts typing
    if (error) {
      setError('')
    }
  }

  // Handle overlay click - close modal if clicking outside the modal box
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      handleCancel()
    }
  }

  // Handle Escape key press
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      handleCancel()
    }
  }

  // Cancel and close modal
  const handleCancel = () => {
    setName('')
    setError('')
    setLoading(false)
    setSuccessMessage('')
    onClose()
  }

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validation: check if name is empty
    if (!name.trim()) {
      setError('Project name is required')
      return
    }

    // Clear any previous errors
    setError('')
    setLoading(true)

    try {
      // Get API URL from environment variable with fallback
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000'

      // Make POST request to create project
      const response = await fetch(`${apiUrl}/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          description: null,
        }),
      })

      // Handle error responses
      if (!response.ok) {
        setError('Error creating project')
        setLoading(false)
        return
      }

      // Parse successful response
      const newProject = await response.json()

      // Call onProjectCreated callback with the new project
      onProjectCreated(newProject)

      // Show success message
      setSuccessMessage('Project created!')

      // Reset form state and close modal after 2 seconds
      timeoutRef.current = setTimeout(() => {
        setName('')
        setError('')
        setSuccessMessage('')
        setLoading(false)
        onClose()
      }, 2000)
    } catch {
      // Handle network or JSON parsing errors
      setError('Error creating project')
      setLoading(false)
    }
  }

  // Don't render anything if modal is closed
  if (!isOpen) {
    return null
  }

  return createPortal(
    <div
      data-testid="modal-overlay"
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center"
      onClick={handleOverlayClick}
      role="presentation"
    >
      <div data-testid="modal-box" className="bg-white rounded-lg shadow-lg w-96 p-6">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Create Project</h2>
        </div>

        {/* Form Section */}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="project-name" className="block text-sm font-medium text-gray-700 mb-1">
              Project Name
            </label>
            <input
              id="project-name"
              ref={inputRef}
              type="text"
              placeholder="Enter project name"
              value={name}
              onChange={handleNameChange}
              onKeyDown={handleKeyDown}
              disabled={loading}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div data-testid="error-message" className="mb-4 text-red-600 text-sm" role="alert">
              {error}
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div data-testid="success-message" className="mb-4 text-green-600 text-sm" role="alert">
              {successMessage}
            </div>
          )}

          {/* Footer with Buttons */}
          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:bg-blue-400 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  )
}
