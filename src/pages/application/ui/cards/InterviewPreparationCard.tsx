import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@workos-inc/authkit-react'
import { Card } from '@/shared/ui/Card'
import { useTranslation } from '@/shared/i18n'
import {
  getInterviewPreparation,
  patchInterviewPreparationItem,
} from '@/shared/api'
import type {
  InterviewPreparationSection,
} from '@/shared/api'

import styles from './InterviewPreparationCard.module.css'

interface InterviewPreparationCardProps {
  applicationId: string
}

export function InterviewPreparationCard({ applicationId }: InterviewPreparationCardProps) {
  const [sections, setSections] = useState<InterviewPreparationSection[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const { getAccessToken } = useAuth()
  const { t } = useTranslation()

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        setIsLoading(true)
        setError(null)
        const token = await getAccessToken()
        const data = await getInterviewPreparation(token, applicationId)
        if (!cancelled) {
          setSections(data.sections)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error('Failed to load'))
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    load()

    return () => { cancelled = true }
  }, [applicationId, getAccessToken, refreshKey])

  const handleRetry = useCallback(() => {
    setRefreshKey(k => k + 1)
  }, [])

  const handleToggle = async (itemId: string, completed: boolean) => {
    setSections(prev =>
      prev.map(section => ({
        ...section,
        items: section.items.map(item =>
          item.id === itemId ? { ...item, completed } : item
        ),
      }))
    )

    try {
      const token = await getAccessToken()
      await patchInterviewPreparationItem(token, applicationId, itemId, { completed })
    } catch (err) {
      setSections(prev =>
        prev.map(section => ({
          ...section,
          items: section.items.map(item =>
            item.id === itemId ? { ...item, completed: !completed } : item
          ),
        }))
      )
      console.error('Failed to toggle preparation item:', err)
    }
  }

  return (
    <Card className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>
          {t('pages.applicationDetail.interviewPreparation.title')}
        </h3>
      </div>

      {isLoading && (
        <p className={styles.loading}>
          {t('pages.applicationDetail.interviewPreparation.loading')}
        </p>
      )}

      {error && (
        <div className={styles.error}>
          <p className={styles.errorMessage}>
            {t('pages.applicationDetail.interviewPreparation.error')}
          </p>
          <button className={styles.retryButton} onClick={handleRetry}>
            {t('pages.applicationDetail.interviewPreparation.retry')}
          </button>
        </div>
      )}

      {!isLoading && !error && sections.map(section => {
        const completedCount = section.items.filter(i => i.completed).length
        return (
          <div key={section.id} className={styles.section}>
            <div className={styles.sectionHeader}>
              <h4 className={styles.sectionTitle}>{section.title}</h4>
              <span className={styles.sectionCount}>
                {completedCount}/{section.items.length}
              </span>
            </div>
            <ul className={styles.itemList}>
              {section.items.map(item => (
                <li key={item.id}>
                  <label className={styles.label}>
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => handleToggle(item.id, !item.completed)}
                      className={styles.checkbox}
                    />
                    <span className={item.completed ? styles.itemTextCompleted : styles.itemText}>
                      {item.text}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </Card>
  )
}
