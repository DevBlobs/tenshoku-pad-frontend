const API_BASE = import.meta.env.VITE_API_BASE_URL

if (!API_BASE) {
  throw new Error('VITE_API_BASE_URL environment variable is not set')
}

export interface InterviewPreparationItem {
  id: string
  text: string
  completed: boolean
}

export interface InterviewPreparationSection {
  id: string
  title: string
  items: InterviewPreparationItem[]
}

export interface InterviewPreparation {
  sections: InterviewPreparationSection[]
}

export async function getInterviewPreparation(
  token: string,
  userJobStateId: string,
): Promise<InterviewPreparation> {
  const res = await fetch(
    `${API_BASE}/api/v1/user-job-states/${userJobStateId}/interview-preparation`,
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    },
  )

  if (!res.ok) {
    throw new Error(`Failed to fetch interview preparation: ${res.status} ${res.statusText}`)
  }

  return res.json()
}

export async function patchInterviewPreparationItem(
  token: string,
  userJobStateId: string,
  itemId: string,
  params: { completed: boolean },
): Promise<void> {
  const res = await fetch(
    `${API_BASE}/api/v1/user-job-states/${userJobStateId}/interview-preparation/items/${itemId}`,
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
    throw new Error(`Failed to update preparation item: ${res.status} ${res.statusText}`)
  }
}
