import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { httpClient } from '@/shared/api/httpClient'
import type { OfficeCourse, OfficeCourseMode } from '@/shared/lib/officeCourses'

/** El-Kedseen 2026-12-10: the public courses section (GET /api/courses — no sign-in needed). */
export type PublicCoursesQuery = {
  search?: string
  categoryId?: string
  mode?: OfficeCourseMode
  includeEnded?: boolean
  pageIndex: number
  pageSize: number
}

export const coursesKeys = {
  all: ['publicCourses'] as const,
  list: (q: PublicCoursesQuery) => [...coursesKeys.all, 'list', q] as const,
  detail: (id: string) => [...coursesKeys.all, 'detail', id] as const,
}

export function usePublicCourses(query: PublicCoursesQuery) {
  return useQuery({
    queryKey: coursesKeys.list(query),
    queryFn: () => httpClient.getPaged<OfficeCourse[]>('/api/courses', query),
    placeholderData: keepPreviousData,
  })
}

export function usePublicCourse(id: string) {
  return useQuery({
    queryKey: coursesKeys.detail(id),
    queryFn: () => httpClient.get<OfficeCourse>(`/api/courses/${id}`),
    enabled: id.length > 0,
  })
}
