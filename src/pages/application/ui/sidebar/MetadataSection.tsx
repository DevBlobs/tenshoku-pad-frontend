import { Card } from '@/shared/ui/Card'
import { InlineEditableText } from '@/shared/ui/InlineEditableText'
import { InlineEditableUrl } from '@/shared/ui/InlineEditableUrl'
import { InlineEditableDate } from '@/shared/ui/InlineEditableDate'
import { useTranslation } from '@/shared/i18n'
import type { Application } from '@/entities/application'
import type { EditableJobField } from '@/entities/application'
import styles from './MetadataSection.module.css'

interface MetadataSectionProps {
  application: Application
  canEdit: boolean
  onUpdateField: (id: string, field: EditableJobField, value: string | undefined) => void
  onUpdateDate: (id: string, date: string) => void
}

export function MetadataSection({
  application,
  canEdit,
  onUpdateField,
  onUpdateDate,
}: MetadataSectionProps) {
  const { t } = useTranslation()

  return (
    <Card className={styles.card}>
      <div className={styles.row}>
        <span className={styles.label}>{t('pages.applicationDetail.sections.location')}</span>
        <InlineEditableText
          value={application.location}
          onSave={(value) => onUpdateField(application.id, 'location', value)}
          label={t('pages.applicationDetail.sections.addLocation')}
          disabled={!canEdit}
        />
      </div>
      <div className={styles.row}>
        <span className={styles.label}>{t('pages.applicationDetail.sections.salary')}</span>
        <InlineEditableText
          value={application.salary}
          onSave={(value) => onUpdateField(application.id, 'salary', value)}
          label={t('pages.applicationDetail.sections.addSalary')}
          disabled={!canEdit}
          className={styles.salaryValue}
        />
      </div>
      <div className={styles.row}>
        <span className={styles.label}>{t('pages.applicationDetail.sections.applicationDate')}</span>
        <InlineEditableDate
          value={application.date}
          onSave={(value) => onUpdateDate(application.id, value)}
        />
      </div>
      <div className={styles.row}>
        <span className={styles.label}>{t('pages.applicationDetail.sections.resumeLink')}</span>
        <InlineEditableUrl
          url={application.resumeUrl}
          onSave={(value) => onUpdateField(application.id, 'resumeUrl', value)}
          displayLabel="Open Resume"
          disabled={!canEdit}
        />
      </div>
      <div className={styles.row}>
        <span className={styles.label}>{t('pages.applicationDetail.sections.coverLetterLink')}</span>
        <InlineEditableUrl
          url={application.coverLetterUrl}
          onSave={(value) => onUpdateField(application.id, 'coverLetterUrl', value)}
          displayLabel="Open Cover Letter"
          disabled={!canEdit}
        />
      </div>
    </Card>
  )
}
