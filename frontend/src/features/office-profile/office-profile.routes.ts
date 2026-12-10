import { lazy } from 'react'
import type { AppRouteDef } from '@/app/router/types'
import './i18n'

// El-Kedseen (2026-12-10): one office only — the public "/offices/:id" office page is gone.
export const officeProfileRoutes: AppRouteDef[] = [
  {
    path: '/office/profile',
    Component: lazy(() => import('./pages/OfficeProfilePage')),
    access: { permission: 'offices.view' },
    nav: { labelKey: 'officeProfile:pageTitle' },
  },
]
