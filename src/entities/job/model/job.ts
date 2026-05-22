import type { JobStatus } from './workflow'

export interface JobListing {
  id: string
  company: string
  title: string
  location: string
  tags: string[]
  description: string
  salary?: string
  source: string
  sourceUrl: string
  status: JobStatus
}

export interface DiscoverJobsParams {
  q?: string
  remote?: boolean
  tags?: string[]
  locations?: string[]
  limit?: number
  offset?: number
}
