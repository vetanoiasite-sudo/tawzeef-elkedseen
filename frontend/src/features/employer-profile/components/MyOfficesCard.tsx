import { useTranslation } from 'react-i18next'
import { useMyEmployerOffices } from '../api/employerProfile.queries'
import { ProfileCard } from '@/shared/ui/ProfileLayout'
import { StatusTag } from '@/shared/ui/StatusTag'
import { LoadingState } from '@/shared/ui/LoadingState'
import { QueryErrorState } from '@/shared/ui/QueryErrorState'

/**
 * Where the company's file stands at the office (verification + cooperation). El-Kedseen
 * (2026-12-10): one office only, so this is a single status (no office name, no "التقديم لمكتب
 * آخر") — it used to list every office.
 */
export function MyOfficesCard() {
  const { t } = useTranslation(['employerProfile', 'validation'])
  const { data: offices, isLoading, error: loadError } = useMyEmployerOffices()

  if (loadError) return <QueryErrorState error={loadError} />

  if (isLoading || !offices) return <LoadingState />

  const office = offices[0]
  const verificationStatus = office?.verificationStatus ?? 'NotSubmitted'

  return (
    <ProfileCard icon="building" title={t('employerProfile:officeStatusTitle', { defaultValue: 'حالة الشركة عند المكتب' })}>
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusTag
            domain="employerVerification"
            value={verificationStatus}
            label={
              verificationStatus === 'NotSubmitted'
                ? t('employerProfile:officeNotSubmitted', { defaultValue: 'لسه متبعتش للمكتب' })
                : t(`employerProfile:status.${verificationStatus}`)
            }
          />
          {office && verificationStatus !== 'NotSubmitted' && (
            <StatusTag
              domain="employerCooperation"
              value={office.cooperationStatus}
              label={t(`employerProfile:cooperationStatus.${office.cooperationStatus}`)}
            />
          )}
        </div>
        {office?.rejectionReason && (
          <p className="text-xs text-danger">
            {t('employerProfile:rejectionReasonLabel')}: {office.rejectionReason}
          </p>
        )}
        {office?.cooperationStoppedReason && (
          <p className="text-xs text-danger">
            {t('employerProfile:cooperationStoppedReasonLabel')}: {office.cooperationStoppedReason}
          </p>
        )}
      </div>
    </ProfileCard>
  )
}
