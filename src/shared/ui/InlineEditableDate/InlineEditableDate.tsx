import { useState, useRef, useEffect, useCallback } from 'react'
import { clsx } from 'clsx'
import styles from './InlineEditableDate.module.css'

interface InlineEditableDateProps {
  value?: string
  onSave: (value: string) => void
}

function isoToDateInput(iso?: string): string {
  if (!iso) return new Date().toISOString().split('T')[0]
  return iso.split('T')[0]
}

function formatDateDisplay(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function InlineEditableDate({ value, onSave }: InlineEditableDateProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(isoToDateInput(value))
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isEditing])

  const handleStartEdit = () => {
    setEditValue(isoToDateInput(value))
    setIsEditing(true)
  }

  const handleSave = useCallback(() => {
    const isoDate = `${editValue}T00:00:00.000Z`
    onSave(isoDate)
    setIsEditing(false)
  }, [editValue, onSave])

  const handleCancel = () => {
    setEditValue(isoToDateInput(value))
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
    [handleSave]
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
          type="date"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className={styles.input}
        />
      </div>
    )
  }

  if (!value) {
    return (
      <div className={styles.root}>
        <button
          type="button"
          onClick={handleStartEdit}
          className={styles.placeholder}
        >
          Not set
        </button>
      </div>
    )
  }

  return (
    <div className={styles.root}>
      <span
        className={styles.text}
        onClick={handleStartEdit}
      >
        {formatDateDisplay(value)}
      </span>
      <button
        type="button"
        onClick={handleStartEdit}
        className={styles.editBtn}
        aria-label="Edit date"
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
    </div>
  )
}
