export default function MainContent({ selectedProjectId, projects }) {
  const selectedProject = projects.find((p) => p.id === selectedProjectId)

  return (
    <main className="flex-1 bg-gray-50 p-8 overflow-auto">
      <div className="max-w-4xl mx-auto">
        {!selectedProjectId ? (
          <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
            <p className="text-gray-600 text-lg">
              Select a project from the sidebar to view its tasks.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {selectedProject?.name}
            </h1>
            {selectedProject?.description && (
              <p className="text-gray-600 mb-6">{selectedProject.description}</p>
            )}
            <div className="bg-gray-100 rounded-lg p-8 text-center border-2 border-dashed border-gray-300">
              <p className="text-gray-600">
                Tasks for {selectedProject?.name} will load here.
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
