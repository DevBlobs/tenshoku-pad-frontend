import { createBrowserRouter, Outlet } from 'react-router-dom'
import {
  LandingPage,
  ApplicationsPage,
  ApplicationDetailPage,
  MasterPasswordSetupPage,
  AboutPage,
} from '@/pages'
import { ProtectedRoute, SetupRoute } from './routes'
import { EncryptedContentBoundary } from '@/shared/lib/crypto'
import { getCurrentTranslations } from '@/shared/i18n'

const t = getCurrentTranslations()

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Outlet />,
    children: [
      {
        index: true,
        element: <LandingPage />,
      },
      {
        path: 'about',
        element: <AboutPage />,
      },
      {
        path: 'setup-master-password',
        element: <SetupRoute />,
        children: [
          {
            index: true,
            element: <MasterPasswordSetupPage />,
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: 'applications',
            element: (
              <EncryptedContentBoundary reason={t.app.encryptedBoundaryReasons.applications}>
                <Outlet />
              </EncryptedContentBoundary>
            ),
            children: [
              {
                index: true,
                element: <ApplicationsPage />,
              },
              {
                path: ':id',
                element: <ApplicationDetailPage />,
              },
            ],
          },
        ],
      },
    ],
  },
])
