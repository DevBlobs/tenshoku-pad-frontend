import { ApplicationCard, type Application } from '@/entities/application'
import { useTranslation } from '@/shared/i18n'

interface ApplicationListProps {
  applications: Application[]
  onStatusChange: (id: string, status: Application['status']) => void
}

export function ApplicationList({
  applications,
  onStatusChange,
}: ApplicationListProps) {
  const { t } = useTranslation()

  if (applications.length === 0) {
    return (
      <div className="application-list__empty">
        <p className="application-list__empty-text">
          {t('pages.applications.list.empty')}
        </p>
      </div>
    )
  }

  return (
    <div className="application-list">
      {applications.map((application) => (
        <ApplicationCard
          key={application.id}
          application={application}
          onStatusChange={onStatusChange}
        />
      ))}
    </div>
  )
}
