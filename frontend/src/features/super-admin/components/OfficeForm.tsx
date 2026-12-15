import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useGovernorates } from '@/features/governorates'
import { useCities } from '@/features/cities'
import type { Office, UpdateOfficePayload } from '../types/superAdmin.types'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { TextInput } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'

/** Edits the office's data. El-Kedseen (2026-12-10): one office only — there's no "add an office"
 * anymore, and the internal office code isn't shown. */
export function OfficeForm({
  office,
  isSubmitting,
  error,
  onSubmit,
  onCancel,
}: {
  office: Office
  isSubmitting: boolean
  error?: string
  onSubmit: (payload: UpdateOfficePayload) => void
  onCancel: () => void
}) {
  const { t } = useTranslation('superAdmin')
  const { data: governorates } = useGovernorates()
  const [name, setName] = useState(office.name)
  const [arName, setArName] = useState(office.arName ?? '')
  const [address, setAddress] = useState(office.address ?? '')
  const [governorate, setGovernorate] = useState(office.governorate ?? '')
  const [city, setCity] = useState(office.city ?? '')
  const selectedGovernorateId = governorates?.find((g) => g.name === governorate)?.id
  const { data: cities } = useCities(selectedGovernorateId)
  const [phone, setPhone] = useState(office.phone ?? '')
  const [email, setEmail] = useState(office.email ?? '')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const base = {
      name: name.trim(),
      arName: arName.trim() || undefined,
      address: address.trim() || undefined,
      governorate: governorate || undefined,
      city: city || undefined,
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
    }
    onSubmit({ ...base, paymentContactPhone: office.paymentContactPhone ?? undefined })
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextInput
            id="officeName"
            label={t('nameLabel')}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextInput
            id="officeArName"
            label={t('arNameLabel')}
            value={arName}
            onChange={(e) => setArName(e.target.value)}
          />
        </div>

        <TextInput
          id="officeAddress"
          label={t('addressLabel')}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            id="officeGovernorate"
            label={t('governorateLabel')}
            value={governorate}
            onChange={(e) => {
              setGovernorate(e.target.value)
              setCity('')
            }}
          >
            <option value="">—</option>
            {/* 2026-12-15: older offices may hold a value outside the list — show it instead of "—". */}
            {governorate && governorates && !governorates.some((g) => g.name === governorate) && (
              <option value={governorate}>{governorate}</option>
            )}
            {(governorates ?? []).map((g) => (
              <option key={g.id} value={g.name}>
                {g.name}
              </option>
            ))}
          </Select>
          <Select
            id="officeCity"
            label={t('cityLabel')}
            value={city}
            disabled={!selectedGovernorateId && !city}
            onChange={(e) => setCity(e.target.value)}
          >
            <option value="">—</option>
            {city && !(cities ?? []).some((c) => c.name === city) && <option value={city}>{city}</option>}
            {(cities ?? []).map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>

        <TextInput
          id="officePhone"
          type="tel"
          label={t('phoneLabel')}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <TextInput
          id="officeEmail"
          type="email"
          label={t('emailLabel')}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {error && <p className="text-sm text-danger">{error}</p>}

        <div className="flex gap-2">
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting || !name.trim()}
            loading={isSubmitting}
            loadingText="جارِ الحفظ..."
          >
            {t('saveChanges')}
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel}>
            {t('cancel')}
          </Button>
        </div>
      </Card>
    </form>
  )
}
