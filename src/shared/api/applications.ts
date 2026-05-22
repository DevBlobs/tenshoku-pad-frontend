const API_BASE = import.meta.env.VITE_API_BASE_URL

if (!API_BASE) {
  throw new Error('VITE_API_BASE_URL environment variable is not set')
}

export type ApiApplicationStatus = 'applied' | 'interviewing' | 'offer' | 'rejected' | 'withdrawn'

export interface ApiApplication {
  id: string
  company_name: string
  status: ApiApplicationStatus
  encrypted_data: string
  encrypted_dek: string
  created_at: string
}

export interface ApplicationCreateRequest {
  company_name: string
  status: ApiApplicationStatus
  encrypted_data: string
  encrypted_dek: string
}

export interface ApplicationCreateResponse {
  id: string
  company_name: string
  status: ApiApplicationStatus
  created_at: string
}

export async function listApplications(token: string): Promise<ApiApplication[]> {
  const res = await fetch(`${API_BASE}/api/v1/applications`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })

  if (!res.ok) {
    throw new Error(`Failed to fetch applications: ${res.status} ${res.statusText}`)
  }

  return res.json()
}

export async function createApplication(
  token: string,
  request: ApplicationCreateRequest
): Promise<ApplicationCreateResponse> {
  const res = await fetch(`${API_BASE}/api/v1/applications`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(request),
  })

  if (!res.ok) {
    throw new Error(`Failed to create application: ${res.status} ${res.statusText}`)
  }

  return res.json()
}

export async function updateApplicationStatus(
  token: string,
  id: string,
  status: ApiApplicationStatus
): Promise<void> {
  const res = await fetch(`${API_BASE}/api/v1/applications/${id}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  })

  if (!res.ok) {
    throw new Error(`Failed to update application status: ${res.status} ${res.statusText}`)
  }
}

export async function updateApplication(
  token: string,
  id: string,
  request: Partial<ApplicationCreateRequest>
): Promise<void> {
  const res = await fetch(`${API_BASE}/api/v1/applications/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(request),
  })

  if (!res.ok) {
    throw new Error(`Failed to update application: ${res.status} ${res.statusText}`)
  }
}

export async function deleteApplication(token: string, id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/v1/applications/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!res.ok) {
    throw new Error(`Failed to delete application: ${res.status} ${res.statusText}`)
  }
}
