import ProjectNavItem from './ProjectNavItem'

export default function Sidebar({
  projects,
  selectedProjectId,
  onSelectProject,
  onAddProject,
  loading,
  error,
}) {
  return (
    <aside className="w-80 bg-white border-r border-gray-200 flex flex-col h-screen">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900">Projects</h2>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading && (
          <div className="flex items-center justify-center h-32">
            <p className="text-gray-500">Loading...</p>
          </div>
        )}

        {error && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {!loading && !error && projects.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500 text-sm">
              No projects yet. Create a new one to get started.
            </p>
          </div>
        )}

        {!loading && !error && projects.length > 0 && (
          <div className="space-y-2">
            {projects.map((project) => (
              <ProjectNavItem
                key={project.id}
                id={project.id}
                name={project.name}
                description={project.description}
                isSelected={selectedProjectId === project.id}
                onSelect={() => onSelectProject(project.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Add Project Button */}
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={onAddProject}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
        >
          Add Project
        </button>
      </div>
    </aside>
  )
}
