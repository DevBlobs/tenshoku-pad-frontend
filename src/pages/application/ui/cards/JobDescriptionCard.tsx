import { useState } from 'react'
import { Card } from '@/shared/ui/Card'
import { InlineEditableTextarea } from '@/shared/ui/InlineEditableTextarea'
import { useTranslation } from '@/shared/i18n'
import styles from './JobDescriptionCard.module.css'

interface JobDescriptionCardProps {
  value?: string
  canEdit: boolean
  onSave: (value: string | undefined) => void
}

export function JobDescriptionCard({ value, canEdit, onSave }: JobDescriptionCardProps) {
  const { t } = useTranslation()
  const [isExpanded, setIsExpanded] = useState(() => {
    if (!value) return true
    return value.length < 300
  })

  return (
    <Card className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>{t('pages.applicationDetail.sections.description')}</h3>
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setIsExpanded(!isExpanded)}
          aria-label={isExpanded ? t('pages.applicationDetail.cards.collapse') : t('pages.applicationDetail.cards.expand')}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      </div>
      {isExpanded && (
        <div className={styles.body}>
          <InlineEditableTextarea
            value={value}
            onSave={onSave}
            label={t('pages.applicationDetail.sections.addDescription')}
            disabled={!canEdit}
          />
        </div>
      )}
    </Card>
  )
}
