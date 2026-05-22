import { clsx } from 'clsx'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from '@/shared/i18n'
import styles from './Navigation.module.css'

interface UserMenuProps {
  firstName: string | null
  email: string
  onSignOut: () => void
  variant?: 'desktop' | 'mobile'
}

export function UserMenu({ firstName, email, onSignOut, variant = 'desktop' }: UserMenuProps) {
  const { t } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const handleMouseUp = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('mouseup', handleMouseUp)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mouseup', handleMouseUp)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen])

  const displayName = firstName || email.split('@')[0]
  const triggerClass = variant === 'mobile'
    ? clsx(styles.mobileButton, styles.userMenuTrigger)
    : styles.userMenuTrigger

  return (
    <div className={styles.userMenu} ref={ref}>
      <button
        className={triggerClass}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        {displayName}
        <svg className={clsx(styles.chevron, isOpen && styles.chevronOpen)} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {isOpen && (
        <div className={styles.userMenuDropdown}>
          <button
            className={styles.userMenuOption}
            onClick={() => {
              setIsOpen(false)
              onSignOut()
            }}
          >
            {t('shared.navigation.auth.signOut')}
          </button>
        </div>
      )}
    </div>
  )
}
