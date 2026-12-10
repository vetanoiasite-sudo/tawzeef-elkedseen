import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { superAdminApi } from './superAdmin.api'
import { superAdminKeys } from './superAdmin.keys'
import { authKeys } from '@/features/auth'

export function useOffices() {
  return useQuery({
    queryKey: superAdminKeys.officeList(),
    queryFn: superAdminApi.listOffices,
  })
}

export function useUpdateOffice() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: superAdminApi.updateOffice,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: superAdminKeys.officeList() })
      void queryClient.invalidateQueries({ queryKey: authKeys.publicOffices() })
    },
  })
}

export function useUploadOfficeLogo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: superAdminApi.uploadLogo,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: superAdminKeys.officeList() })
      // The header avatar reads the logo from the public offices list (audit 🟡 2026-12-03).
      void queryClient.invalidateQueries({ queryKey: authKeys.publicOffices() })
    },
  })
}
