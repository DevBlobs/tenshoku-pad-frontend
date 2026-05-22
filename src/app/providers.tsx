import { AuthKitProvider } from '@workos-inc/authkit-react'
import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import { ApplicationsProvider } from '@/entities/application'
import { CryptoProvider } from '@/shared/lib/crypto'
import { LanguageProvider } from '@/shared/i18n'

export function AppProviders() {
  return (
    <AuthKitProvider
      clientId={import.meta.env.VITE_WORKOS_CLIENT_ID}
      redirectUri={import.meta.env.VITE_WORKOS_REDIRECT_URI}
      devMode={import.meta.env.VITE_WORKOS_DEV_MODE === 'true'}
    >
      <LanguageProvider>
        <CryptoProvider>
          <ApplicationsProvider>
            <RouterProvider router={router} />
          </ApplicationsProvider>
        </CryptoProvider>
      </LanguageProvider>
    </AuthKitProvider>
  )
}
