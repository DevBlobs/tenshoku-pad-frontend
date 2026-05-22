export type ApplicationStatus = 'Ignored' | 'Interested' | 'Applied' | 'Interview' | 'Offer' | 'Rejected'

export interface Application {
  id: string
  company: string
  position: string
  status: ApplicationStatus
  salary?: string
  date?: string
  url?: string
  source?: string
  sourceUrl?: string
  location?: string
  description?: string
  resumeUrl?: string
  coverLetterUrl?: string
  jobId?: string
}
