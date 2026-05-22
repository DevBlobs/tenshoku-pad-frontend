import { Modal } from '@/shared/ui/Modal/Modal'
import { Button } from '@/shared/ui/Button/Button'
import { useTranslation } from '@/shared/i18n'
import type { JobListing } from '@/entities/job/model/job'
import type { JobStatus } from '@/entities/job/model/workflow'
import { isJobStatus } from '@/entities/job/lib/status'
import styles from './JobPreviewModal.module.css'

interface JobPreviewModalProps {
  job: JobListing | null
  isOpen: boolean
  onClose: () => void
  onTransitionStatus?: (jobId: string, newStatus: JobStatus) => void
  isUpdating?: boolean
}

const MAX_DESCRIPTION_LENGTH = 50000

export function JobPreviewModal({ job, isOpen, onClose, onTransitionStatus, isUpdating }: JobPreviewModalProps) {
  const { t } = useTranslation()

  if (!job) {
    return null
  }

  const isIgnored = isJobStatus(job, 'ignored')
  const isInterested = isJobStatus(job, 'interested')

  // Truncate description if it's too long
  const description =
    job.description.length > MAX_DESCRIPTION_LENGTH
      ? job.description.slice(0, MAX_DESCRIPTION_LENGTH) + t('features.jobPreview.descriptionTruncated')
      : job.description

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className={styles.title} key={job.id}>
          <div className={styles.jobTitle}>{job.title}</div>
          <div className={styles.company}>{job.company}</div>
        </div>
      }
      footer={
        <div className={styles.footer}>
          <Button
            variant="secondary"
            className={`${isUpdating || isIgnored ? styles.buttonIgnoring : ''}`}
            onClick={() => {
              onTransitionStatus?.(job.id, 'ignored')
              onClose()
            }}
            disabled={isUpdating || isIgnored}
          >
            {isUpdating ? t('features.jobPreview.ignoring') : isIgnored ? t('features.jobPreview.ignored') : t('features.jobPreview.ignore')}
          </Button>
          <Button
            variant="secondary"
            className={styles.primaryButton}
            onClick={() => {
              onTransitionStatus?.(job.id, 'interested')
              onClose()
            }}
            disabled={isUpdating || isInterested}
          >
            {isUpdating ? t('features.jobPreview.saving') : t('features.jobPreview.interested')}
          </Button>
        </div>
      }
    >
      {/* key prop ensures atomic updates when switching between jobs */}
      <div key={job.id} className={styles.content}>
        <div className={styles.metadata}>
          {job.location && (
            <div className={styles.metadataItem}>
              <svg
                width="16"
                height="16"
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
              <span>{job.location}</span>
            </div>
          )}
          {job.salary && (
            <div className={styles.metadataItem}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />
                <path d="M12 18V6" />
              </svg>
              <span>{job.salary}</span>
            </div>
          )}
          {job.sourceUrl ? (
            <div className={styles.metadataItem}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
              <a
                href={job.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.sourceLink}
              >
                {job.source}
              </a>
            </div>
          ) : job.source ? (
            <div className={styles.metadataItem}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
              <span>{t('features.jobPreview.sourceLabel', { source: job.source })}</span>
            </div>
          ) : null}
        </div>

        {job.tags.length > 0 && (
          <div className={styles.tags}>
            {job.tags.map((tag) => (
              <span key={tag} className={styles.tag}>
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className={styles.description}>
          <h3 className={styles.descriptionTitle}>{t('features.jobPreview.descriptionTitle')}</h3>
          <div className={styles.descriptionText}>{description || t('features.jobPreview.noDescription')}</div>
        </div>
      </div>
    </Modal>
  )
}
