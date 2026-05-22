import { useState, useEffect, type ReactNode } from 'react'
import { useAuth } from '@workos-inc/authkit-react'
import { useCrypto } from '@/shared/lib/crypto'
import {
  createUserJobState,
  patchJob,
  patchUserJobState,
  updateApplication as apiUpdateApplication,
  deleteUserJobState,
  listUserJobStates,
} from '@/shared/api'
import { updateJobState } from '@/entities/job'
import type { ApiUserJobState } from '@/shared/api'
import { toUserJobStateApiStatus, fromApiStatus } from '../lib/status-mapper'
import {
  encryptApplicationData,
  encryptDekWithPublicKey,
  generateDek,
  type ApplicationData
} from '@/shared/lib/crypto'
import type { Application } from './types'
import type { EditableJobField } from './use-applications'
import { mapApiUserJobStateToModel } from './application'
import type { EditableImportedJob } from '@/features/job-import/model/types'

import { ApplicationsContext } from './use-applications'

export function ApplicationsProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<Application[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const { getAccessToken } = useAuth()
  const { unlockedPrivateKey, publicKey } = useCrypto()

  useEffect(() => {
    async function loadApplications() {
      if (!unlockedPrivateKey) {
        setApplications([])
        setIsLoading(false)
        return
      }

      try {
        setIsLoading(true)
        const token = await getAccessToken()
        const apiStates = await listUserJobStates(token)

        const decrypted: Application[] = []
        const errors: Array<{ state: ApiUserJobState; error: unknown }> = []

        for (const state of apiStates) {
          try {
            const decryptedApp = await mapApiUserJobStateToModel(state, unlockedPrivateKey)
            decrypted.push(decryptedApp)
          } catch (err) {
            errors.push({ state, error: err })
          }
        }

        if (errors.length > 0) {
          console.warn(
            `${errors.length} job state(s) could not be decrypted due to corrupted encryption keys. ` +
            'These may have been encrypted with an older key format. Please recreate them.',
          )
        }

        setApplications(decrypted)
      } catch (err) {
        console.error('Failed to load job states:', err)
        setError(err instanceof Error ? err : new Error('Failed to load job states'))
      } finally {
        setIsLoading(false)
      }
    }

    loadApplications()
  }, [unlockedPrivateKey, getAccessToken])

  const addApplication = async (data: EditableImportedJob) => {
    try {
      const token = await getAccessToken()
      const response = await createUserJobState(token, {
        company_name: data.company,
        job_title: data.title,
        status: data.status,
        source_url: data.sourceUrl || undefined,
        location: data.location || undefined,
        salary: data.salary || undefined,
        description: data.description || undefined,
        source: data.source || undefined,
      })

      const newApp: Application = {
        id: response.id,
        company: response.company_name,
        position: response.job_title || data.title,
        status: fromApiStatus(response.status),
        salary: response.salary || data.salary || undefined,
        date: response.applied_at || undefined,
        url: response.source_url || data.sourceUrl || undefined,
        source: response.source || data.source || undefined,
        sourceUrl: response.source_url || undefined,
        location: response.location || data.location || undefined,
        description: response.description || data.description || undefined,
        jobId: response.job_id || undefined,
      }

      setApplications(prev => [newApp, ...prev])
    } catch (err) {
      console.error('Failed to add application:', err)
      throw err
    }
  }

  const updateStatus = async (id: string, status: Application['status']) => {
    const app = applications.find(a => a.id === id)
    if (!app?.jobId) {
      throw new Error('Cannot update status — missing job reference.')
    }

    try {
      const token = await getAccessToken()
      await updateJobState(token, app.jobId, toUserJobStateApiStatus(status))

      setApplications(prev =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      )
    } catch (err) {
      console.error('Failed to update status:', err)
      throw err
    }
  }


  const deleteApplication = async (id: string) => {
    try {
      const token = await getAccessToken()
      await deleteUserJobState(token, id)
      setApplications(prev => prev.filter((app) => app.id !== id))
    } catch (err) {
      console.error('Failed to delete application:', err)
      throw err
    }
  }

  const updateEncryptedFields = async (id: string, updates: Partial<ApplicationData>) => {
    if (!publicKey) throw new Error('Public key not available')
    const app = applications.find(a => a.id === id)
    if (!app) return

    try {
      const token = await getAccessToken()
      const dek = generateDek()

      const data: ApplicationData = {
        position: app.position,
        salary: app.salary,
        url: app.url,
        ...updates
      }

      const encrypted_data = await encryptApplicationData(data, dek)
      const encrypted_dek = await encryptDekWithPublicKey(dek, publicKey)

      await apiUpdateApplication(token, id, {
        encrypted_data,
        encrypted_dek
      })

      setApplications(prev =>
        prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
      )
    } catch (err) {
      console.error('Failed to update application data:', err)
      throw err
    }
  }

  const userJobStateFields: Partial<Record<EditableJobField, string>> = {
    resumeUrl: 'resume_url',
    coverLetterUrl: 'cover_letter_url',
    description: 'description',
  }

  const updateJobField = async (id: string, field: EditableJobField, value: string | undefined) => {
    const app = applications.find(a => a.id === id)
    if (!app?.jobId) {
      throw new Error('This application cannot be edited — missing job reference.')
    }

    const previousValue = app[field]
    setApplications(prev =>
      prev.map((a) => (a.id === id ? { ...a, [field]: value } : a))
    )

    try {
      const token = await getAccessToken()

      const userJobStateApiKey = userJobStateFields[field]
      if (userJobStateApiKey) {
        await patchUserJobState(token, id, { [userJobStateApiKey]: value ?? null })
      } else {
        const fieldToApiKey: Record<string, string> = {
          position: 'job_title',
          salary: 'salary',
          location: 'location',
          company: 'company_name',
          url: 'source_url',
          description: 'description',
        }
        await patchJob(token, app.jobId!, { [fieldToApiKey[field]]: value ?? '' })
      }
    } catch (err) {
      setApplications(prev =>
        prev.map((a) => (a.id === id ? { ...a, [field]: previousValue } : a))
      )
      console.error('Failed to update job field:', err)
      throw err
    }
  }

  const updateDate = async (id: string, date: string) => {
    const app = applications.find(a => a.id === id)
    if (!app) return

    const previousValue = app.date
    setApplications(prev =>
      prev.map((a) => (a.id === id ? { ...a, date } : a))
    )

    try {
      const token = await getAccessToken()
      await patchUserJobState(token, id, { applied_at: date })
    } catch (err) {
      setApplications(prev =>
        prev.map((a) => (a.id === id ? { ...a, date: previousValue } : a))
      )
      console.error('Failed to update date:', err)
      throw err
    }
  }

  return (
    <ApplicationsContext.Provider
      value={{
        applications,
        isLoading,
        error,
        addApplication,
        updateStatus,
        updateUrl: (id, url) => updateEncryptedFields(id, { url }),
        updateJobField,
        updateDate,
        deleteApplication,
      }}
    >
      {children}
    </ApplicationsContext.Provider>
  )
}
