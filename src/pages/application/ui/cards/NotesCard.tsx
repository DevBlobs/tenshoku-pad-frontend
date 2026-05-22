import { Card } from '@/shared/ui/Card'
import { ApplicationNotes } from '@/pages/application/ui/ApplicationNotes'
import styles from './NotesCard.module.css'

interface NotesCardProps {
  applicationId: string
}

export function NotesCard({ applicationId }: NotesCardProps) {
  return (
    <Card className={styles.card}>
      <ApplicationNotes applicationId={applicationId} />
    </Card>
  )
}
