import { useAuth } from '@workos-inc/authkit-react'
import { Navigate, Outlet } from 'react-router-dom'
import type { FC } from 'react'
import { useTranslation } from '@/shared/i18n'

/**
 * AuthOnlyRoute requires authentication but NOT crypto initialization.
 * Use for pages that don't contain encrypted data (e.g. jobs).
 */
export const AuthOnlyRoute: FC = () => {
  const { user, isLoading } = useAuth()
  const { t } = useTranslation()

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '24px', marginBottom: '16px' }}>{t('app.routes.signingIn')}</div>
          <div style={{ color: 'var(--text)' }}>{t('app.routes.signingInSubtext')}</div>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
