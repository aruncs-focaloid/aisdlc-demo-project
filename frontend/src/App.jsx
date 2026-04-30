import { useState, useEffect } from 'react'
import { SelectedProjectProvider } from './contexts/SelectedProjectContext'
import Sidebar from './components/Sidebar'
import MainContent from './components/MainContent'
import CreateProjectModal from './components/CreateProjectModal'
import './App.css'

export default function App() {
  const [projects, setProjects] = useState([])
  const [selectedProjectId, setSelectedProjectId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  const fetchProjects = async () => {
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

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProjects()
  }, [])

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
    setProjects((prev) => [...prev, newProject])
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
      </div>
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={handleCloseModal}
        onProjectCreated={handleProjectCreated}
      />
    </SelectedProjectProvider>
  )
}
