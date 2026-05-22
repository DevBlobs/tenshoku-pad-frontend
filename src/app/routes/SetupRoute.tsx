import { useAuth } from '@workos-inc/authkit-react'
import { Navigate, Outlet } from 'react-router-dom'
import type { FC } from 'react'
import { useCrypto } from '@/shared/lib/crypto'
import { useTranslation } from '@/shared/i18n'

/**
 * SetupRoute is a route guard that requires authentication but NOT crypto initialization.
 * This is used for the master password setup page where users need to be authenticated
 * but their crypto keys may not yet be initialized.
 *
 * If crypto is already initialized, redirects to /applications.
 */
export const SetupRoute: FC = () => {
  const { user, isLoading } = useAuth()
  const { cryptoInitialized, isCheckingCrypto } = useCrypto()
  const { t } = useTranslation()

  // 1. Wait for authentication to complete
  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '24px', marginBottom: '16px' }}>{t('app.routes.loading')}</div>
          <div style={{ color: 'var(--text)' }}>{t('app.routes.loadingAuthSubtext')}</div>
        </div>
      </div>
    )
  }

  // 2. If not authenticated, redirect to home
  if (!user) {
    return <Navigate to="/" replace />
  }

  // 3. Wait for crypto check to complete
  if (isCheckingCrypto) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '24px', marginBottom: '16px' }}>{t('app.routes.loading')}</div>
          <div style={{ color: 'var(--text)' }}>{t('app.routes.loadingCryptoSubtext')}</div>
        </div>
      </div>
    )
  }

  // 4. If crypto is already initialized, redirect to applications
  if (cryptoInitialized) {
    return <Navigate to="/applications" replace />
  }

  // 5. Authenticated and crypto not initialized - show setup page
  return <Outlet />
}
