import { useContext } from 'react'
import { SelectedProjectContext } from './SelectedProjectContext.constants'

export function useSelectedProject() {
  const context = useContext(SelectedProjectContext)
  if (!context) {
    throw new Error('useSelectedProject must be used within SelectedProjectProvider')
  }
  return context
}
