import { Button } from '@/shared/ui/Button'
import { useTranslation } from '@/shared/i18n'
import styles from './FilterSummaryBar.module.css'

export interface FilterSummaryBarProps {
  searchQuery: string
  locations: string[]
  tags: string[]
  jobCount: number
  isEditing: boolean
  onEdit: () => void
}

export function FilterSummaryBar({
  searchQuery,
  locations,
  tags,
  jobCount,
  isEditing,
  onEdit,
}: FilterSummaryBarProps) {
  const { t } = useTranslation()
  const hasFilters = searchQuery.trim() || locations.length > 0 || tags.length > 0

  return (
    <div className={styles.summaryBar}>
      {hasFilters ? (
        <>
          {searchQuery.trim() && (
            <span className={styles.summaryTag}>
              "{searchQuery.trim()}"
            </span>
          )}
          {locations.map((location) => (
            <span key={location} className={styles.summaryTag}>
              {location}
            </span>
          ))}
          {tags.slice(0, 3).map((tag) => (
            <span key={tag} className={styles.summaryTag}>
              {tag}
            </span>
          ))}
          {tags.length > 3 && (
            <span className={styles.summaryTag}>
              {t('widgets.jobDiscovery.filterSummary.moreCount', { count: tags.length - 3 })}
            </span>
          )}
        </>
      ) : (
        <span className={styles.noFilters}>{t('widgets.jobDiscovery.filterSummary.allJobs')}</span>
      )}

      <span className={styles.jobCount}>{t('widgets.jobDiscovery.filterSummary.jobCount', { count: jobCount })}</span>

      <Button
        className={styles.editButton}
        variant="outline"
        onClick={onEdit}
        aria-expanded={isEditing}
      >
        {isEditing ? t('widgets.jobDiscovery.filterSummary.close') : t('widgets.jobDiscovery.filterSummary.edit')}
      </Button>
    </div>
  )
}
