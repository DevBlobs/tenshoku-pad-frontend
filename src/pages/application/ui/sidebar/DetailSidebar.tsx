import type { Application, ApplicationStatus, EditableJobField } from '@/entities/application'
import { StatusSection } from './StatusSection'
import { MetadataSection } from './MetadataSection'
import { DangerZone } from './DangerZone'
import styles from './DetailSidebar.module.css'

interface DetailSidebarProps {
  application: Application
  canEdit: boolean
  onStatusChange: (status: ApplicationStatus) => void
  onUpdateField: (id: string, field: EditableJobField, value: string | undefined) => void
  onUpdateDate: (id: string, date: string) => void
  onDelete: () => void
}

export function DetailSidebar({
  application,
  canEdit,
  onStatusChange,
  onUpdateField,
  onUpdateDate,
  onDelete,
}: DetailSidebarProps) {
  return (
    <aside className={styles.sidebar}>
      <StatusSection status={application.status} onStatusChange={onStatusChange} />
      <MetadataSection
        application={application}
        canEdit={canEdit}
        onUpdateField={onUpdateField}
        onUpdateDate={onUpdateDate}
      />
      <DangerZone onDelete={onDelete} />
    </aside>
  )
}
