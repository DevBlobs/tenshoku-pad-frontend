import { useState, useRef, useEffect, useCallback } from 'react'
import { clsx } from 'clsx'
import { useTranslation } from '@/shared/i18n'
import styles from './InlineEditableUrl.module.css'

interface InlineEditableUrlProps {
  url?: string
  onSave: (url: string | undefined) => void
  displayLabel?: string
  disabled?: boolean
}

export function InlineEditableUrl({ url, onSave, displayLabel, disabled = false }: InlineEditableUrlProps) {
  const { t } = useTranslation()
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(url ?? '')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleStartEdit = () => {
    if (disabled) return
    setEditValue(url ?? '')
    setIsEditing(true)
  }

  const handleSave = useCallback(() => {
    const trimmedValue = editValue.trim()
    const newUrl = trimmedValue === '' ? undefined : trimmedValue
    onSave(newUrl)
    setIsEditing(false)
  }, [editValue, onSave])

  const handleCancel = () => {
    setEditValue(url ?? '')
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSave()
    } else if (e.key === 'Escape') {
      handleCancel()
    }
  }

  const handleClickOutside = useCallback(
    (e: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(e.target as Node)) {
        handleSave()
      }
    },
    [handleSave],
  )

  useEffect(() => {
    if (isEditing) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }
  }, [isEditing, handleClickOutside])

  if (isEditing) {
    return (
      <div className={clsx(styles.root, styles.editing)}>
        <input
          ref={inputRef}
          type="text"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className={styles.input}
          placeholder={t('shared.inlineEditableUrl.placeholder')}
        />
      </div>
    )
  }

  if (!url) {
    if (disabled) return null
    return (
      <div className={styles.root}>
        <button
          type="button"
          onClick={handleStartEdit}
          className={styles.placeholder}
        >
          + Add
        </button>
      </div>
    )
  }

  const label = displayLabel ?? url

  return (
    <div className={styles.root}>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.link}
        onClick={(e) => e.stopPropagation()}
      >
        {label}
        <svg
          className={styles.externalIcon}
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
          <polyline points="15 3 21 3 21 9" />
          <line x1="10" y1="14" x2="21" y2="3" />
        </svg>
      </a>
      {!disabled && (
        <button
          type="button"
          onClick={handleStartEdit}
          className={styles.editBtn}
          aria-label={t('shared.inlineEditableUrl.editUrlAriaLabel')}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
          </svg>
        </button>
      )}
    </div>
  )
}
