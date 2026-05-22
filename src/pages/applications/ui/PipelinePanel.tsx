import { ApplicationCard, useApplications, type Application } from '@/entities/application'
import { useTranslation } from '@/shared/i18n'
import { STATUS_LABEL_KEYS } from '@/entities/application/model/constants'
import styles from './PipelinePanel.module.css'

interface PipelinePanelProps {
  applications: Application[]
}

const STATUS_ORDER: Array<Application['status']> = ['Interested', 'Applied', 'Interview', 'Offer']

export function PipelinePanel({ applications }: PipelinePanelProps) {
  const { t } = useTranslation()
  const { updateStatus } = useApplications()

  const groupedApplications = STATUS_ORDER.reduce((acc, status) => {
    acc[status] = applications.filter((app) => app.status === status)
    return acc
  }, {} as Record<Application['status'], Application[]>)

  return (
    <div className={styles.pipelinePanel}>
      {STATUS_ORDER.map((status) => {
        const statusApplications = groupedApplications[status]
        const count = statusApplications.length

        return (
          <section key={status} className={styles.pipelineSection}>
            <div className={styles.pipelineSection__header}>
              <h3 className={styles.pipelineSection__title}>{t(STATUS_LABEL_KEYS[status])}</h3>
              <span className={styles.pipelineSection__count}>{count}</span>
            </div>

            {count === 0 ? (
              <div className={styles.pipelineSection__empty}>
                {t('pages.applications.pipeline.emptyStage')}
              </div>
            ) : (
              <div className={styles.pipelineSection__applications}>
                {statusApplications.map((application) => (
                  <ApplicationCard
                    key={application.id}
                    application={application}
                    onStatusChange={updateStatus}
                  />
                ))}
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}
