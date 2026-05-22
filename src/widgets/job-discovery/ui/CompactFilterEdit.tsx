import { TagInput } from '@/shared/ui/TagInput'
import { Button } from '@/shared/ui/Button'
import { useTranslation } from '@/shared/i18n'
import styles from './CompactFilterEdit.module.css'

export interface CompactFilterEditProps {
  searchQuery: string
  locations: string[]
  tags: string[]
  isLoading: boolean
  onSearchQueryChange: (value: string) => void
  onLocationsChange: (locations: string[]) => void
  onTagsChange: (tags: string[]) => void
  onApply: () => void
  onCancel: () => void
}

export function CompactFilterEdit({
  searchQuery,
  locations,
  tags,
  isLoading,
  onSearchQueryChange,
  onLocationsChange,
  onTagsChange,
  onApply,
  onCancel,
}: CompactFilterEditProps) {
  const { t } = useTranslation()

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      onApply()
    }
  }

  return (
    <div className={styles.compactEdit}>
      <input
        type="text"
        className={styles.searchInput}
        placeholder={t('widgets.jobDiscovery.search.placeholder')}
        value={searchQuery}
        onChange={(e) => onSearchQueryChange(e.target.value)}
        onKeyDown={handleKeyDown}
        autoFocus
      />

      <div className={styles.tagRow}>
        <div className={styles.tagSection}>
          <label className={styles.sectionLabel}>{t('widgets.jobDiscovery.search.locationsLabel')}</label>
          <TagInput
            tags={locations}
            onChange={onLocationsChange}
            placeholder={t('widgets.jobDiscovery.search.locationsPlaceholder')}
          />
        </div>

        <div className={styles.tagSection}>
          <label className={styles.sectionLabel}>{t('widgets.jobDiscovery.search.tagsLabel')}</label>
          <TagInput
            tags={tags}
            onChange={onTagsChange}
            placeholder={t('widgets.jobDiscovery.search.tagsPlaceholder')}
          />
        </div>
      </div>

      <div className={styles.actions}>
        <Button
          className={styles.applyButton}
          variant="workspace"
          onClick={onApply}
          disabled={isLoading}
        >
          {isLoading ? t('widgets.jobDiscovery.compactFilter.searching') : t('widgets.jobDiscovery.compactFilter.applyFilters')}
        </Button>
        <Button
          className={styles.cancelButton}
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
        >
          {t('widgets.jobDiscovery.compactFilter.cancel')}
        </Button>
      </div>
    </div>
  )
}
