import { Card } from '@/shared/ui/Card'
import { Select } from '@/shared/ui/Select'
import { getStatusColor, STATUS_OPTIONS, STATUS_LABEL_KEYS } from '@/entities/application'
import { useTranslation } from '@/shared/i18n'
import type { ApplicationStatus } from '@/entities/application'
import styles from './StatusSection.module.css'

interface StatusSectionProps {
  status: ApplicationStatus
  onStatusChange: (status: ApplicationStatus) => void
}

export function StatusSection({ status, onStatusChange }: StatusSectionProps) {
  const { t } = useTranslation()

  const translatedOptions = STATUS_OPTIONS.map((o) => ({
    value: o.value,
    label: t(STATUS_LABEL_KEYS[o.value]),
  }))

  return (
    <Card className={styles.card}>
      <span
        className={styles.badge}
        style={{
          backgroundColor: `${getStatusColor(status)}20`,
          color: getStatusColor(status),
        }}
      >
        {t(STATUS_LABEL_KEYS[status])}
      </span>
      <Select
        value={status}
        onChange={(e) => onStatusChange(e.target.value as ApplicationStatus)}
        options={translatedOptions}
        label={t('pages.applicationDetail.sections.changeStatus')}
      />
    </Card>
  )
}
