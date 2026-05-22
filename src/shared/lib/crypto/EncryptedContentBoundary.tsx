import type { ReactNode } from 'react'
import { useCrypto } from './crypto.context'
import { Navigation } from '@/shared/ui/Navigation'
import { Button } from '@/shared/ui/Button'
import { useTranslation } from '@/shared/i18n'

interface EncryptedContentBoundaryProps {
  reason: string
  children: ReactNode
}

export function EncryptedContentBoundary({ reason, children }: EncryptedContentBoundaryProps) {
  const { isLocked, requestUnlock } = useCrypto()
  const { t } = useTranslation()

  if (!isLocked) return <>{children}</>

  return (
    <>
      <Navigation />
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 'calc(100vh - 64px)',
          padding: '32px',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '400px',
            padding: '40px 32px',
            borderRadius: '8px',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--bg)',
            boxShadow: 'var(--shadow)',
            textAlign: 'center',
          }}
        >
          {/* Lock icon */}
          <div
            style={{
              fontSize: '48px',
              marginBottom: '16px',
              color: 'var(--accent)',
            }}
          >
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ margin: '0 auto', display: 'block' }}
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>

          <h2
            style={{
              fontSize: '20px',
              fontWeight: 600,
              marginBottom: '8px',
              color: 'var(--text-h)',
            }}
          >
            {t('shared.encryptedContentBoundary.lockedTitle')}
          </h2>

          <p
            style={{
              color: 'var(--text)',
              marginBottom: '24px',
              fontSize: '14px',
              lineHeight: '1.5',
            }}
          >
            {reason}
          </p>

          <Button
            variant="workspace"
            onClick={() => requestUnlock(reason)}
            style={{ width: '100%' }}
          >
            {t('shared.encryptedContentBoundary.unlockButton')}
          </Button>
        </div>
      </div>
    </>
  )
}
