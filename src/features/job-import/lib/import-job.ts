import { createUserJobState } from '@/shared/api'
import type { ApiUserJobState } from '@/shared/api'
import { emitImportEvent } from './events'
import type { EditableImportedJob } from '../model/types'

export async function importJob(
  token: string,
  data: EditableImportedJob,
): Promise<ApiUserJobState> {
  const response = await createUserJobState(token, {
    company_name: data.company,
    job_title: data.title,
    status: data.status,
    source_url: data.sourceUrl || undefined,
    location: data.location || undefined,
    salary: data.salary || undefined,
  })

  emitImportEvent('import_completed', {
    company: data.company,
  })

  return response
}
