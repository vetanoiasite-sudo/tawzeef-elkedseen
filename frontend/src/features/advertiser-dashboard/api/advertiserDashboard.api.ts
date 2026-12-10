import { httpClient } from '@/shared/api/httpClient'
import type {
  AdvertiserOfficeStatus,
  AdvertiserProfile,
  CommercialAdDetail,
  CommercialAdListItem,
  CommercialAdPackageOption,
  CommercialAdQueryFilter,
  CreateCommercialAdPayload,
  UpdateAdvertiserProfilePayload,
  UpdateCommercialAdPayload,
} from '../types/advertiserDashboard.types'

export const advertiserDashboardApi = {
  getMyProfile: () => httpClient.get<AdvertiserProfile>('/api/advertiser/me'),
  updateMyProfile: (payload: UpdateAdvertiserProfilePayload) =>
    httpClient.put<AdvertiserProfile>('/api/advertiser/me', payload),
  getMyOffices: () => httpClient.get<AdvertiserOfficeStatus[]>('/api/advertiser/me/offices'),

  listMine: (filter: CommercialAdQueryFilter) =>
    httpClient.getPaged<CommercialAdListItem[]>('/api/advertiser/commercial-ads', {
      status: filter.status,
      pageIndex: filter.pageIndex,
      pageSize: filter.pageSize,
    }),
  getById: (id: string) => httpClient.get<CommercialAdDetail>(`/api/advertiser/commercial-ads/${id}`),
  // What the create/edit form's package picker offers — the office's active packages (the
  // advertiser chooses the package; El-Kedseen 2026-12-10: one office, nothing else to choose).
  listActivePackages: () =>
    httpClient.get<CommercialAdPackageOption[]>('/api/advertiser/commercial-ads/packages'),
  create: (payload: CreateCommercialAdPayload) => {
    const form = new FormData()
    form.append('CommercialAdPackageId', payload.commercialAdPackageId)
    form.append('Title', payload.title)
    if (payload.clickThroughUrl) form.append('ClickThroughUrl', payload.clickThroughUrl)
    form.append('Image', payload.image)
    return httpClient.post<CommercialAdDetail>('/api/advertiser/commercial-ads', form)
  },
  update: (id: string, payload: UpdateCommercialAdPayload) =>
    httpClient.put<CommercialAdDetail>(`/api/advertiser/commercial-ads/${id}`, payload),
  submit: (id: string) => httpClient.post<CommercialAdDetail>(`/api/advertiser/commercial-ads/${id}/submit`),
}
