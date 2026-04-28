export default function Sidebar({ projects, selectedProjectId, onSelectProject, loading, error }) {
  if (loading) {
    return <div>Loading</div>
  }

  if (error) {
    return <div>{error}</div>
  }

  return (
    <div>
      {projects.map((project) => (
        <div
          key={project.id}
          onClick={() => onSelectProject(project.id)}
          className={selectedProjectId === project.id ? 'bg-blue-500' : ''}
        >
          {project.name}
        </div>
      ))}
    </div>
  )
}
