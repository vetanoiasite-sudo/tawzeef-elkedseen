import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useSessionStore } from '@/shared/auth/sessionStore'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Button } from '@/shared/ui/Button'

/** The page a SuperAdmin lands on right after login. El-Kedseen (2026-12-10): one office only, so
 * the office counters (total/active/stopped) are gone — just the office's data and the platform
 * settings. */
export default function SuperAdminDashboardPage() {
  const { t } = useTranslation('superAdmin')
  const user = useSessionStore((s) => s.user)

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
      <PageHeader title={t('dashboardGreeting', { name: user?.fullName ?? '' })} />

      <div className="flex flex-wrap gap-3">
        <Link to="/super-admin/offices">
          <Button variant="primary">{t('manageOfficesAction')}</Button>
        </Link>
        <Link to="/super-admin/settings">
          <Button variant="secondary">{t('platformSettings:nav')}</Button>
        </Link>
      </div>
    </div>
  )
}
