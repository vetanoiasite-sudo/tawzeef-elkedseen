import { lazy } from 'react'
import type { AppRouteDef } from '@/app/router/types'

/** El-Kedseen 2026-12-10: the public courses section — everyone, visitors included. */
export const coursesRoutes: AppRouteDef[] = [
  {
    path: '/courses',
    Component: lazy(() => import('./pages/CoursesPage')),
    access: { public: true },
  },
  {
    path: '/courses/:id',
    Component: lazy(() => import('./pages/CourseDetailPage')),
    access: { public: true },
  },
]
