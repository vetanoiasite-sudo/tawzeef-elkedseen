import { httpClient } from '@/shared/api/httpClient'
import type { Office, UpdateOfficePayload } from '../types/superAdmin.types'

/** El-Kedseen (2026-12-10): one office only — no creating, turning off or counting offices. */
export const superAdminApi = {
  listOffices: () => httpClient.get<Office[]>('/api/offices'),
  updateOffice: ({ id, payload }: { id: string; payload: UpdateOfficePayload }) =>
    httpClient.put<Office>(`/api/offices/${id}`, payload),
  uploadLogo: ({ id, file }: { id: string; file: File }) => {
    const form = new FormData()
    form.append('file', file)
    return httpClient.post<Office>(`/api/offices/${id}/logo`, form)
  },
}
