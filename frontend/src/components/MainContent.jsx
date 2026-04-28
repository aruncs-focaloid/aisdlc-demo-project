export default function MainContent({ selectedProjectId, projects }) {
  if (!selectedProjectId) {
    return <div>Select a project from the sidebar</div>
  }

  const project = projects.find((p) => p.id === selectedProjectId)

  return (
    <div>
      {project ? <h1>{project.name}</h1> : <p>Project not found</p>}
    </div>
  )
}
