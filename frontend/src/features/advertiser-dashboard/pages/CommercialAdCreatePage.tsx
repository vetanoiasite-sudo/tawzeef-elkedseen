import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '@/shared/api/types'
import { CommercialAdForm } from '../components/CommercialAdForm'
import { useCreateCommercialAd } from '../api/advertiserDashboard.queries'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'

/** El-Kedseen (2026-12-10): one office only — the ad runs through it automatically (the backend
 * also adds the advertiser's approved row for it if it's somehow missing), so no office gate here. */
export default function CommercialAdCreatePage() {
  const { t } = useTranslation('advertiserDashboard')
  const navigate = useNavigate()
  const create = useCreateCommercialAd()

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <Link to="/advertiser/dashboard" className="text-sm font-medium text-primary hover:underline">
        {t('backToDashboard')}
      </Link>
      <PageHeader title={t('createAction')} />

      <Card>
        <CommercialAdForm
          isSubmitting={create.isPending}
          error={create.error instanceof ApiError ? create.error.messages[0] : undefined}
          onSubmit={(values) =>
            create.mutate(
              {
                commercialAdPackageId: values.commercialAdPackageId,
                title: values.title,
                clickThroughUrl: values.clickThroughUrl || undefined,
                image: values.image,
              },
              {
                onSuccess: (ad) => void navigate(`/advertiser/commercial-ads/${ad.id}`),
              },
            )
          }
        />
      </Card>
    </div>
  )
}
