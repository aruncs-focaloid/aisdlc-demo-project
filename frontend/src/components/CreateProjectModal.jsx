import { useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'

export default function CreateProjectModal({ isOpen, onClose, onProjectCreated }) {
  const inputRef = useRef(null)

  // Auto-focus the input when modal opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  // Don't render anything if modal is closed
  if (!isOpen) {
    return null
  }

  return createPortal(
    <div data-testid="modal-overlay" className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div data-testid="modal-box" className="bg-white rounded-lg shadow-lg w-96 p-6">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Create Project</h2>
        </div>

        {/* Form Section */}
        <div className="mb-6">
          <input
            ref={inputRef}
            type="text"
            placeholder="Enter project name"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Footer with Buttons */}
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Create
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
