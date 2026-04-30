import { useState } from 'react'
import { SelectedProjectContext } from './SelectedProjectContext.constants'

export function SelectedProjectProvider({ children }) {
  const [selectedProjectId, setSelectedProjectId] = useState(null)

  return (
    <SelectedProjectContext.Provider value={{ selectedProjectId, setSelectedProjectId }}>
      {children}
    </SelectedProjectContext.Provider>
  )
}
