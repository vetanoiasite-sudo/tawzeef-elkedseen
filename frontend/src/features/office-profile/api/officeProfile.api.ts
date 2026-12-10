import { httpClient } from '@/shared/api/httpClient'
import type {
  OfficeProfile,
  UpdateOfficeProfilePayload,
  UpdateOfficeWorkingHoursPayload,
} from '../types/officeProfile.types'
import type { OfficeWorkingHours } from '@/shared/lib/officeHours'

export const officeProfileApi = {
  getMyOffice: () => httpClient.get<OfficeProfile>('/api/offices/me'),
  updateMyOffice: (payload: UpdateOfficeProfilePayload) =>
    httpClient.put<OfficeProfile>('/api/offices/me', payload),
  uploadMyLogo: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return httpClient.post<OfficeProfile>('/api/offices/me/logo', form)
  },
  /** Service manager only (the server checks it). */
  updateWorkingHours: (payload: UpdateOfficeWorkingHoursPayload) =>
    httpClient.put<OfficeWorkingHours>('/api/offices/me/working-hours', payload),
}
