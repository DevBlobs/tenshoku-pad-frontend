import { useState, useRef, useEffect, useCallback } from 'react'
import { clsx } from 'clsx'
import styles from './InlineEditableText.module.css'

interface InlineEditableTextProps {
  value?: string
  onSave: (value: string | undefined) => void
  label: string
  disabled?: boolean
  className?: string
  emptyText?: string
}

export function InlineEditableText({
  value,
  onSave,
  label,
  disabled = false,
  className,
  emptyText = 'Not set',
}: InlineEditableTextProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(value ?? '')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleStartEdit = () => {
    if (disabled) return
    setEditValue(value ?? '')
    setIsEditing(true)
  }

  const handleSave = useCallback(() => {
    const trimmedValue = editValue.trim()
    const newValue = trimmedValue === '' ? undefined : trimmedValue
    onSave(newValue)
    setIsEditing(false)
  }, [editValue, onSave])

  const handleCancel = () => {
    setEditValue(value ?? '')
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
      <div className={clsx(styles.root, styles.editing, className)}>
        <input
          ref={inputRef}
          type="text"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className={styles.input}
          placeholder={label}
        />
      </div>
    )
  }

  if (!value) {
    if (disabled) return null
    return (
      <div className={clsx(styles.root, className)}>
        <button
          type="button"
          onClick={handleStartEdit}
          className={styles.placeholder}
        >
          {emptyText}
        </button>
      </div>
    )
  }

  return (
    <div className={clsx(styles.root, className)}>
      <span
        className={clsx(styles.text, !disabled && styles.editable)}
        onClick={disabled ? undefined : handleStartEdit}
      >
        {value}
      </span>
      {!disabled && (
        <button
          type="button"
          onClick={handleStartEdit}
          className={styles.editBtn}
          aria-label={`Edit ${label}`}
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
