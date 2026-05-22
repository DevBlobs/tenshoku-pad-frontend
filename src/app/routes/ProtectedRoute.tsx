import { useAuth } from '@workos-inc/authkit-react'
import { Navigate, Outlet } from 'react-router-dom'
import type { FC } from 'react'
import { useCrypto } from '@/shared/lib/crypto'
import { useTranslation } from '@/shared/i18n'

/**
 * ProtectedRoute requires authentication AND crypto initialization.
 * Unlock is handled by EncryptedContentBoundary at the route level.
 */
export const ProtectedRoute: FC = () => {
  const { user, isLoading: isAuthLoading } = useAuth()
  const { cryptoInitialized, isCheckingCrypto, checkCryptoError } = useCrypto()
  const { t } = useTranslation()

  // 1. Wait for authentication to complete
  if (isAuthLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '24px', marginBottom: '16px' }}>{t('app.routes.signingIn')}</div>
          <div style={{ color: 'var(--text)' }}>{t('app.routes.signingInSubtext')}</div>
        </div>
      </div>
    )
  }

  // 2. If not authenticated, redirect to home
  if (!user) {
    return <Navigate to="/" replace />
  }

  // 3. Wait for crypto check to complete (null = not yet checked, true/false = result)
  if (cryptoInitialized === null || isCheckingCrypto) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '24px', marginBottom: '16px' }}>{t('app.routes.loading')}</div>
          <div style={{ color: 'var(--text)' }}>{t('app.routes.loadingCryptoSubtext')}</div>
        </div>
      </div>
    )
  }

  // 4. If crypto check failed or crypto not initialized, redirect to setup
  if ((checkCryptoError || cryptoInitialized === false) && !isCheckingCrypto) {
    return <Navigate to="/setup-master-password" replace />
  }

  // 5. Authenticated and crypto initialized — render child routes
  return <Outlet />
}
