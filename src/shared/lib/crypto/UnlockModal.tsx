import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useAuth } from '@workos-inc/authkit-react'
import * as openpgp from 'openpgp'
import { getCryptoMaterial, unlockPrivateKey, setupCrypto } from '@/shared/lib/crypto'
import { Button } from '@/shared/ui/Button'
import { useTranslation } from '@/shared/i18n'

interface UnlockModalProps {
  onSuccess: (key: openpgp.PrivateKey) => void
  onDismiss: () => void
  reason: string | null
}

export function UnlockModal({ onSuccess, onDismiss, reason }: UnlockModalProps) {
  const { getAccessToken } = useAuth()
  const { t } = useTranslation()
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [showResetDialog, setShowResetDialog] = useState(false)
  const [resetPassword, setResetPassword] = useState('')
  const [resetConfirmPassword, setResetConfirmPassword] = useState('')
  const [isResetting, setIsResetting] = useState(false)
  const [resetError, setResetError] = useState<string | null>(null)

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onDismiss()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onDismiss])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!password) {
      setError(t('shared.unlockModal.errorEnterPassword'))
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const token = await getAccessToken()
      const material = await getCryptoMaterial(token)

      if (!material) {
        throw new Error(t('shared.unlockModal.errorNoKeys'))
      }

      if (!material.encrypted_private_key) {
        throw new Error(t('shared.unlockModal.errorInvalidMaterial'))
      }

      const unlockedKey = await unlockPrivateKey(material.encrypted_private_key, password)
      setPassword('')
      onSuccess(unlockedKey)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('shared.unlockModal.errorDefault'))
    } finally {
      setIsLoading(false)
    }
  }

  const handleResetCryptoSetup = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!resetPassword || !resetConfirmPassword) {
      setResetError(t('shared.unlockModal.resetErrorEnterPassword'))
      return
    }

    if (resetPassword !== resetConfirmPassword) {
      setResetError(t('shared.unlockModal.resetErrorMismatch'))
      return
    }

    if (resetPassword.length < 8) {
      setResetError(t('shared.unlockModal.resetErrorTooShort'))
      return
    }

    setIsResetting(true)
    setResetError(null)

    try {
      const token = await getAccessToken()
      await setupCrypto(resetPassword, token)

      const material = await getCryptoMaterial(token)
      if (!material?.encrypted_private_key) {
        throw new Error(t('shared.unlockModal.resetErrorFailedKeys'))
      }

      const unlockedKey = await unlockPrivateKey(material.encrypted_private_key, resetPassword)
      setShowResetDialog(false)
      setResetPassword('')
      setResetConfirmPassword('')
      onSuccess(unlockedKey)
    } catch (err) {
      setResetError(err instanceof Error ? err.message : t('shared.unlockModal.resetErrorDefault'))
    } finally {
      setIsResetting(false)
    }
  }

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,
        padding: '16px',
        boxSizing: 'border-box',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !showResetDialog) onDismiss()
      }}
    >
      {/* Backdrop */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
        }}
      />

      {/* Modal card */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '400px',
          padding: '32px',
          borderRadius: '8px',
          border: '1px solid var(--border)',
          backgroundColor: 'var(--bg)',
          boxShadow: 'var(--shadow)',
          zIndex: 1,
          overflow: 'hidden',
        }}
      >
        <h1
          style={{
            fontSize: '24px',
            fontWeight: 600,
            marginBottom: '8px',
            color: 'var(--text-h)',
          }}
        >
          {t('shared.unlockModal.title')}
        </h1>

        {reason && (
          <p style={{ color: 'var(--accent)', marginBottom: '8px', fontSize: '14px' }}>
            {reason}
          </p>
        )}

        <p style={{ color: 'var(--text)', marginBottom: '24px' }}>
          {t('shared.unlockModal.subtitle')}
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label
              htmlFor="unlock-password"
              style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: 500,
                marginBottom: '8px',
                color: 'var(--text-h)',
              }}
            >
              {t('shared.unlockModal.passwordLabel')}
            </label>
            <input
              id="unlock-password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (error) setError(null)
              }}
              disabled={isLoading}
              autoFocus
              style={{
                width: '100%',
                padding: '10px 12px',
                fontSize: '16px',
                border: '1px solid var(--border)',
                borderRadius: '4px',
                backgroundColor: 'var(--bg)',
                color: 'var(--text-h)',
              }}
            />
          </div>

          {error && (
            <div
              style={{
                padding: '12px',
                marginBottom: '16px',
                borderRadius: '4px',
                backgroundColor: 'rgba(220, 38, 38, 0.1)',
                border: '1px solid rgba(220, 38, 38, 0.3)',
                color: '#dc2626',
                fontSize: '14px',
              }}
            >
              {error}
            </div>
          )}

          <Button
            type="submit"
            variant="workspace"
            disabled={isLoading || !password}
            style={{ width: '100%' }}
          >
            {isLoading ? t('shared.unlockModal.unlocking') : t('shared.unlockModal.unlockButton')}
          </Button>
        </form>

        <div style={{ marginTop: '16px', textAlign: 'center' }}>
          <button
            type="button"
            onClick={() => setShowResetDialog(true)}
            disabled={isLoading}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--accent)',
              fontSize: '14px',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.6 : 1,
              textDecoration: 'underline',
            }}
          >
            {t('shared.unlockModal.resetLink')}
          </button>
        </div>
      </div>

      {/* Reset Crypto Setup Dialog */}
      {showResetDialog && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 10000,
            padding: '16px',
            boxSizing: 'border-box',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowResetDialog(false)
              setResetError(null)
            }
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
            }}
          />
          <div
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '400px',
              padding: '24px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--bg)',
              boxShadow: 'var(--shadow)',
              zIndex: 1,
              overflow: 'hidden',
              boxSizing: 'border-box',
            }}
          >
            <h2
              style={{
                fontSize: '20px',
                fontWeight: 600,
                marginBottom: '8px',
                color: 'var(--text-h)',
              }}
            >
              {t('shared.unlockModal.resetTitle')}
            </h2>
            <p style={{ color: 'var(--text)', marginBottom: '20px', fontSize: '14px' }}>
              {t('shared.unlockModal.resetDescription')}
            </p>

            <form onSubmit={handleResetCryptoSetup}>
              <div style={{ marginBottom: '12px' }}>
                <label
                  htmlFor="reset-password"
                  style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: 500,
                    marginBottom: '6px',
                    color: 'var(--text-h)',
                  }}
                >
                  {t('shared.unlockModal.resetNewPassword')}
                </label>
                <input
                  id="reset-password"
                  type="password"
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  disabled={isResetting}
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    fontSize: '15px',
                    border: '1px solid var(--border)',
                    borderRadius: '4px',
                    backgroundColor: 'var(--bg)',
                    color: 'var(--text-h)',
                  }}
                />
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label
                  htmlFor="reset-confirm-password"
                  style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: 500,
                    marginBottom: '6px',
                    color: 'var(--text-h)',
                  }}
                >
                  {t('shared.unlockModal.resetConfirmPassword')}
                </label>
                <input
                  id="reset-confirm-password"
                  type="password"
                  value={resetConfirmPassword}
                  onChange={(e) => setResetConfirmPassword(e.target.value)}
                  disabled={isResetting}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    fontSize: '15px',
                    border: '1px solid var(--border)',
                    borderRadius: '4px',
                    backgroundColor: 'var(--bg)',
                    color: 'var(--text-h)',
                  }}
                />
              </div>

              {resetError && (
                <div
                  style={{
                    padding: '10px',
                    marginBottom: '12px',
                    borderRadius: '4px',
                    backgroundColor: 'rgba(220, 38, 38, 0.1)',
                    border: '1px solid rgba(220, 38, 38, 0.3)',
                    color: '#dc2626',
                    fontSize: '13px',
                  }}
                >
                  {resetError}
                </div>
              )}

              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setShowResetDialog(false)
                    setResetPassword('')
                    setResetConfirmPassword('')
                    setResetError(null)
                  }}
                  disabled={isResetting}
                >
                  {t('shared.unlockModal.resetCancel')}
                </Button>
                <Button
                  type="submit"
                  variant="workspace"
                  disabled={isResetting || !resetPassword || !resetConfirmPassword}
                >
                  {isResetting ? t('shared.unlockModal.resetting') : t('shared.unlockModal.resetButton')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>,
    document.body,
  )
}
