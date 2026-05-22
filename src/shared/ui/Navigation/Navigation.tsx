import { clsx } from 'clsx'
import { Link, useLocation } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@workos-inc/authkit-react'
import { useTranslation } from '@/shared/i18n'
import { Logo } from './logo'
import { LanguageSwitcher } from './LanguageSwitcher'
import { UserMenu } from './UserMenu'
import styles from './Navigation.module.css'

export interface NavigationProps {
  className?: string
}

function HamburgerIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      {isOpen ? (
        <path d="M18 6L6 18M6 6l12 12" />
      ) : (
        <>
          <path d="M3 12h18" />
          <path d="M3 6h18" />
          <path d="M3 18h18" />
        </>
      )}
    </svg>
  )
}

export function Navigation({ className }: NavigationProps) {
  const { t } = useTranslation()
  const location = useLocation()
  const { user, isLoading, signOut, signUp, signIn } = useAuth()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const prevPathnameRef = useRef(location.pathname)

  const isActive = (path: string) => location.pathname === path

  // Close menu on route change
  useEffect(() => {
    if (prevPathnameRef.current !== location.pathname) {
      setIsMobileMenuOpen(false)
      prevPathnameRef.current = location.pathname
    }
  }, [location.pathname])

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMobileMenuOpen])

  // Close menu on escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false)
      }
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isMobileMenuOpen])

  const navLinks = !user
    ? [
        { path: '/', label: t('shared.navigation.links.home') },
        { path: '/about', label: t('shared.navigation.links.about') },
      ]
    : [
        { path: '/', label: t('shared.navigation.links.home') },
        { path: '/about', label: t('shared.navigation.links.about') },
        { path: '/applications', label: t('shared.navigation.links.applications') },
      ]

  return (
    <nav className={clsx(styles.root, className)}>
      <div className={styles.container}>
        <Link to="/" className={styles.logo}>
          <Logo />
        </Link>

        <ul className={styles.links}>
          {navLinks.map((link) => (
            <li key={link.path} className={styles.item}>
              <Link
                to={link.path}
                className={clsx(styles.link, isActive(link.path) && styles.linkActive)}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className={styles.auth}>
          {isLoading ? (
            <span className={styles.loading}>{t('shared.navigation.auth.loading')}</span>
          ) : !user ? (
            <>
              <button onClick={() => signIn()} className={clsx(styles.link, styles.authLink, styles.signInBtn)}>
                {t('shared.navigation.auth.signIn')}
              </button>
              <button
                onClick={() => signUp()}
                className={clsx(styles.link, styles.authLink, styles.authLinkPrimary, styles.signUpBtn)}
              >
                {t('shared.navigation.auth.signUp')}
              </button>
              <LanguageSwitcher />
            </>
          ) : (
            <>
              <UserMenu firstName={user.firstName} email={user.email} onSignOut={signOut} />
              <LanguageSwitcher />
            </>
          )}
        </div>

        <button
          className={styles.hamburger}
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label={isMobileMenuOpen ? t('shared.navigation.mobile.closeMenu') : t('shared.navigation.mobile.openMenu')}
          aria-expanded={isMobileMenuOpen}
        >
          <HamburgerIcon isOpen={isMobileMenuOpen} />
        </button>
      </div>

      {/* Backdrop */}
      {isMobileMenuOpen && (
        <div
          className={styles.backdrop}
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Menu */}
      <div className={clsx(styles.mobile, isMobileMenuOpen && styles.mobileOpen)}>
        {/* Navigation Links (top) */}
        <nav className={styles.mobileNav}>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={clsx(styles.mobileLink, isActive(link.path) && styles.mobileLinkActive)}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Auth Section (bottom) */}
        <div className={styles.mobileAuth}>
          {isLoading ? (
            <span className={styles.loading}>{t('shared.navigation.auth.loading')}</span>
          ) : !user ? (
            <>
              <button onClick={() => signIn()} className={styles.mobileButton}>
                {t('shared.navigation.auth.signIn')}
              </button>
              <button
                onClick={() => signUp()}
                className={clsx(styles.mobileButton, styles.mobileButtonPrimary)}
              >
                {t('shared.navigation.auth.signUp')}
              </button>
              <LanguageSwitcher />
            </>
          ) : (
            <>
              <UserMenu firstName={user.firstName} email={user.email} onSignOut={signOut} variant="mobile" />
              <LanguageSwitcher />
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
