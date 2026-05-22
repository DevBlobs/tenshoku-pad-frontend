import type { ApplicationStatus } from './types'

export const STATUS_OPTIONS: Array<{ value: ApplicationStatus; label: string }> = [
  { value: 'Interested', label: 'Interested' },
  { value: 'Applied', label: 'Applied' },
  { value: 'Interview', label: 'Interview' },
  { value: 'Offer', label: 'Offer' },
  { value: 'Rejected', label: 'Rejected' },
]

export const STATUS_COLORS: Record<ApplicationStatus, string> = {
  Ignored: '#6b7280',
  Interested: '#8b5cf6',
  Applied: '#3b82f6',
  Interview: '#f59e0b',
  Offer: '#10b981',
  Rejected: '#ef4444',
}

export function getStatusColor(status: ApplicationStatus): string {
  return STATUS_COLORS[status]
}

export const STATUS_LABEL_KEYS: Record<ApplicationStatus, string> = {
  Interested: 'entities.application.statuses.interested',
  Applied: 'entities.application.statuses.applied',
  Interview: 'entities.application.statuses.interview',
  Offer: 'entities.application.statuses.offer',
  Rejected: 'entities.application.statuses.rejected',
  Ignored: 'entities.application.statuses.remove',
}
