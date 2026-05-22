const API_BASE = import.meta.env.VITE_API_BASE_URL

if (!API_BASE) {
  throw new Error('VITE_API_BASE_URL environment variable is not set')
}

export interface Job {
  id: string
  description: string | null
  [key: string]: unknown
}

export async function getJob(token: string, jobId: string): Promise<Job> {
  const res = await fetch(`${API_BASE}/api/v1/jobs/${jobId}`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })

  if (!res.ok) {
    throw new Error(`Failed to fetch job: ${res.status} ${res.statusText}`)
  }

  return res.json()
}

export interface PatchJobParams {
  company_name?: string
  job_title?: string
  source?: string
  source_url?: string
  location?: string
  description?: string
  salary?: string
}

export async function patchJob(
  token: string,
  jobId: string,
  params: PatchJobParams
): Promise<void> {
  const res = await fetch(`${API_BASE}/api/v1/jobs/${jobId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(params),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Unknown error' }))
    throw new Error(
      error.message || `Failed to update job: ${res.status} ${res.statusText}`
    )
  }
}
