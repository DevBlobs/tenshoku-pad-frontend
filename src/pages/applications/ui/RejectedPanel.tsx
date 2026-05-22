import { ApplicationCard, useApplications, type Application } from '@/entities/application'
import { useTranslation } from '@/shared/i18n'
import styles from './RejectedPanel.module.css'

interface RejectedPanelProps {
  applications: Application[]
  emptyKey: string
}

export function RejectedPanel({ applications, emptyKey }: RejectedPanelProps) {
  const { t } = useTranslation()
  const { updateStatus } = useApplications()

  if (applications.length === 0) {
    return (
      <div className={styles.empty}>
        {t(emptyKey)}
      </div>
    )
  }

  return (
    <div className={styles.grid}>
      {applications.map((application) => (
        <ApplicationCard
          key={application.id}
          application={application}
          onStatusChange={updateStatus}
        />
      ))}
    </div>
  )
}
