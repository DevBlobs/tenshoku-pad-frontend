const API_BASE = import.meta.env.VITE_API_BASE_URL

if (!API_BASE) {
  throw new Error('VITE_API_BASE_URL environment variable is not set')
}

export interface ApiNote {
  id: string
  user_job_state_id: string
  encrypted_data: string
  encrypted_dek: string
  algorithm: string
  version: number
  created_at: string
  updated_at: string
}

export async function getNotes(
  token: string,
  userJobStateId: string,
): Promise<ApiNote[]> {
  const res = await fetch(
    `${API_BASE}/api/v1/user-job-states/${userJobStateId}/notes`,
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    },
  )

  if (!res.ok) {
    throw new Error(`Failed to fetch notes: ${res.status} ${res.statusText}`)
  }

  return res.json()
}

export async function createNote(
  token: string,
  userJobStateId: string,
  params: { encrypted_data: string; encrypted_dek: string },
): Promise<ApiNote> {
  const res = await fetch(
    `${API_BASE}/api/v1/user-job-states/${userJobStateId}/notes`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(params),
    },
  )

  if (!res.ok) {
    throw new Error(`Failed to create note: ${res.status} ${res.statusText}`)
  }

  return res.json()
}

export async function updateNote(
  token: string,
  userJobStateId: string,
  noteId: string,
  params: { encrypted_data: string; encrypted_dek: string },
): Promise<void> {
  const res = await fetch(
    `${API_BASE}/api/v1/user-job-states/${userJobStateId}/notes/${noteId}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(params),
    },
  )

  if (!res.ok) {
    throw new Error(`Failed to update note: ${res.status} ${res.statusText}`)
  }
}
