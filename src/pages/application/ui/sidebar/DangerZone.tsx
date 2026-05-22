import { Button } from '@/shared/ui/Button'
import { useTranslation } from '@/shared/i18n'
import styles from './DangerZone.module.css'

interface DangerZoneProps {
  onDelete: () => void
}

export function DangerZone({ onDelete }: DangerZoneProps) {
  const { t } = useTranslation()

  return (
    <div className={styles.root}>
      <Button onClick={onDelete} variant="danger" className={styles.button}>
        {t('pages.applicationDetail.actions.delete')}
      </Button>
    </div>
  )
}
