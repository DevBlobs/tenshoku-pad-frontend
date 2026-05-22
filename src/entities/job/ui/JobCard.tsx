import { Button } from '@/shared/ui/Button'
import { useTranslation } from '@/shared/i18n'
import type { JobListing } from '../model/job'
import type { JobStatus } from '../model/workflow'
import { isJobStatus } from '../lib/status'
import styles from './JobCard.module.css'

interface JobCardProps {
  job: JobListing
  onPreview?: (job: JobListing) => void
  onTransitionStatus?: (jobId: string, newStatus: JobStatus) => void
  isUpdating?: boolean
}

export function JobCard({ job, onPreview, onTransitionStatus, isUpdating }: JobCardProps) {
  const { t } = useTranslation()
  const isIgnored = isJobStatus(job, 'ignored')
  const isInterested = isJobStatus(job, 'interested')

  return (
    <div className={`${styles.root} ${isUpdating ? styles.ignoring : ''}`}>
      <div className={styles.company}>{job.company}</div>
      <div className={styles.title}>{job.title}</div>
      <div className={styles.location}>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
        {job.location}
      </div>
      <div className={styles.tags}>
        {job.tags.map((tag: string) => (
          <span key={tag} className={styles.tag}>
            {tag}
          </span>
        ))}
      </div>
      {job.description && (
        <div className={styles.description}>{job.description}</div>
      )}
      {job.salary && (
        <div className={styles.salary}>{job.salary}</div>
      )}
      <div className={styles.actions}>
        <Button
          variant="secondary"
          className={isUpdating || isIgnored ? styles.buttonIgnoring : ''}
          onClick={() => onTransitionStatus?.(job.id, 'ignored')}
          disabled={isUpdating || isIgnored}
        >
          {isUpdating ? t('entities.job.card.ignoring') : isIgnored ? t('entities.job.card.ignored') : t('entities.job.card.ignore')}
        </Button>
        <Button
          variant="secondary"
          className={`${styles.buttonInterested} ${isInterested ? styles.buttonInterestedActive : ''}`}
          onClick={() => onTransitionStatus?.(job.id, 'interested')}
          disabled={isUpdating || isInterested}
        >
          {isUpdating ? t('entities.job.card.saving') : t('entities.job.card.interested')}
        </Button>
        <Button
          variant="secondary"
          onClick={() => onPreview?.(job)}
        >
          {t('entities.job.card.preview')}
        </Button>
      </div>
    </div>
  )
}
