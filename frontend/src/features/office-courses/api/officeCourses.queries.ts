import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { httpClient } from '@/shared/api/httpClient'
import type { OfficeCourse, OfficeCourseStatus, SaveOfficeCoursePayload } from '@/shared/lib/officeCourses'

/** El-Kedseen 2026-12-10: the office's own courses screen (api/office/courses). */
export type OfficeCoursesQuery = { status?: OfficeCourseStatus; search?: string; pageIndex: number; pageSize: number }

const keys = {
  all: ['officeCourses'] as const,
  list: (q: OfficeCoursesQuery) => [...keys.all, 'list', q] as const,
  detail: (id: string) => [...keys.all, 'detail', id] as const,
}

const api = {
  list: (q: OfficeCoursesQuery) => httpClient.getPaged<OfficeCourse[]>('/api/office/courses', q),
  get: (id: string) => httpClient.get<OfficeCourse>(`/api/office/courses/${id}`),
  create: (payload: SaveOfficeCoursePayload) => httpClient.post<OfficeCourse>('/api/office/courses', payload),
  update: (id: string, payload: SaveOfficeCoursePayload) => httpClient.put<OfficeCourse>(`/api/office/courses/${id}`, payload),
  action: (id: string, action: 'publish' | 'unpublish' | 'cancel') =>
    httpClient.post<OfficeCourse>(`/api/office/courses/${id}/${action}`),
  remove: (id: string) => httpClient.delete<unknown>(`/api/office/courses/${id}`),
  addImage: (id: string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return httpClient.post<OfficeCourse>(`/api/office/courses/${id}/images`, form)
  },
  deleteImage: (id: string, imageId: string) => httpClient.delete<OfficeCourse>(`/api/office/courses/${id}/images/${imageId}`),
  setCover: (id: string, imageId: string) => httpClient.post<OfficeCourse>(`/api/office/courses/${id}/images/${imageId}/cover`),
}

export function useOfficeCourses(query: OfficeCoursesQuery) {
  return useQuery({ queryKey: keys.list(query), queryFn: () => api.list(query), placeholderData: keepPreviousData })
}

export function useOfficeCourse(id: string | undefined) {
  return useQuery({ queryKey: keys.detail(id ?? ''), queryFn: () => api.get(id!), enabled: !!id })
}

/** Every change refreshes the office list, this course and the public section. */
function useCourseMutation<TVars>(fn: (vars: TVars) => Promise<OfficeCourse>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: (course) => {
      queryClient.setQueryData(keys.detail(course.id), course)
      void queryClient.invalidateQueries({ queryKey: keys.all })
      void queryClient.invalidateQueries({ queryKey: ['publicCourses'] })
    },
  })
}

export const useCreateOfficeCourse = () => useCourseMutation((p: SaveOfficeCoursePayload) => api.create(p))
export const useUpdateOfficeCourse = (id: string) => useCourseMutation((p: SaveOfficeCoursePayload) => api.update(id, p))
export const useOfficeCourseAction = (id: string) =>
  useCourseMutation((action: 'publish' | 'unpublish' | 'cancel') => api.action(id, action))
export const useAddOfficeCourseImage = (id: string) => useCourseMutation((file: File) => api.addImage(id, file))
export const useDeleteOfficeCourseImage = (id: string) => useCourseMutation((imageId: string) => api.deleteImage(id, imageId))
export const useSetOfficeCourseCover = (id: string) => useCourseMutation((imageId: string) => api.setCover(id, imageId))

export function useDeleteOfficeCourse() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: keys.all })
      void queryClient.invalidateQueries({ queryKey: ['publicCourses'] })
    },
  })
}
