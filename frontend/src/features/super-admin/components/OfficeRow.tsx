import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { InviteOfficeUserPayload } from '@/features/office-users/types/officeUser.types'
import { OfficeForm } from './OfficeForm'
import { InviteOfficeAdminForm } from './InviteOfficeAdminForm'
import { OfficeLogoUploadCard } from './OfficeLogoUploadCard'
import type { Office, UpdateOfficePayload } from '../types/superAdmin.types'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'

/** The office card on the SuperAdmin's office page. El-Kedseen (2026-12-10): one office only —
 * edit its data and logo, invite its service manager; no turning it off (that used to lock every
 * staff member out) and no office code. */
export function OfficeRow({
  office,
  isSaving,
  saveError,
  isInviting,
  inviteError,
  isUploadingLogo,
  onSave,
  onInviteAdmin,
  onUploadLogo,
}: {
  office: Office
  isSaving: boolean
  saveError?: string
  isInviting: boolean
  inviteError?: string
  isUploadingLogo: boolean
  onSave: (payload: UpdateOfficePayload) => void
  onInviteAdmin: (payload: InviteOfficeUserPayload) => void
  onUploadLogo: (file: File) => void
}) {
  const { t } = useTranslation('superAdmin')
  const [editing, setEditing] = useState(false)
  const [inviting, setInviting] = useState(false)

  if (editing) {
    return (
      <OfficeForm
        office={office}
        isSubmitting={isSaving}
        error={saveError}
        onSubmit={onSave}
        onCancel={() => setEditing(false)}
      />
    )
  }

  if (inviting) {
    return (
      <InviteOfficeAdminForm
        officeId={office.id}
        isSubmitting={isInviting}
        error={inviteError}
        onSubmit={(payload) => {
          onInviteAdmin(payload)
          setInviting(false)
        }}
        onCancel={() => setInviting(false)}
      />
    )
  }

  const place = [office.governorate, office.city].filter(Boolean).join('، ')

  return (
    <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <OfficeLogoUploadCard
          logoUrl={office.logoUrl}
          isUploading={isUploadingLogo}
          onUpload={onUploadLogo}
        />
        <div className="flex flex-col gap-1">
          <p className="font-medium text-text">{office.arName || office.name}</p>
          {place && <p className="text-sm text-text-muted">{place}</p>}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setInviting(true)}>
          {t('inviteOfficeAdminAction')}
        </Button>
        <Button variant="secondary" onClick={() => setEditing(true)}>
          {t('editAction')}
        </Button>
      </div>
    </Card>
  )
}
