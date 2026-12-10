import { useTranslation } from 'react-i18next'
import { useMyJobSeekerOffices } from '../api/jobSeekerProfile.queries'
import { ProfileCard } from '@/shared/ui/ProfileLayout'
import { StatusTag } from '@/shared/ui/StatusTag'
import { LoadingState } from '@/shared/ui/LoadingState'
import { QueryErrorState } from '@/shared/ui/QueryErrorState'

/**
 * Where the job seeker's file stands at the office. El-Kedseen (2026-12-10): one office only, so
 * this is a single status (no office name, no "التقديم لمكتب آخر") — it used to list every office.
 */
export function MyOfficesCard() {
  const { t } = useTranslation(['jobSeekerProfile', 'validation'])
  const { data: offices, isLoading, error: loadError } = useMyJobSeekerOffices()

  if (loadError) return <QueryErrorState error={loadError} />

  if (isLoading || !offices) return <LoadingState />

  const office = offices[0]
  const reviewStatus = office?.reviewStatus ?? 'NotSubmitted'

  return (
    <ProfileCard icon="building" title={t('jobSeekerProfile:officeStatusTitle', { defaultValue: 'حالة ملفك عند المكتب' })}>
      <div className="flex flex-col gap-1.5">
        <StatusTag
          domain="jobSeekerReview"
          value={reviewStatus}
          label={
            reviewStatus === 'NotSubmitted'
              ? t('jobSeekerProfile:officeNotSubmitted', { defaultValue: 'لسه متبعتش للمكتب' })
              : t(`jobSeekerProfile:status.${reviewStatus}`)
          }
        />
        {office?.rejectionReason && (
          <p className="text-xs text-danger">
            {t('jobSeekerProfile:rejectionReasonLabel')}: {office.rejectionReason}
          </p>
        )}
        {office?.suspensionReason && (
          <p className="text-xs text-danger">
            {t('jobSeekerProfile:suspensionReasonLabel')}: {office.suspensionReason}
          </p>
        )}
        {office?.employedAt && !office.leftJobAt && (
          <span className="self-start rounded-100 bg-success/10 px-2 py-0.5 text-xs font-semibold text-success">
            {t('jobSeekerProfile:employedBadge')}
          </span>
        )}
        {office?.employedAt && office.leftJobAt && (
          <span className="self-start rounded-100 bg-warning/10 px-2 py-0.5 text-xs font-semibold text-warning">
            {t('jobSeekerProfile:leftJobBadge')}
          </span>
        )}
      </div>
    </ProfileCard>
  )
}
