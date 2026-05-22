import type { JobListing, DiscoverJobsParams } from '../model/job'
import type { JobStateResponse, JobStatus } from '@/entities/job'

const API_BASE = import.meta.env.VITE_API_BASE_URL

if (!API_BASE) {
  throw new Error('VITE_API_BASE_URL environment variable is not set')
}

export async function discoverJobs(
  token: string,
  params?: DiscoverJobsParams
): Promise<JobListing[]> {
  const searchParams = new URLSearchParams()

  if (params?.q) {
    searchParams.append('q', params.q)
  }

  if (params?.remote === true) {
    searchParams.append('remote', 'true')
  }

  if (params?.tags && params.tags.length > 0) {
    searchParams.append('tags', params.tags.join(','))
  }

  if (params?.locations && params.locations.length > 0) {
    searchParams.append('locations', params.locations.join(','))
  }

  if (params?.limit) {
    searchParams.append('limit', String(params.limit))
  }

  if (params?.offset) {
    searchParams.append('offset', String(params.offset))
  }

  const queryString = searchParams.toString()
  const url = `${API_BASE}/api/v1/jobs/discover${queryString ? `?${queryString}` : ''}`

  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('unauthenticated')
    }
    const error = await res.json().catch(() => ({ message: 'Unknown error' }))
    throw new Error(error.message || `Failed to search jobs: ${res.status} ${res.statusText}`)
  }

  return res.json()
}

export async function updateJobState(
  token: string,
  jobId: string,
  status: JobStatus
): Promise<JobStateResponse> {
  const res = await fetch(`${API_BASE}/api/v1/jobs/${jobId}/state`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  })

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('unauthenticated')
    }
    throw new Error(`Failed to update job state: ${res.status} ${res.statusText}`)
  }

  return res.json()
}
