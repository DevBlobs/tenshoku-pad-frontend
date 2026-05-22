import { createContext, useContext } from 'react'
import type { Application } from './types'
import type { EditableImportedJob } from '@/features/job-import/model/types'

export type EditableJobField = 'position' | 'salary' | 'location' | 'company' | 'url' | 'description' | 'resumeUrl' | 'coverLetterUrl'

export interface ApplicationsContextType {
  applications: Application[]
  isLoading: boolean
  error: Error | null
  addApplication: (data: EditableImportedJob) => Promise<void>
  updateStatus: (id: string, status: Application['status']) => Promise<void>
  updateUrl: (id: string, url: string | undefined) => Promise<void>
  updateJobField: (id: string, field: EditableJobField, value: string | undefined) => Promise<void>
  updateDate: (id: string, date: string) => Promise<void>
  deleteApplication: (id: string) => Promise<void>
}

export const ApplicationsContext = createContext<ApplicationsContextType | undefined>(undefined)

export function useApplications() {
  const context = useContext(ApplicationsContext)
  if (context === undefined) {
    throw new Error('useApplications must be used within an ApplicationsProvider')
  }
  return context
}
