import { lazy } from 'react'
import type { AppRouteDef } from '@/app/router/types'
import './i18n'

export const superAdminRoutes: AppRouteDef[] = [
  {
    path: '/super-admin/dashboard',
    Component: lazy(() => import('./pages/SuperAdminDashboardPage')),
    access: { permission: 'offices.view', superAdminOnly: true },
    nav: { labelKey: 'superAdmin:dashboardNav' },
  },
  {
    // El-Kedseen (2026-12-10): "بيانات المكتب" — the one office's data, not a list of offices.
    path: '/super-admin/offices',
    Component: lazy(() => import('./pages/SuperAdminOfficesPage')),
    access: { permission: 'offices.view', superAdminOnly: true },
    nav: { labelKey: 'superAdmin:officesPageTitle' },
  },
]
