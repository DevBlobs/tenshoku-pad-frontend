import type { ParsedJobDTO } from '@/features/job-import/model/types'

const API_BASE = import.meta.env.VITE_API_BASE_URL

if (!API_BASE) {
  throw new Error('VITE_API_BASE_URL environment variable is not set')
}

export async function parseJobUrl(token: string, url: string): Promise<ParsedJobDTO> {
  const res = await fetch(`${API_BASE}/api/v1/jobs/import`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ url }),
  })

  if (!res.ok) {
    throw new Error(`Failed to parse job URL: ${res.status} ${res.statusText}`)
  }

  return res.json()
}
