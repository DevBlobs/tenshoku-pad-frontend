import { clsx } from 'clsx'
import { useTranslation } from '@/shared/i18n'
import styles from './SavingStatus.module.css'

export type SavingStatusType = 'saving' | 'saved' | 'error' | 'idle'

interface SavingStatusProps {
  status: SavingStatusType
  errorMessage?: string
  onRetry?: () => void
}

export function SavingStatus({ status, errorMessage, onRetry }: SavingStatusProps) {
  const { t } = useTranslation()

  // Hide component when idle
  if (status === 'idle') {
    return null
  }

  return (
    <div className={clsx(styles.root, styles[status])}>
      {status === 'saving' && (
        <>
          <span className={styles.spinner} aria-hidden="true" />
          <span>{t('shared.savingStatus.saving')}</span>
        </>
      )}
      {status === 'saved' && (
        <>
          <span className={styles.check} aria-hidden="true">
            ✓
          </span>
          <span>{t('shared.savingStatus.saved')}</span>
        </>
      )}
      {status === 'error' && (
        <>
          <span className={styles.warning} aria-hidden="true">
            ⚠
          </span>
          <span>{errorMessage || t('shared.savingStatus.errorFallback')}</span>
          {onRetry && (
            <button
              type="button"
              className={styles.retry}
              onClick={onRetry}
              aria-label={t('shared.savingStatus.retryAriaLabel')}
            >
              {t('shared.savingStatus.retry')}
            </button>
          )}
        </>
      )}
    </div>
  )
}
