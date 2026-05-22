const API_BASE = import.meta.env.VITE_API_BASE_URL

if (!API_BASE) {
  throw new Error('VITE_API_BASE_URL environment variable is not set')
}

export type ApiUserJobStateStatus =
  | 'ignored'
  | 'interested'
  | 'applied'
  | 'interviewing'
  | 'offer'
  | 'rejected'
  | 'withdrawn'

export interface ApiUserJobState {
  id: string
  company_name: string
  job_id: string
  job_title: string
  job_title_normalized: string
  source: string
  source_url: string | null
  location: string | null
  salary: string | null
  description: string | null
  resume_url: string | null
  cover_letter_url: string | null
  status: ApiUserJobStateStatus
  encrypted_data: string | null
  encrypted_dek: string | null
  algorithm: string | null
  version: number
  applied_at: string | null
  created_at: string
  updated_at: string
}

export interface ListUserJobStatesParams {
  statuses?: string
  limit?: number
  offset?: number
}

export interface CreateUserJobStateRequest {
  company_name: string
  job_title: string
  status: ApiUserJobStateStatus
  source_url?: string
  location?: string
  salary?: string
  description?: string
  source?: string
  encrypted_data?: string
  encrypted_dek?: string
}

export async function createUserJobState(
  token: string,
  request: CreateUserJobStateRequest,
): Promise<ApiUserJobState> {
  const res = await fetch(`${API_BASE}/api/v1/user-job-states`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(request),
  })

  if (!res.ok) {
    throw new Error(`Failed to create user job state: ${res.status} ${res.statusText}`)
  }

  return res.json()
}

export async function getUserJobState(
  token: string,
  id: string,
): Promise<ApiUserJobState> {
  const res = await fetch(`${API_BASE}/api/v1/user-job-states/${id}`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })

  if (!res.ok) {
    throw new Error(`Failed to fetch user job state: ${res.status} ${res.statusText}`)
  }

  return res.json()
}

export async function listUserJobStates(
  token: string,
  params?: ListUserJobStatesParams
): Promise<ApiUserJobState[]> {
  const searchParams = new URLSearchParams()
  if (params?.statuses) searchParams.set('statuses', params.statuses)
  if (params?.limit) searchParams.set('limit', String(params.limit))
  if (params?.offset) searchParams.set('offset', String(params.offset))

  const query = searchParams.toString()
  const url = `${API_BASE}/api/v1/user-job-states${query ? `?${query}` : ''}`

  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })

  if (!res.ok) {
    throw new Error(`Failed to fetch user job states: ${res.status} ${res.statusText}`)
  }

  return res.json()
}

export async function deleteUserJobState(token: string, id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/v1/user-job-states/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!res.ok) {
    throw new Error(`Failed to delete user job state: ${res.status} ${res.statusText}`)
  }
}

export async function patchUserJobState(
  token: string,
  id: string,
  params: { applied_at?: string | null; resume_url?: string | null; cover_letter_url?: string | null; description?: string | null }
): Promise<void> {
  const res = await fetch(`${API_BASE}/api/v1/user-job-states/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(params),
  })

  if (!res.ok) {
    throw new Error(`Failed to update user job state: ${res.status} ${res.statusText}`)
  }
}
