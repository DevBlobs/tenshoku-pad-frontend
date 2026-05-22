import { Link } from 'react-router-dom'
import { Card } from '@/shared/ui/Card'
import { Select } from '@/shared/ui/Select'
import { useTranslation } from '@/shared/i18n'
import type { Application } from '../model/types'
import { getStatusColor, STATUS_OPTIONS, STATUS_LABEL_KEYS } from '../model/constants'
import styles from './ApplicationCard.module.css'

interface ApplicationCardProps {
  application: Application
  onStatusChange?: (id: string, status: Application['status']) => void
}

export function ApplicationCard({
  application,
  onStatusChange,
}: ApplicationCardProps) {
  const { t } = useTranslation()

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    e.stopPropagation()
    onStatusChange?.(application.id, e.target.value as Application['status'])
  }

  const handleSelectClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const translatedStatusOptions = STATUS_OPTIONS.map(o => ({
    value: o.value,
    label: t(STATUS_LABEL_KEYS[o.value]),
  }))

  return (
    <Link to={`/applications/${application.id}`} className={styles.rootLink}>
      <Card className={styles.root}>
        <div className={styles.info}>
          <span className={styles.company}>{application.company}</span>
          <span className={styles.position}>{application.position}</span>
        </div>

        <span
          className={styles.status}
          style={{
            backgroundColor: `${getStatusColor(application.status)}20`,
            color: getStatusColor(application.status),
          }}
        >
          {t(STATUS_LABEL_KEYS[application.status])}
        </span>

        {onStatusChange && (
          <div onClick={handleSelectClick}>
            <Select
              value={application.status}
              onChange={handleStatusChange}
              options={translatedStatusOptions}
              className={styles.select}
            />
          </div>
        )}
      </Card>
    </Link>
  )
}
