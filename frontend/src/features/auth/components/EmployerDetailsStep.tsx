import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { employerDetailsSchema, type EmployerDetailsFormValues } from '../schemas/auth.schemas'
import { TextInput } from '@/shared/ui/TextInput'
import { Button } from '@/shared/ui/Button'

export function EmployerDetailsStep({
  email,
  isSubmitting,
  submitError,
  onSubmit,
  onDraftChange,
  defaultValues,
}: {
  /** Already verified in the earlier email-OTP step — shown read-only, not re-collected here. */
  email: string
  isSubmitting: boolean
  submitError?: string
  onSubmit: (values: EmployerDetailsFormValues) => void
  /** 2026-12-15: reports every change, for the wizard's browser draft. */
  onDraftChange?: (values: Partial<EmployerDetailsFormValues>) => void
  /** 2026-12-15: restored from the wizard's browser draft (no password). */
  defaultValues?: Partial<EmployerDetailsFormValues>
}) {
  const { t } = useTranslation(['auth', 'validation', 'employerProfile'])
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<EmployerDetailsFormValues>({
    resolver: zodResolver(employerDetailsSchema),
    defaultValues: {
      representativeName: '',
      mobileNumber: '',
      legalName: '',
      displayName: '',
      website: '',
      hiringContactName: '',
      hiringContactPhone: '',
      hiringContactEmail: '',
      password: '',
      confirmPassword: '',
      ...defaultValues,
    },
  })
  // 2026-12-15 (UX review): every change goes up to the wizard so its browser draft
  // (lib/registrationDraft.ts) keeps half-typed fields across a reload; the page drops the
  // password fields before saving.
  useEffect(() => {
    if (!onDraftChange) return
    const subscription = watch((values) => onDraftChange(values as Partial<EmployerDetailsFormValues>))
    return () => subscription.unsubscribe()
  }, [watch, onDraftChange])

  return (
    <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="flex flex-col gap-4">
      <TextInput
        id="confirmedEmail"
        type="email"
        dir="ltr"
        label={t('auth:emailLabel')}
        value={email}
        disabled
        readOnly
      />

      <TextInput
        id="legalName"
        type="text"
        label={t('auth:legalNameLabel')}
        error={errors.legalName ? t(errors.legalName.message ?? '') : undefined}
        {...register('legalName')}
      />

      <TextInput
        id="displayName"
        type="text"
        label={t('auth:displayNameLabel')}
        error={errors.displayName ? t(errors.displayName.message ?? '') : undefined}
        {...register('displayName')}
      />

      <TextInput
        id="representativeName"
        type="text"
        autoComplete="name"
        label={t('auth:representativeNameLabel')}
        error={errors.representativeName ? t(errors.representativeName.message ?? '') : undefined}
        {...register('representativeName')}
      />

      <TextInput
        id="mobileNumber"
        type="tel"
        dir="ltr"
        autoComplete="tel"
        placeholder={t('auth:phonePlaceholder')}
        label={t('auth:phoneLabel')}
        error={errors.mobileNumber ? t(errors.mobileNumber.message ?? '') : undefined}
        {...register('mobileNumber')}
      />

      <TextInput
        id="website"
        type="text"
        dir="ltr"
        inputMode="url"
        placeholder={t('employerProfile:websitePlaceholder')}
        label={t('employerProfile:websiteLabel')}
        error={errors.website ? t(errors.website.message ?? '') : undefined}
        {...register('website')}
      />

      <fieldset className="flex flex-col gap-4 rounded-200 border border-border-primary p-4">
        <legend className="px-1 text-[14px] font-bold text-content-primary">
          {t('employerProfile:hiringContactSection')}
        </legend>
        <TextInput
          id="hiringContactName"
          type="text"
          label={t('employerProfile:hiringContactNameLabel')}
          error={errors.hiringContactName ? t(errors.hiringContactName.message ?? '') : undefined}
          {...register('hiringContactName')}
        />
        <TextInput
          id="hiringContactPhone"
          type="tel"
          dir="ltr"
          placeholder={t('auth:phonePlaceholder')}
          label={t('employerProfile:hiringContactPhoneLabel')}
          error={errors.hiringContactPhone ? t(errors.hiringContactPhone.message ?? '') : undefined}
          {...register('hiringContactPhone')}
        />
        <TextInput
          id="hiringContactEmail"
          type="email"
          dir="ltr"
          label={t('employerProfile:hiringContactEmailLabel')}
          error={errors.hiringContactEmail ? t(errors.hiringContactEmail.message ?? '') : undefined}
          {...register('hiringContactEmail')}
        />
      </fieldset>

      <TextInput
        id="password"
        type="password"
        helperText={t('auth:passwordRulesHint')}
        autoComplete="new-password"
        label={t('auth:passwordLabel')}
        error={errors.password ? t(errors.password.message ?? '') : undefined}
        {...register('password')}
      />

      <TextInput
        id="confirmPassword"
        type="password"
        autoComplete="new-password"
        label={t('auth:confirmPasswordLabel')}
        error={errors.confirmPassword ? t(errors.confirmPassword.message ?? '') : undefined}
        {...register('confirmPassword')}
      />

      {submitError && <p className="text-sm text-danger">{submitError}</p>}

      <Button
        type="submit"
        variant="primary"
        disabled={isSubmitting}
        loading={isSubmitting}
        loadingText="جارِ إنشاء الحساب..."
      >
        {t('auth:createAccount')}
      </Button>
    </form>
  )
}
