import type { JobListing } from '../model/job'
import type { JobStatus } from '../model/workflow'

export function isJobStatus(job: JobListing, status: JobStatus): boolean {
  return job.status === status
}
