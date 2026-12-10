import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/api/types'
import { useToast } from '@/shared/ui/useToast'
import { useInviteOfficeUser } from '@/features/office-users/api/officeUser.queries'
import { OfficeRow } from '../components/OfficeRow'
import { useOffices, useUpdateOffice, useUploadOfficeLogo } from '../api/superAdmin.queries'
import { PageHeader } from '@/shared/ui/PageHeader'
import { EmptyState } from '@/shared/ui/EmptyState'
import { LoadingState } from '@/shared/ui/LoadingState'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

/** "بيانات المكتب" — El-Kedseen (2026-12-10): one office only, so no "add an office", no export
 * and no turning it off; the SuperAdmin edits its data/logo and invites its service manager. */
export default function SuperAdminOfficesPage() {
  const { t } = useTranslation('superAdmin')
  const toast = useToast()

  const { data: offices, isLoading } = useOffices()
  const updateOffice = useUpdateOffice()
  const inviteOfficeAdmin = useInviteOfficeUser()
  const uploadLogo = useUploadOfficeLogo()

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <PageHeader title={t('officesPageTitle')} />

      {isLoading && <LoadingState />}

      {!isLoading && offices && offices.length === 0 && <EmptyState message={t('emptyList')} />}

      {!isLoading &&
        offices?.map((office) => (
          <OfficeRow
            key={office.id}
            office={office}
            isSaving={updateOffice.isPending}
            saveError={errorMessage(updateOffice.error)}
            isInviting={inviteOfficeAdmin.isPending}
            inviteError={errorMessage(inviteOfficeAdmin.error)}
            onSave={(payload) =>
              updateOffice.mutate(
                { id: office.id, payload },
                { onSuccess: () => toast.success(t('updateSuccess')) },
              )
            }
            onInviteAdmin={(payload) =>
              inviteOfficeAdmin.mutate(payload, {
                onSuccess: () => toast.success(t('inviteOfficeAdminSuccess')),
              })
            }
            isUploadingLogo={uploadLogo.isPending}
            // Failures used to vanish silently (2026-12-03) — surface them as a toast.
            onUploadLogo={(file) =>
              uploadLogo.mutate({ id: office.id, file }, { onError: (e) => toast.error(errorMessage(e) ?? '') })
            }
          />
        ))}
    </div>
  )
}
