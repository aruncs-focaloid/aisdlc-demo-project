import { createContext, useState, useContext } from 'react'

export const SelectedProjectContext = createContext(null)

export function SelectedProjectProvider({ children }) {
  const [selectedProjectId, setSelectedProjectId] = useState(null)

  return (
    <SelectedProjectContext.Provider value={{ selectedProjectId, setSelectedProjectId }}>
      {children}
    </SelectedProjectContext.Provider>
  )
}

export function useSelectedProject() {
  const context = useContext(SelectedProjectContext)
  if (!context) {
    throw new Error('useSelectedProject must be used within SelectedProjectProvider')
  }
  return context
}
