import { useState, useRef, useEffect, useCallback } from 'react'
import { clsx } from 'clsx'
import styles from './InlineEditableTextarea.module.css'

interface InlineEditableTextareaProps {
  value?: string
  onSave: (value: string | undefined) => void
  label: string
  disabled?: boolean
  className?: string
}

export function InlineEditableTextarea({
  value,
  onSave,
  label,
  disabled = false,
  className,
}: InlineEditableTextareaProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(value ?? '')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus()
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      handleCancel()
    }
  }

  useEffect(() => {
    if (isEditing) {
      const handleClickOutside = (e: MouseEvent) => {
        if (textareaRef.current && !textareaRef.current.contains(e.target as Node)) {
          // Don't save on click outside for textarea — user might misclick
        }
      }
      document.addEventListener('mousedown', handleClickOutside)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }
  }, [isEditing])

  if (isEditing) {
    return (
      <div className={clsx(styles.root, className)}>
        <textarea
          ref={textareaRef}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className={styles.textarea}
          placeholder={label}
        />
        <div className={styles.actions}>
          <button type="button" onClick={handleCancel} className={styles.cancelBtn}>
            Cancel
          </button>
          <button type="button" onClick={handleSave} className={styles.saveBtn}>
            Save
          </button>
        </div>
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
          {label}
        </button>
      </div>
    )
  }

  return (
    <div className={clsx(styles.root, className)}>
      <span
        className={clsx(styles.editable, !disabled && styles.editable)}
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
