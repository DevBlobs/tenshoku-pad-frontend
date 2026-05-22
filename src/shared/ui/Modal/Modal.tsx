import { useEffect, useCallback, type ReactNode, type KeyboardEvent } from 'react'
import styles from './Modal.module.css'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: ReactNode
  headerActions?: ReactNode
  footer?: ReactNode
  children: ReactNode
}

export function Modal({ isOpen, onClose, title, headerActions, footer, children }: ModalProps) {
  const handleEscape = useCallback(
    (event: KeyboardEvent<Document>) => {
      if (event.key === 'Escape' && isOpen) {
        onClose()
      }
    },
    [isOpen, onClose],
  )

  useEffect(() => {
    document.addEventListener('keydown', handleEscape as unknown as EventListener)
    return () => {
      document.removeEventListener('keydown', handleEscape as unknown as EventListener)
    }
  }, [handleEscape])

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) {
    return null
  }

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  return (
    <div className={styles.backdrop} onClick={handleBackdropClick}>
      <div className={styles.root}>
        {title && (
          <div className={styles.header}>
            <h2 className={styles.title}>{title}</h2>
            <div className={styles.headerRight}>
              {headerActions && <div className={styles.headerActions}>{headerActions}</div>}
              <button
                type="button"
                className={styles.close}
                onClick={onClose}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>
          </div>
        )}
        <div className={styles.content}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </div>
  )
}
