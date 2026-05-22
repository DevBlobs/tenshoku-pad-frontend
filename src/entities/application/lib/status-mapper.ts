import type { ApplicationStatus } from '../model/types'

export type ApiApplicationStatus = 'applied' | 'interviewing' | 'offer' | 'rejected' | 'withdrawn'

export type ApiUserJobStateStatus =
  | 'ignored'
  | 'interested'
  | 'applied'
  | 'interviewing'
  | 'offer'
  | 'rejected'
  | 'withdrawn'

export function fromApiStatus(status: ApiUserJobStateStatus): ApplicationStatus {
  const statusMap: Record<ApiUserJobStateStatus, ApplicationStatus> = {
    ignored: 'Ignored',
    interested: 'Interested',
    applied: 'Applied',
    interviewing: 'Interview',
    offer: 'Offer',
    rejected: 'Rejected',
    withdrawn: 'Rejected',
  }
  return statusMap[status] || 'Applied'
}

export function toApiStatus(status: ApplicationStatus): ApiApplicationStatus {
  const statusMap: Record<ApplicationStatus, ApiApplicationStatus> = {
    Ignored: 'applied',
    Interested: 'applied',
    Applied: 'applied',
    Interview: 'interviewing',
    Offer: 'offer',
    Rejected: 'rejected',
  }
  return statusMap[status] || 'applied'
}

export function toUserJobStateApiStatus(status: ApplicationStatus): ApiUserJobStateStatus {
  const statusMap: Record<ApplicationStatus, ApiUserJobStateStatus> = {
    Ignored: 'ignored',
    Interested: 'interested',
    Applied: 'applied',
    Interview: 'interviewing',
    Offer: 'offer',
    Rejected: 'rejected',
  }
  return statusMap[status] || 'applied'
}
