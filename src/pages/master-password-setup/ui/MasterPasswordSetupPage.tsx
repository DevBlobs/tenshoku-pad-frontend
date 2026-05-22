import { useState, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@workos-inc/authkit-react'
import { clsx } from 'clsx'
import { useCrypto, setupCrypto, validatePasswordStrength } from '@/shared/lib/crypto'
import { SetupError } from '@/shared/api'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { Navigation } from '@/shared/ui/Navigation'
import { useTranslation } from '@/shared/i18n'
import styles from './MasterPasswordSetupPage.module.css'

export function MasterPasswordSetupPage() {
  const navigate = useNavigate()
  const { getAccessToken } = useAuth()
  const { markCryptoInitialized } = useCrypto()
  const { t } = useTranslation()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [hasAcknowledged, setHasAcknowledged] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showValidation, setShowValidation] = useState(false)

  const { strength, requirements } = useMemo(() => validatePasswordStrength(password), [password])

  const isPasswordValid = useMemo(() => requirements.every((req) => req.met), [requirements])
  const passwordsMatch = useMemo(() => password === confirmPassword && password !== '', [password, confirmPassword])
  const isFormValid = isPasswordValid && passwordsMatch && hasAcknowledged && !isSubmitting

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    setShowValidation(true)

    if (!isPasswordValid) {
      setError(t('pages.masterPasswordSetup.validation.requirementsNotMet'))
      return
    }

    if (!passwordsMatch) {
      setError(t('pages.masterPasswordSetup.validation.passwordsMismatch'))
      return
    }

    if (!hasAcknowledged) {
      setError(t('pages.masterPasswordSetup.validation.acknowledgeRequired'))
      return
    }

    try {
      setIsSubmitting(true)
      setError(null)
      const token = await getAccessToken()

      await setupCrypto(password, token)

      // Clear sensitive data from state
      setPassword('')
      setConfirmPassword('')

      markCryptoInitialized()
      navigate('/applications')
    } catch (err) {
      if (err instanceof SetupError && err.status === 409) {
        markCryptoInitialized()
        navigate('/applications')
        return
      }
      setError(err instanceof Error ? err.message : t('pages.masterPasswordSetup.validation.setupFailed'))
    } finally {
      setIsSubmitting(false)
    }
  }, [password, passwordsMatch, isPasswordValid, hasAcknowledged, getAccessToken, markCryptoInitialized, navigate, t])

  return (
    <>
      <Navigation />
      <div className={styles.root}>
        <div className={styles.container}>
          <header className={styles.header}>
            <h1 className={styles.title}>{t('pages.masterPasswordSetup.title')}</h1>
            <p className={styles.description}>
              {t('pages.masterPasswordSetup.description')}
            </p>
          </header>

          <form onSubmit={handleSubmit}>
            <div className={styles.warning}>
              <div className={styles.warningIcon}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </div>
              <p className={styles.warningText}>
                <strong>{t('pages.masterPasswordSetup.warning.critical')}</strong> {t('pages.masterPasswordSetup.warning.text')}
              </p>
            </div>

            {error && <div className={styles.error}>{error}</div>}

            <Input
              label={t('pages.masterPasswordSetup.form.masterPasswordLabel')}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('pages.masterPasswordSetup.form.masterPasswordPlaceholder')}
              className={clsx(showValidation && !isPasswordValid && styles.inputError)}
              autoComplete="new-password"
            />

            <div className={styles.passwordStrengthMeter}>
              <div className={styles.passwordStrengthLabel}>
                {t('pages.masterPasswordSetup.form.strengthLabel')} <strong>{strength}</strong>
              </div>
              <div className={styles.passwordStrengthBar}>
                <div
                  className={clsx(
                    styles.passwordStrengthFill,
                    strength === 'Weak' && styles.passwordStrengthFillWeak,
                    strength === 'Good' && styles.passwordStrengthFillGood,
                    strength === 'Strong' && styles.passwordStrengthFillStrong
                  )}
                  style={{ width: strength === 'Weak' ? '33%' : strength === 'Good' ? '66%' : '100%' }}
                />
              </div>
            </div>

            <div className={styles.passwordRequirements}>
              <p className={styles.passwordRequirementsTitle}>{t('pages.masterPasswordSetup.form.passwordRequirementsTitle')}</p>
              <ul className={styles.passwordRequirementsList}>
                {requirements.map((req, i) => (
                  <li
                    key={i}
                    className={clsx(
                      styles.passwordRequirement,
                      req.met ? styles.passwordRequirementMet : styles.passwordRequirementNotMet
                    )}
                  >
                    <span className={styles.passwordRequirementIcon}>
                      {req.met ? '✓' : '○'}
                    </span>
                    {t(req.labelKey)}
                  </li>
                ))}
              </ul>
              <p className={styles.passwordRecommendation}>
                {t('pages.masterPasswordSetup.form.passwordRecommendation')}
              </p>
            </div>

            <div className={styles.confirmPassword}>
              <Input
                label={t('pages.masterPasswordSetup.form.confirmPasswordLabel')}
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={t('pages.masterPasswordSetup.form.confirmPasswordPlaceholder')}
                className={clsx(showValidation && !passwordsMatch && styles.inputError)}
                autoComplete="new-password"
              />
              {showValidation && !passwordsMatch && confirmPassword && (
                <p className={styles.inputErrorMessage}>{t('pages.masterPasswordSetup.form.confirmMismatch')}</p>
              )}
            </div>

            <div className={styles.checkbox}>
              <input
                type="checkbox"
                id="acknowledge"
                checked={hasAcknowledged}
                onChange={(e) => setHasAcknowledged(e.target.checked)}
              />
              <label htmlFor="acknowledge" className={styles.checkboxLabel}>
                {t('pages.masterPasswordSetup.form.acknowledgeLabel')}
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              className={styles.button}
              disabled={!isFormValid}
            >
              {isSubmitting ? t('pages.masterPasswordSetup.form.submitting') : t('pages.masterPasswordSetup.form.submitButton')}
            </Button>
          </form>
        </div>
      </div>
    </>
  )
}
