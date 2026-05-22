export type JobStatus =
  | 'new'
  | 'ignored'
  | 'interested'
  | 'applied'
  | 'interviewing'
  | 'offer'
  | 'rejected'
  | 'withdrawn'

export interface JobStateResponse {
  jobId: string
  status: JobStatus
  updatedAt: string
  availableTransitions: string[]
}
