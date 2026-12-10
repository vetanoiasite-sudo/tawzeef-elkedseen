import { lazy } from 'react'
import type { AppRouteDef } from '@/app/router/types'

/** El-Kedseen 2026-12-10: the office's own courses screens. */
export const officeCoursesRoutes: AppRouteDef[] = [
  {
    path: '/office/courses',
    Component: lazy(() => import('./pages/OfficeCoursesPage')),
    access: { permission: 'officecourses.view' },
  },
  {
    path: '/office/courses/new',
    Component: lazy(() => import('./pages/OfficeCourseEditPage')),
    access: { permission: 'officecourses.manage' },
  },
  {
    path: '/office/courses/:id',
    Component: lazy(() => import('./pages/OfficeCourseEditPage')),
    access: { permission: 'officecourses.view' },
  },
]
